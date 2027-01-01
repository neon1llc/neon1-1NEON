// apps/api/src/services.ts - Outside services behind small interfaces, so local dev and tests run
// without AWS.


import {
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminGetUserCommand,
  AdminListGroupsForUserCommand,
  AdminRemoveUserFromGroupCommand,
  AdminSetUserMFAPreferenceCommand,
  AdminUserGlobalSignOutCommand,
  DeleteWebAuthnCredentialCommand,
  CognitoIdentityProviderClient,
  GetUserCommand,
  ListUsersCommand,
  ListWebAuthnCredentialsCommand,
  StartWebAuthnRegistrationCommand,
  CompleteWebAuthnRegistrationCommand,
  UsernameExistsException,
} from "@aws-sdk/client-cognito-identity-provider";
import { DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, GetObjectTaggingCommand, GetObjectAttributesCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { SendTextMessageCommand, PinpointSMSVoiceV2Client } from "@aws-sdk/client-pinpoint-sms-voice-v2";
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import { SendEmailCommand, SESv2Client } from "@aws-sdk/client-sesv2";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Records } from "./payments.ts";
import { rawMessage, type Attachment } from "./lib/mime.ts";
import type { AlertSender } from "./lib/alert.ts";
import { withLimits } from "./lib/limits.ts";
import { fromHeader, type SenderKind } from "./mail.ts";


/** The identity directory: create sign-in accounts for invitees and check strong sign-in */
export interface Directory {
  /** Create a passwordless user for an invited email; no-op if they already exist. True when this
   * call made the account (sign-up remembers that, so it only ever removes accounts it made) */
  ensureUser(email: string): Promise<boolean | void>;
  /** Remove a sign-in account: a sign-up never confirmed, or a deleted prospect. Missing is fine. One that
   * bright also uses is "kept". Throws when it can't tell, so nothing is deleted on a guess */
  removeUser?(email: string): Promise<"deleted" | "kept">;
  /** The account with this Cognito subject, with the groups it is in; undefined when there is none */
  bySubject?(sub: string): Promise<SignInAccount | undefined>;
  /** The Cognito subject of the account with this email; undefined when there is none. Throws when it can't tell */
  subjectOf?(email: string): Promise<string | undefined>;
  /** Take an account out of a group. Missing is fine */
  leaveGroup?(username: string, group: string): Promise<void>;
  /** The strong factors Cognito holds for this person. Throws when it can't tell, so callers can
   * treat the answer as unknown instead of as "none" */
  factors(accessToken: string): Promise<{ totp: boolean; passkeys: number }>;
  /** Begin adding a passkey: the browser's creation options */
  startPasskey(accessToken: string): Promise<unknown>;
  /** Finish adding a passkey with the browser's signed credential */
  finishPasskey(accessToken: string, credential: unknown): Promise<void>;
  /** The person's passkeys, to name and remove */
  listPasskeys?(accessToken: string): Promise<Passkey[]>;
  removePasskey?(accessToken: string, id: string): Promise<void>;
  /** Switch off Cognito's own authenticator step for this account */
  dropTotp?(email: string): Promise<void>;
  /** Revoke every refresh token Cognito holds for this account, across neon1's apps */
  signOut?(email: string): Promise<void>;
}


export interface Passkey { id: string; name: string; added?: string }


export interface SignInAccount { username: string; email: string; groups: string[] }


/**
 * The human check's browser pass (neon1-verify): a browser that just signed in skips the puzzle and the
 * emailed code on neon1's public forms. Never a security proof for 1NEON itself
 */
export interface PassService {
  /** `proof` names this one sign-in; returns the value of the pass cookie */
  remember(email: string, proof: string, device?: string): Promise<string | undefined>;
  /** Start the function ahead of need, without waiting for it */
  warm?(): Promise<void>;
  /** Without `device`, every pass for the address. Throws unless the service says it's done */
  forget(email: string, device?: string): Promise<void>;
}


