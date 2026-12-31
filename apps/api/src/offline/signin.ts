// apps/api/src/offline/signin.ts - Cognito's stand-in, at its edge. 1NEON's own sign-in code (auth.ts) runs whole: its
// steps, cookies, renewals, and token checks. Only the calls it makes to Cognito are answered here, from the data file.


import { createHash, createPublicKey, generateKeyPairSync, randomBytes, randomInt, randomUUID, sign, verify } from "node:crypto";
import { CognitoAuth } from "../auth.ts";
import type { Directory } from "../services.ts";
import type { Data, SentMail } from "./data.ts";
import { must } from "./must.ts";


const POOL = "us-east-1_offline00", CLIENT = "offline";
const ISSUER = `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`;
// The address 1NEON is told Cognito's own pages are at. site.ts turns it into pages here, and nothing resolves it
export const AUTH_DOMAIN = "signin.offline.invalid";
const ACCESS_S = 15 * 60, REFRESH_S = 30 * 86_400, SESSION_S = 180, CODE_TRIES = 3;

const failure = (name: string, message: string) => Object.assign(new Error(message), { name });
const b64 = (v: string | Buffer | object) => Buffer.from(Buffer.isBuffer(v) || typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const seconds = () => Math.floor(Date.now() / 1000);

/** The public key in a new passkey's record: an elliptic-curve point, written as two labeled 32-byte numbers */
function pointIn(attestation: Buffer) {
  const at = attestation.lastIndexOf(Buffer.from([0x21, 0x58, 0x20]));
  if (at < 0 || attestation.length < at + 70 || attestation[at + 35] !== 0x22) return undefined;
  return { x: attestation.subarray(at + 3, at + 35).toString("base64url"), y: attestation.subarray(at + 38, at + 70).toString("base64url") };
}

interface Pending { email: string; until: number; code?: string; challenge?: string; tries: number }


export class SignInStandIn {
  // Made for this process, so nobody can sign a token for another one: a restart signs everyone out
  private keys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  private pending = new Map<string, Pending>();
  private refresh = new Map<string, { email: string; jti: string; until: number; google: boolean }>();
  private codes = new Map<string, { email: string; challenge: string }>();
  private access = new Map<string, string>();
  private registering = new Map<string, string>();

  constructor(private data: Data, private publicUrl: string, private sent: (mail: SentMail) => void, private changed: () => void) {}

  /** 1NEON's own sign-in class, with its Cognito calls and signing keys coming from here */
  auth(ask: (command: object, answer: () => Promise<unknown>) => Promise<unknown> = (_command, answer) => answer()): CognitoAuth {
    const auth = new CognitoAuth({ userPoolId: POOL, clientId: CLIENT, authDomain: AUTH_DOMAIN, publicUrl: this.publicUrl, originSecret: "offline" });
    const jwks = { keys: [{ ...this.keys.publicKey.export({ format: "jwk" }), kid: "offline", use: "sig" as const, alg: "RS256" as const }] };
    for (const verifier of [auth["access"], auth["idt"]]) verifier.cacheJwks(jwks as Parameters<typeof verifier.cacheJwks>[0]);
    auth["idp"] = { send: (command: { constructor: { name: string }; input: unknown }) => ask(command, () => this.call(command)) } as unknown as CognitoAuth["idp"];
    return auth;
  }

  private account(email: string) { return this.data.accounts.get(email.toLowerCase()); }

  /** The two calls sign-in makes */
  private async call(command: { constructor: { name: string }; input: unknown }) {
    const input = command.input as { ChallengeName?: string; Session?: string; AuthParameters?: Record<string, string>; ChallengeResponses?: Record<string, string> };
    if (command.constructor.name === "InitiateAuthCommand") {
      const email = must(must(input.AuthParameters).USERNAME).toLowerCase();
      if (must(input.AuthParameters).PREFERRED_CHALLENGE === "WEB_AUTHN" && this.account(email)?.passkeys.length) return this.askPasskey(email);
      return { ChallengeName: "SELECT_CHALLENGE", Session: this.hold(email), AvailableChallenges: ["EMAIL_OTP", ...(this.account(email)?.passkeys.length ? ["WEB_AUTHN"] : [])] };
    }
    if (command.constructor.name !== "RespondToAuthChallengeCommand") throw new Error(`offline: Cognito's ${command.constructor.name} has no stand-in`);
    const held = this.pending.get(input.Session ?? "");
    const answers = must(input.ChallengeResponses);
    if (!held || held.until < Date.now() || held.email !== must(answers.USERNAME).toLowerCase()) throw failure("NotAuthorizedException", "Invalid session for the user, session is expired.");
    if (input.ChallengeName === "SELECT_CHALLENGE") {
      this.pending.delete(must(input.Session));
      return answers.ANSWER === "WEB_AUTHN" ? this.askPasskey(held.email) : this.mailCode(held.email);
    }
    if (input.ChallengeName === "EMAIL_OTP") {
      if (held.code === answers.EMAIL_OTP_CODE && this.account(held.email)) { this.pending.delete(must(input.Session)); return { AuthenticationResult: this.tokens(held.email) }; }
      if (++held.tries >= CODE_TRIES) { this.pending.delete(must(input.Session)); throw failure("NotAuthorizedException", "Too many wrong codes."); }
      throw failure("CodeMismatchException", "Invalid code.");
    }
    if (input.ChallengeName === "WEB_AUTHN") {
      this.pending.delete(must(input.Session));
      if (!this.passkeyHolds(held, must(answers.CREDENTIAL))) throw failure("NotAuthorizedException", "The passkey wasn't accepted.");
      return { AuthenticationResult: this.tokens(held.email) };
    }
    throw new Error(`offline: Cognito's ${input.ChallengeName} step has no stand-in`);
  }

  private hold(email: string, more: Partial<Pending> = {}) {
    const session = randomBytes(24).toString("base64url");
    this.pending.set(session, { email, until: Date.now() + SESSION_S * 1000, tries: 0, ...more });
    return session;
  }

  // An address with no account gets the same answer and no mail, as Cognito does
  private mailCode(email: string) {
    const code = String(randomInt(0, 1e8)).padStart(8, "0");
    if (this.account(email)) this.sent({ at: new Date().toISOString(), to: email, subject: "Your sign-in code", text: `Your sign-in code is ${code}`, html: "" });
    return { ChallengeName: "EMAIL_OTP", Session: this.hold(email, { code }) };
  }

  private askPasskey(email: string) {
    const challenge = randomBytes(32).toString("base64url");
    const allowCredentials = (this.account(email)?.passkeys ?? []).map((p) => ({ type: "public-key", id: p.id }));
    return { ChallengeName: "WEB_AUTHN", Session: this.hold(email, { challenge }), ChallengeParameters: { CREDENTIAL_REQUEST_OPTIONS: JSON.stringify({ challenge, rpId: new URL(this.publicUrl).hostname, allowCredentials, userVerification: "preferred", timeout: 180_000 }) } };
  }

  /** The browser signed this very challenge, on this site, with a passkey the account holds */
  private passkeyHolds(held: Pending, credential: string) {
    const c = JSON.parse(credential) as { id: string; response: { clientDataJSON: string; authenticatorData: string; signature: string } };
    const key = this.account(held.email)?.passkeys.find((p) => p.id === c.id);
    const client = Buffer.from(c.response.clientDataJSON, "base64url");
    if (!key || !this.signedHere(client, "webauthn.get", held.challenge)) return false;
    const said = Buffer.concat([Buffer.from(c.response.authenticatorData, "base64url"), createHash("sha256").update(client).digest()]);
    return verify("sha256", said, createPublicKey({ key: { kty: "EC", crv: "P-256", ...key.publicKey }, format: "jwk" }), Buffer.from(c.response.signature, "base64url"));
  }

  private signedHere(client: Buffer, type: string, challenge: string | undefined) {
    const said = JSON.parse(client.toString("utf8")) as { type: string; challenge: string; origin: string };
    return said.type === type && Boolean(challenge) && said.challenge === challenge && said.origin === new URL(this.publicUrl).origin;
  }

  /** Real signed tokens, of the shape Cognito's are, which auth.ts checks as it checks Cognito's */
  private tokens(email: string, was?: { jti: string; google: boolean }, google = was?.google ?? false) {
    const jti = was?.jti ?? randomUUID(), at = seconds(), sub = must(this.account(email)).sub;
    const jwt = (claims: object) => {
      const body = `${b64({ alg: "RS256", kid: "offline" })}.${b64({ iss: ISSUER, sub, origin_jti: jti, iat: at, auth_time: at, exp: at + ACCESS_S, jti: randomUUID(), ...claims })}`;
      return `${body}.${sign("sha256", Buffer.from(body), this.keys.privateKey).toString("base64url")}`;
    };
    const AccessToken = jwt({ token_use: "access", client_id: CLIENT, username: sub, scope: "aws.cognito.signin.user.admin" });
    this.access.set(AccessToken, email);
    const IdToken = jwt({ token_use: "id", aud: CLIENT, email, email_verified: true, ...(google ? { identities: [{ providerName: "Google" }] } : {}) });
    if (was) return { AccessToken, IdToken };
    const RefreshToken = randomBytes(48).toString("base64url");
    this.refresh.set(RefreshToken, { email, jti, until: Date.now() + REFRESH_S * 1000, google });
    return { AccessToken, IdToken, RefreshToken };
  }

  /** The person picked an account on the Google page's stand-in: back to 1NEON with a code */
  googleReturn(query: URLSearchParams, email: string) {
    if (!this.account(email)) this.newAccount(email);
    const code = randomUUID();
    this.codes.set(code, { email: email.toLowerCase(), challenge: query.get("code_challenge") ?? "" });
    return `${query.get("redirect_uri")}?${new URLSearchParams({ code, state: query.get("state") ?? "" })}`;
  }

  /** Cognito's token addresses, which auth.ts reaches with fetch */
  async endpoint(path: string, form: URLSearchParams): Promise<Response> {
    const no = (error: string) => Response.json({ error }, { status: 400 });
    const answer = (t: ReturnType<SignInStandIn["tokens"]>) => Response.json({ access_token: t.AccessToken, id_token: t.IdToken, ...("RefreshToken" in t ? { refresh_token: t.RefreshToken } : {}) });
    if (path === "/oauth2/revoke") { this.refresh.delete(form.get("token") ?? ""); return new Response(null, { status: 200 }); }
    if (path !== "/oauth2/token") return no("invalid_request");
    if (form.get("grant_type") === "refresh_token") {
      const r = this.refresh.get(form.get("refresh_token") ?? "");
      return r && r.until > Date.now() && this.account(r.email) ? answer(this.tokens(r.email, r)) : no("invalid_grant");
    }
    const c = this.codes.get(form.get("code") ?? "");
    this.codes.delete(form.get("code") ?? "");
    const proof = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url");
    return c && c.challenge === proof ? answer(this.tokens(c.email, undefined, true)) : no("invalid_grant");
  }

  private newAccount(email: string) {
    this.data.accounts.set(email.toLowerCase(), { sub: randomUUID(), passkeys: [] });
    this.changed();
  }

  /** The user pool as an administrator and as the person sees it */
  directory(): Directory {
    const mine = (token: string) => {
      const email = this.access.get(token), account = email ? this.account(email) : undefined;
      if (!email || !account) throw failure("NotAuthorizedException", "Invalid access token");
      return { email, account };
    };
    return {
      ensureUser: async (email) => { if (this.account(email)) return false; this.newAccount(email); return true; },
      removeUser: async (email) => { this.data.accounts.delete(email.toLowerCase()); this.changed(); return "deleted"; },
      factors: async (token) => ({ totp: false, passkeys: mine(token).account.passkeys.length }),
      startPasskey: async (token) => {
        const { email, account } = mine(token), challenge = randomBytes(32).toString("base64url");
        this.registering.set(email, challenge);
        return {
          challenge, rp: { id: new URL(this.publicUrl).hostname, name: "1NEON" }, user: { id: b64(account.sub), name: email, displayName: email },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }], timeout: 60_000,
          excludeCredentials: account.passkeys.map((p) => ({ type: "public-key", id: p.id })), authenticatorSelection: { residentKey: "required", userVerification: "preferred" },
        };
      },
      finishPasskey: async (token, credential) => {
        const { email, account } = mine(token);
        const c = credential as { id?: string; response?: { clientDataJSON?: string; attestationObject?: string } };
        const challenge = this.registering.get(email);
        this.registering.delete(email);
        const publicKey = pointIn(Buffer.from(c.response?.attestationObject ?? "", "base64url"));
        if (!c.id || !publicKey || !this.signedHere(Buffer.from(c.response?.clientDataJSON ?? "", "base64url"), "webauthn.create", challenge)) throw failure("WebAuthnCredentialNotSupportedException", "The passkey wasn't accepted.");
        account.passkeys.push({ id: c.id, name: "Passkey", publicKey, addedAt: new Date().toISOString() });
        this.changed();
      },
      listPasskeys: async (token) => mine(token).account.passkeys.map((p) => ({ id: p.id, name: p.name, added: p.addedAt })),
      removePasskey: async (token, id) => { const { account } = mine(token); account.passkeys = account.passkeys.filter((p) => p.id !== id); this.changed(); },
      dropTotp: async () => {},
      signOut: async (email) => { for (const [token, r] of this.refresh) if (r.email === email.toLowerCase()) this.refresh.delete(token); },
    };
  }
}
