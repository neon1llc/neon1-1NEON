// apps/api/src/handlers/auth-triggers.ts - Cognito triggers. Pre sign-up: only invited, verified
// emails may get an account, including first-time Google sign-ins (which Cognito creates even with
// admin-only sign-up). Codes: sign-in and verification emails in the neon1 design, either sent here
// (custom email sender, so the subject can carry the code) or worded for Cognito to send (custom message).


import { buildClient, CommitmentPolicy, KmsKeyringNode } from "@aws-crypto/client-node";
import type { CustomEmailSenderTriggerEvent, CustomMessageTriggerEvent, PreSignUpTriggerEvent } from "aws-lambda";
import { codeEmail, codeSubject, signInCodeEmail } from "../emails.ts";
import { SesMailer } from "../services.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";


// TABLE_NAME is set by Terraform on the trigger function
const repo = new Repo(new DynamoTable(process.env.TABLE_NAME!));
// The sign-in page that codes are entered on (PUBLIC_URL is set by Terraform; dev.neon1.tech in dev)
const PORTAL = `${process.env.PUBLIC_URL ?? "https://neon1.tech"}/1NEON/`;
// Where the dev site's gate takes its emailed link (neon1-aws-infrastructure site-dev)
const GATE = `${process.env.PUBLIC_URL ?? "https://neon1.tech"}/__auth`;


/** One function serves both triggers; Cognito names the trigger in triggerSource */
export async function handler(event: PreSignUpTriggerEvent | CustomMessageTriggerEvent | CustomEmailSenderTriggerEvent) {
  if (event.triggerSource.startsWith("CustomEmailSender_")) return sendCode(event as CustomEmailSenderTriggerEvent);
  if (event.triggerSource.startsWith("CustomMessage_")) {
    const zone = await zoneFor((event as CustomMessageTriggerEvent).request.userAttributes);
    return message(event as CustomMessageTriggerEvent, new Date(), zone);
  }
  return preSignUp(event as PreSignUpTriggerEvent);
}


// The person's own time zone, when 1NEON has one; a lookup that fails never holds back a code
async function zoneFor(attributes: { [key: string]: string } | undefined) {
  const mail = String(attributes?.email ?? "").toLowerCase();
  return (async () => (mail ? (await repo.getUser((await repo.userIdForEmail(mail)) ?? ""))?.timeZone : undefined))().catch(() => undefined);
}


// The wording for each kind of code Cognito sends. `name` ends the subject once the code is known; `subject` is
// what it reads while Cognito holds the code ({####} fills in the body only). `says` is the sentence naming the
// code, which mail apps that offer to copy one look for
type Kind = { subject: string; name: string; kind: string; title: string; says: string; lead: string };
const CONFIRM = { name: "1NEON verification code", kind: "email confirmation", says: "Your 1NEON confirmation code is", lead: "Enter it in 1NEON to confirm this address." };
const CODES: Record<string, Kind> = {
  ForgotPassword: { subject: "Your 1NEON reset code", name: "1NEON reset code", kind: "reset code", title: "Your reset code", says: "Your 1NEON reset code is", lead: "Enter it to choose a new password." },
  UpdateUserAttribute: { ...CONFIRM, subject: "Confirm your new email for 1NEON", title: "Confirm your new email" },
  VerifyUserAttribute: { ...CONFIRM, subject: "Confirm your email for 1NEON", title: "Confirm your email" },
};


/** The email for one Cognito code, by the trigger name after its prefix; undefined for any kind 1NEON doesn't word */
export function codeMail(source: string, code: string, clientId: string | undefined, at: Date, zone?: string) {
  // Sign-in codes share their template with the browser demo
  if (source === "Authentication") {
    // A code the dev site's gate asked for links back to the gate, which holds that sign-in; 1NEON doesn't
    const gate = Boolean(process.env.GATE_CLIENT_ID) && clientId === process.env.GATE_CLIENT_ID;
    return signInCodeEmail({ code, portal: gate ? GATE : PORTAL, gate, at, zone });
  }
  const kind = CODES[source];
  if (!kind) return undefined;
  return codeEmail({ ...kind, subject: codeSubject(code, kind.name, kind.subject), code, portal: PORTAL, at, zone });
}


/** Custom message: put the code in the 1NEON email design; any other message keeps Cognito's default. Cognito sends
 * the HTML only, from the "1NEON Security" address set in Terraform */
export function message(event: CustomMessageTriggerEvent, at = new Date(), zone?: string) {
  const mail = codeMail(event.triggerSource.replace("CustomMessage_", ""), event.request.codeParameter, event.callerContext?.clientId, at, zone);
  if (!mail) return event;
  event.response.emailSubject = mail.subject;
  event.response.emailMessage = mail.html;
  return event;
}


// Cognito encrypts each code to the pool's KMS key with the AWS Encryption SDK
async function decryptCode(cipher: string) {
  const keyArn = process.env.CODE_KEY_ARN!;
  const { decrypt } = buildClient(CommitmentPolicy.REQUIRE_ENCRYPT_ALLOW_DECRYPT);
  const { plaintext } = await decrypt(new KmsKeyringNode({ keyIds: [keyArn] }), Buffer.from(cipher, "base64"));
  return plaintext.toString("utf8");
}


/** Custom email sender: Cognito sends nothing itself, so every kind it can raise goes out from here, as HTML and
 * plain text. A resend, a sign-up confirmation, or a kind added later reads as a verification code rather than
 * being dropped. A failure throws, and the code never reaches a log */
export async function sendCode(
  event: CustomEmailSenderTriggerEvent,
  deps = { decrypt: decryptCode, zone: zoneFor, mailer: new SesMailer(process.env.MAIL_FROM ?? "", process.env.SES_CONFIGURATION_SET, process.env.APP_ENV !== "prod") },
) {
  const { code: cipher, userAttributes } = event.request as { code?: string | null; userAttributes: { [key: string]: string } };
  const to = userAttributes?.email;
  if (!cipher || !to) return event;
  const [code, zone] = await Promise.all([deps.decrypt(cipher), deps.zone(userAttributes)]);
  const source = event.triggerSource.replace("CustomEmailSender_", "");
  const clientId = event.callerContext?.clientId;
  const mail = codeMail(source, code, clientId, new Date(), zone) ?? codeMail("VerifyUserAttribute", code, clientId, new Date(), zone)!;
  await deps.mailer.send(to, mail.subject, mail.text, mail.html, undefined, undefined, [], mail.as);
  return event;
}


/** Pre sign-up: refuse any first sign-in whose email has no invite */
async function preSignUp(event: PreSignUpTriggerEvent) {
  if (event.triggerSource === "PreSignUp_AdminCreateUser") return event; // our own invite path
  // Self sign-up and federated sign-in are admitted only for an invited email
  const email = String(event.request.userAttributes.email ?? "").toLowerCase();
  if (!email || !(await repo.userIdForEmail(email))) {
    throw new Error("This email hasn't been invited to 1NEON. Ask your organization's admin for an invite.");
  }
  return event;
}