/** neon1-verify, invoked directly with IAM; nothing from a page reaches `op` */
export class LambdaPass implements PassService {
  // Longer than the longest signal below, so those decide
  private client = new LambdaClient(withLimits({}, 7000));
  constructor(private fn: string) {}
  async warm() {
    // Queued, not run here: AWS answers at once, and the function is up by the time the code is typed
    await this.client.send(new InvokeCommand({ FunctionName: this.fn, InvocationType: "Event", Payload: new TextEncoder().encode('{"op":"warm"}') }), { abortSignal: AbortSignal.timeout(500) });
  }
  private async run(input: Record<string, unknown>, ms = 6000) {
    const r = await this.client.send(new InvokeCommand({ FunctionName: this.fn, Payload: new TextEncoder().encode(JSON.stringify(input)) }), { abortSignal: AbortSignal.timeout(ms) });
    if (r.FunctionError) throw Object.assign(new Error("verify failed"), { name: "VerifyError" });
    return JSON.parse(new TextDecoder().decode(r.Payload)) as { ok?: boolean; reason?: string; device?: string };
  }
  async remember(email: string, proof: string, device?: string) {
    // A sign-in waits for this, so never long: without it the browser only meets the check once more
    const r = await this.run({ op: "device.remember", email, proof, device }, 1200);
    return r.ok ? r.device : undefined;
  }
  async forget(email: string, device?: string) {
    const r = await this.run({ op: "device.forget", email, device, all: device ? undefined : true });
    // A busy service answers without doing it. An address it can't read ("input") has no pass to forget
    if (!r.ok && r.reason !== "input") throw Object.assign(new Error("pass not forgotten"), { name: "VerifyError" });
  }
}


/** The bot check on the sign-up form (Cloudflare Turnstile in production). True only for a token the
 * provider vouches for, issued for sign-up on this site; any doubt or failure is false */
export interface HumanCheck {
  verify(token: string, ip: string, signal?: AbortSignal): Promise<boolean>;
}


/** Cloudflare Turnstile's server-side check. The secret comes from SSM at cold start, never the repo */
export class TurnstileCheck implements HumanCheck {
  constructor(private secret: string, private hostnames: string[]) {}

  async verify(token: string, ip: string, signal?: AbortSignal) {
    if (!token || token.length > 2048) return false;
    try {
      const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: this.secret, response: token, ...(ip && ip !== "unknown" ? { remoteip: ip } : {}) }),
        signal: signal ?? AbortSignal.timeout(5000),
      });
      if (!r.ok) return false;
      const v = (await r.json()) as { success?: boolean; hostname?: string; action?: string };
      // The token must be for the sign-up action, issued on one of our own hostnames. Cloudflare's test
      // keys answer with hostname "example.com", so the action alone is checked when testing on dev
      if (!v.success || (v.action && v.action !== "signup")) return false;
      return this.hostnames.length === 0 || this.hostnames.includes(String(v.hostname ?? ""));
    } catch {
      return false;
    }
  }
}


/** Outbound email */
export interface Mailer {
  // Send one message with plain text and HTML bodies; replyTo, when given, is where answers go. An
  // aborted signal cancels the request where the provider's SDK supports it
  // With attachments the message goes out raw: the HTML shows images that carry a cid, and every file also attaches
  send(to: string, subject: string, text: string, html: string, replyTo?: string, signal?: AbortSignal, attachments?: Attachment[], as?: SenderKind): Promise<void>;
}


/** What storage reports for a key; `code` is the provider's error name, safe to log */
export type Inspection = { kind: "present"; size: number } | { kind: "absent" } | { kind: "denied" } | { kind: "error"; code: string };
/** The scan's verdict, plus "absent" (no object) and "error" (couldn't ask), which aren't verdicts */
// "unscanned" means this environment runs no scan at all (dev); it is not a clean verdict
export type ScanVerdict = "pending" | "clean" | "infected" | "unsupported" | "failed" | "absent" | "error" | "unscanned";


/** File storage: short-lived links for the browser to upload and download directly, and the scan result */
export interface Storage {
  // A link the browser PUTs the bytes to, with this content type
  putUrl(key: string, contentType: string, size: number): Promise<string>;
  // A download link that saves the file under its own name
  // With `inline`, the browser shows it in a tab instead of saving it (viewable types only, see VIEWABLE in the domain)
  getUrl(key: string, name: string, inline?: string): Promise<string>;
  // What is stored at the key, with each outcome told apart: the size, nothing there, refused (the
  // bucket denies reads until the scan tags a file clean), or a provider problem worth retrying
  inspect(key: string): Promise<Inspection>;
  // The malware scan's verdict: no tag yet means still running; absent and error are kept distinct
  scan(key: string): Promise<ScanVerdict>;
  // Remove the file
  remove(key: string): Promise<void>;
  // Remove many files at once, the same way; answers with the keys that weren't removed
  removeMany(keys: string[]): Promise<string[]>;
  // Store bytes the server itself received (a bug report's screenshot); the scan treats them like any upload
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  // The stored bytes, for a file the server itself will pass on (a scanned screenshot going into an email)
  get(key: string): Promise<Uint8Array>;
}


/** Outbound text messages; `to` is an E.164 number such as +15551234567 */
export interface Texter {
  // An aborted signal cancels the request where the provider's SDK supports it
  send(to: string, body: string, signal?: AbortSignal): Promise<void>;
}


/** What neon1's alert service is asked to send. The title and text reach third parties (push, text), so they say who and what but never quote anyone's message; the rest rides in `email`, which only neon1's own addresses receive */
export interface NotifyRequest {
  severity: "critical" | "important" | "info";
  title: string;
  text: string;
  source: string;
  url?: string;
  dedupeKey?: string;
  quiet?: boolean;
  /** A test organization's notice: neon1-notify logs it, marked test, and sends it nowhere */
  test?: boolean;
  channels?: ("email" | "push" | "sms")[];
  email?: {
    to?: string[];
    subject: string;
    text: string;
    html: string;
    as?: AlertSender;
    replyTo?: string;
    // A chat thread the alert can be answered from: the service adds a signed Reply-To
    replyThread?: { kind: "chat"; ref: string };
    attachments?: { name: string; type: string; b64: string; cid?: string }[];
  };
}

/** The service's answer: what each channel did (sent, skipped:<reason>, or error) and whether a repeat was dropped */
export interface NotifyResult {
  delivered: { email: string; push: string; sms: string };
  deduped: boolean;
}

/** neon1's own alerts: email, phone push and text by severity (the neon1-notify service) */
export interface Notifier {
  notify(n: NotifyRequest, signal?: AbortSignal): Promise<NotifyResult>;
}


/** Calls the neon1-notify function directly; IAM allows this role to invoke that one function only */
export class LambdaNotifier implements Notifier {
  // One try, so one alert. Longer than any caller's signal, so that decides
  private client = new LambdaClient(withLimits({ maxAttempts: 1 }, 10_000));
  constructor(private fn: string) {}
  async notify(n: NotifyRequest, signal?: AbortSignal) {
    const r = await this.client.send(new InvokeCommand({ FunctionName: this.fn, Payload: new TextEncoder().encode(JSON.stringify(n)) }), { abortSignal: signal });
    // A function error carries its message in the payload; name only that it failed. It isn't a NotifyError
    // (lib/alert.ts), which means the service took the alert: a crash may have said nothing, so it's sent again
    if (r.FunctionError) throw Object.assign(new Error("notify failed"), { name: "NotifyCrash" });
    return JSON.parse(new TextDecoder().decode(r.Payload)) as NotifyResult;
  }
}


/** Hands a long job to the worker function, which reads it from the table by its id */
export interface Worker {
  start(job: string): Promise<void>;
}


export class LambdaWorker implements Worker {
  // Asked inside a web request, so it gives up soon; a job delivered twice is taken once (lib/jobs.ts)
  private client = new LambdaClient(withLimits({ maxAttempts: 2 }, 3000));
  constructor(private fn: string) {}
  async start(job: string) {
    const r = await this.client.send(new InvokeCommand({ FunctionName: this.fn, InvocationType: "Event", Payload: new TextEncoder().encode(JSON.stringify({ source: "1neon-job", id: job })) }));
    if (r.StatusCode !== 202) throw new Error("The worker didn't take the job.");
  }
}


/** Push alerts to neon1's own phone (Pushover). Only neon1 is ever the recipient, never a client */
export interface Pusher {
  // `quiet` delivers without a sound; an aborted signal cancels the request
  send(title: string, message: string, opts?: { url?: string; quiet?: boolean; signal?: AbortSignal }): Promise<void>;
}


/** Pushover's message API. The app token and user key come from SSM at cold start, never the repo */
export class PushoverPusher implements Pusher {
  constructor(private token: string, private user: string) {}
  async send(title: string, message: string, opts: { url?: string; quiet?: boolean; signal?: AbortSignal } = {}) {
    const r = await fetch("https://api.pushover.net/1/messages.json", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: this.token, user: this.user, title, message, priority: opts.quiet ? "-1" : "0", ...(opts.url ? { url: opts.url, url_title: "Open the inbox" } : {}) }),
      signal: opts.signal ?? AbortSignal.timeout(5000),
    });
    // The status only: the body can echo the request
    if (!r.ok) throw Object.assign(new Error(`pushover ${r.status}`), { name: "PushoverError" });
  }
}


// Upload and download links live five minutes: long enough for a phone on a slow network
const LINK_SECONDS = 300;


/** S3, scanned by GuardDuty, which tags each object with its result */
export class S3Storage implements Storage {
  // Region and credentials come from the Lambda environment
  private s3 = new S3Client(withLimits({}, 10_000));
  // `scanning` is false only where the bucket has no GuardDuty plan (dev); it defaults to waiting
  constructor(private bucket: string, private scanning = true) {}

  // The declared size is signed into the link, so S3 refuses a body of any other length. The signed
  // If-None-Match makes the link create the object once: a second PUT, even inside the five minutes,
  // gets 412 and can't swap the bytes after they were scanned and recorded
  async putUrl(key: string, contentType: string, size: number) {
    return getSignedUrl(this.s3, new PutObjectCommand({ Bucket: this.bucket, Key: key, ContentType: contentType, ContentLength: size, IfNoneMatch: "*" }), { expiresIn: LINK_SECONDS, signableHeaders: new Set(["content-length", "content-type", "if-none-match"]) });
  }

  // The bucket refuses this download until GuardDuty tags the object clean
  async getUrl(key: string, name: string, inline?: string) {
    const disposition = `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name)}`;
    return getSignedUrl(this.s3, new GetObjectCommand({ Bucket: this.bucket, Key: key, ResponseContentDisposition: disposition, ...(inline ? { ResponseContentType: inline } : {}) }), { expiresIn: LINK_SECONDS });
  }

  // GetObjectAttributes needs s3:GetObject as well as its own permission, so while the bucket denies
  // reads of an unscanned object this answers "denied"; after the clean tag it reads the size
  async inspect(key: string): Promise<Inspection> {
    try {
      const size = (await this.s3.send(new GetObjectAttributesCommand({ Bucket: this.bucket, Key: key, ObjectAttributes: ["ObjectSize"] }))).ObjectSize;
      return size === undefined ? { kind: "error", code: "NoSize" } : { kind: "present", size };
    } catch (e) {
      return s3Failure(e);
    }
  }

  // Tags aren't covered by the read deny, so the verdict can be read while the scan runs. GuardDuty
  // writes NO_THREATS_FOUND, THREATS_FOUND, UNSUPPORTED, ACCESS_DENIED, or FAILED
  async scan(key: string): Promise<ScanVerdict> {
    // No scan plan on this bucket, so no tag will ever come: say so instead of waiting for one
    if (!this.scanning) return "unscanned";
    try {
      const r = await this.s3.send(new GetObjectTaggingCommand({ Bucket: this.bucket, Key: key }));
      const v = r.TagSet?.find((t) => t.Key === "GuardDutyMalwareScanStatus")?.Value;
      if (v === undefined) return "pending";
      return v === "NO_THREATS_FOUND" ? "clean" : v === "THREATS_FOUND" ? "infected" : v === "UNSUPPORTED" ? "unsupported" : "failed";
    } catch (e) {
      const f = s3Failure(e);
      return f.kind === "absent" ? "absent" : "error";
    }
  }

  async remove(key: string) {
    await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  // Up to 1,000 keys a request. No version is named, as in remove, so a versioned bucket keeps each one behind a marker
  async removeMany(keys: string[]) {
    const failed: string[] = [];
    for (let i = 0; i < keys.length; i += 1000) {
      const r = await this.s3.send(new DeleteObjectsCommand({ Bucket: this.bucket, Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })), Quiet: true } }));
      failed.push(...(r.Errors ?? []).map((e) => e.Key ?? ""));
    }
    return failed;
  }

  // Bytes that came through the API, not a presigned link; the bucket encrypts them and GuardDuty tags them like any other object
  async put(key: string, bytes: Uint8Array, contentType: string) {
    await this.s3.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: bytes, ContentType: contentType, ContentLength: bytes.length }));
  }

  // The bucket refuses this until the scan tags the object clean, so a caller reads only after a clean verdict
  async get(key: string) {
    const r = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return r.Body!.transformToByteArray();
  }
}


/** An S3 error as an inspection: missing object, refused, or anything else by its error name */
function s3Failure(e: unknown): Inspection {
  const err = e as { name?: string; $metadata?: { httpStatusCode?: number } };
  const status = err.$metadata?.httpStatusCode;
  if (err.name === "NoSuchKey" || err.name === "NotFound" || status === 404) return { kind: "absent" };
  if (err.name === "AccessDenied" || status === 403) return { kind: "denied" };
  return { kind: "error", code: err.name || "Error" };
}


/** Cognito user pool as the directory */
export class CognitoDirectory implements Directory {
  // Region and credentials come from the Lambda environment
  // Long enough for a call that runs the message trigger, which may take five seconds
  private idp = new CognitoIdentityProviderClient(withLimits({}, 8000));
  constructor(private userPoolId: string) {}

  // Create the Cognito user for an invitee if missing; an existing user is fine
  async ensureUser(email: string) {
    try {
      await this.idp.send(new AdminGetUserCommand({ UserPoolId: this.userPoolId, Username: email }));
      return false;
    } catch {
      /* not found: create */
    }
    try {
      await this.idp.send(
        new AdminCreateUserCommand({
          UserPoolId: this.userPoolId,
          Username: email,
          MessageAction: "SUPPRESS", // 1NEON sends its own invite email
          UserAttributes: [
            { Name: "email", Value: email },
            // Marked verified so Cognito will send sign-in codes there. The invite itself proves
            // nothing; the address is proved when its holder signs in with a code sent to it
            { Name: "email_verified", Value: "true" },
          ],
        }),
      );
      return true;
    } catch (e) {
      if (!(e instanceof UsernameExistsException)) throw e;
      return false;
    }
  }

  // Delete a sign-in account; one already gone counts as done. neon1's apps share these accounts, and bright
  // puts everyone who signs in there in its group (neon1-bright, CognitoSignIn.claim)
  async removeUser(email: string) {
    try {
      const r = await this.idp.send(new AdminListGroupsForUserCommand({ UserPoolId: this.userPoolId, Username: email }));
      if (r.Groups?.some((g) => g.GroupName === "bright")) return "kept" as const;
      await this.idp.send(new AdminDeleteUserCommand({ UserPoolId: this.userPoolId, Username: email }));
    } catch (e) {
      if ((e as { name?: string }).name !== "UserNotFoundException") throw e;
    }
    return "deleted" as const;
  }

  // `sub` is checked by the caller, since it goes into the search as written
  async bySubject(sub: string) {
    const user = (await this.idp.send(new ListUsersCommand({ UserPoolId: this.userPoolId, Filter: `sub = "${sub}"`, Limit: 2 }))).Users?.[0];
    if (!user?.Username) return undefined;
    const r = await this.idp.send(new AdminListGroupsForUserCommand({ UserPoolId: this.userPoolId, Username: user.Username }));
    return { username: user.Username, email: user.Attributes?.find((a) => a.Name === "email")?.Value ?? "", groups: (r.Groups ?? []).flatMap((g) => g.GroupName ?? []) };
  }

  async subjectOf(email: string) {
    try {
      const r = await this.idp.send(new AdminGetUserCommand({ UserPoolId: this.userPoolId, Username: email }));
      return r.UserAttributes?.find((a) => a.Name === "sub")?.Value;
    } catch (e) {
      if ((e as { name?: string }).name !== "UserNotFoundException") throw e;
      return undefined;
    }
  }

  async leaveGroup(username: string, group: string) {
    await this.idp.send(new AdminRemoveUserFromGroupCommand({ UserPoolId: this.userPoolId, Username: username, GroupName: group })).catch((e) => {
      if ((e as { name?: string }).name !== "UserNotFoundException") throw e;
    });
  }

  // Cognito's own authenticator setting and passkeys. Both lookups must answer: a failed passkey
  // list is "don't know", never "no passkeys", so it can't make an enrolled account look unenrolled
  async factors(accessToken: string) {
    const [user, keys] = await Promise.all([
      this.idp.send(new GetUserCommand({ AccessToken: accessToken })),
      this.idp.send(new ListWebAuthnCredentialsCommand({ AccessToken: accessToken, MaxResults: 20 })),
    ]);
    return { totp: (user.UserMFASettingList ?? []).includes("SOFTWARE_TOKEN_MFA"), passkeys: keys.Credentials?.length ?? 0 };
  }

  // Passkey registration runs on the person's own access token; no admin rights involved
  async startPasskey(accessToken: string) {
    return (await this.idp.send(new StartWebAuthnRegistrationCommand({ AccessToken: accessToken }))).CredentialCreationOptions;
  }

  async finishPasskey(accessToken: string, credential: unknown) {
    await this.idp.send(new CompleteWebAuthnRegistrationCommand({ AccessToken: accessToken, Credential: credential as never }));
  }

  async listPasskeys(accessToken: string) {
    const r = await this.idp.send(new ListWebAuthnCredentialsCommand({ AccessToken: accessToken }));
    return (r.Credentials ?? []).map((c) => ({ id: c.CredentialId!, name: c.FriendlyCredentialName || "Passkey", added: c.CreatedAt?.toISOString() }));
  }

  async removePasskey(accessToken: string, id: string) {
    await this.idp.send(new DeleteWebAuthnCredentialCommand({ AccessToken: accessToken, CredentialId: id }));
  }

  async dropTotp(email: string) {
    await this.idp.send(new AdminSetUserMFAPreferenceCommand({ UserPoolId: this.userPoolId, Username: email, SoftwareTokenMfaSettings: { Enabled: false, PreferredMfa: false } })).catch((e) => {
      const name = (e as Error).name;
      // An environment whose role doesn't allow it yet: say so loudly, and let the rest of the report go through
      if (name === "AccessDeniedException") console.error(JSON.stringify({ level: "error", message: "authenticator switch-off not allowed" }));
      else if (name !== "UserNotFoundException") throw e;
    });
  }

  async signOut(email: string) {
    await this.idp.send(new AdminUserGlobalSignOutCommand({ UserPoolId: this.userPoolId, Username: email })).catch((e) => {
      // Invited but never signed in, or Google only: no account by this name to sign out
      if ((e as Error).name !== "UserNotFoundException") throw e;
    });
  }
}


/** SES v2 sender for invites and notices */
export class SesMailer implements Mailer {
  // Region and credentials come from the Lambda environment
  // One try: a second could mail twice
  private ses = new SESv2Client(withLimits({ maxAttempts: 1 }, 8000));
  // `configSet` names the SES configuration set; without it SES uses the identity's default
  // `from` is the portal's From (its address gives the sending domain); `dev` marks every sender name "[DEV]" (the subject stays as written)
  constructor(private from: string, private configSet?: string, private dev = false) {}

  // One recipient per message, so addresses never leak between invitees
  // The AWS SDK takes an abort signal per call, so a timed-out send is cancelled rather than left running
  async send(to: string, subject: string, text: string, html: string, replyTo?: string, signal?: AbortSignal, attachments: Attachment[] = [], as: SenderKind = "portal") {
    const from = fromHeader(as, this.from.slice(this.from.lastIndexOf("@") + 1).replace(/>$/, ""), this.dev);
    if (attachments.length) {
      const data = new TextEncoder().encode(rawMessage({ from, to, subject, replyTo, text, html, attachments }));
      await this.ses.send(
        new SendEmailCommand({ FromEmailAddress: from, Destination: { ToAddresses: [to] }, ...(this.configSet ? { ConfigurationSetName: this.configSet } : {}), Content: { Raw: { Data: data } } }),
        { abortSignal: signal },
      );
      return;
    }
    await this.ses.send(
      new SendEmailCommand({
        FromEmailAddress: from,
        Destination: { ToAddresses: [to] },
        ...(replyTo ? { ReplyToAddresses: [replyTo] } : {}),
        ...(this.configSet ? { ConfigurationSetName: this.configSet } : {}),
        Content: { Simple: { Subject: { Data: subject }, Body: { Text: { Data: text }, Html: { Data: html } } } },
      }),
      { abortSignal: signal },
    );
  }
}


/** Texts through AWS End User Messaging, from 1NEON's toll-free number; replies of STOP opt out on AWS's side */
export class AwsTexter implements Texter {
  // One try: a second could text twice
  private client = new PinpointSMSVoiceV2Client(withLimits({ maxAttempts: 1 }, 8000));
  constructor(private from: string) {}
  // Cancelled through the abort signal when the caller's time limit passes
  async send(to: string, body: string, signal?: AbortSignal) {
    await this.client.send(new SendTextMessageCommand({ DestinationPhoneNumber: to, OriginationIdentity: this.from, MessageBody: body, MessageType: "TRANSACTIONAL" }), { abortSignal: signal });
  }
}


// The local and test stand-ins and the email templates live in their own files, free of AWS, so the
// browser demo can run the same API; they're re-exported here for existing imports
export { MemoryDirectory, MemoryMailer, MemoryNotifier, MemoryPusher, MemoryStorage, MemoryTexter } from "./local.ts";
export { inviteEmail, passkeyEmail } from "./emails.ts";


// Signed agreements, invoices, and payments are kept at least seven years
const KEEP_YEARS = 7;

/** S3 with Object Lock: each copy is locked in governance mode, so only break-glass access can remove it */
export class S3Records implements Records {
  private s3 = new S3Client(withLimits({}, 10_000));
  constructor(private bucket: string) {}

  async put(key: string, record: unknown) {
    const until = new Date();
    until.setUTCFullYear(until.getUTCFullYear() + KEEP_YEARS);
    await this.s3.send(new PutObjectCommand({
      Bucket: this.bucket, Key: key, Body: JSON.stringify(record, null, 2), ContentType: "application/json",
      ObjectLockMode: "GOVERNANCE", ObjectLockRetainUntilDate: until, ChecksumAlgorithm: "SHA256",
    }));
  }
}
