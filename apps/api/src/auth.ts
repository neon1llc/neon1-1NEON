// apps/api/src/auth.ts - Sign-in, finished server side. Email codes and passkeys run on the 1NEON
// page through Cognito's choice-based sign-in; authorization code + PKCE stays for Google. Tokens live only in HttpOnly cookies scoped to the API path; the
// SPA never sees them.


import { fromEdge } from "./lib/edge.ts";
import { keepsSessions } from "./lib/session-choice.ts";
import { madeAt, madeHere } from "./lib/passkeys.ts";
import { hmac } from "./lib/reply.ts";
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  RespondToAuthChallengeCommand,
  type AuthenticationResultType,
} from "@aws-sdk/client-cognito-identity-provider";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { FetchError, JwksNotAvailableInCacheError, WaitPeriodNotYetEndedJwkError } from "aws-jwt-verify/error";
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { Config } from "./config.ts";


// Cookie names; the __Secure- prefix makes browsers refuse them over plain HTTP
export const COOKIE = { access: "__Secure-1neon_at", refresh: "__Secure-1neon_rt", flow: "__Secure-1neon_flow", step: "__Secure-1neon_step", remember: "__Secure-1neon_rm" } as const;


/** Where an on-page sign-in stands: waiting for a code, a passkey, a method choice, or done */
type SignInStep =
  | { step: "choose"; methods: ("code" | "passkey")[] }
  | { step: "code" }
  | { step: "totp" }
  | { step: "passkey"; options: unknown }
  // A passkey was asked for and none works on this site, so no code was sent
  | { step: "no_passkey" }
  | { step: "done" }
  | { step: "failed" };


// How long a sign-in in progress is held
const STEP_S = 300;


// A finished sign-in, before the invite check
export interface Verified {
  sub: string;
  email: string;
  emailVerified: boolean;
  accessToken: string;
  // The token family this sign-in started; refreshes keep it
  jti?: string;
  // How this sign-in was proved; only a passkey counts as strong
  method: Method;
  refreshToken?: string;
  // The passkey this sign-in used
  credentialId?: string;
  // The account came from Google
  google?: boolean;
  // Kept past the browser: Remember me, with the privacy panel's "sessions" on
  remembered?: boolean;
}


// The ways a sign-in can finish
// "machine" is dev automation (machine.ts), which no production build contains
export type Method = "passkey" | "code" | "totp" | "hosted" | "machine";


// A verified caller: the Cognito subject, plus the email when the ID token supplied it
export interface Identity {
  sub: string;
  email?: string;
  // origin_jti: ties the caller to the session record made at sign-in
  jti?: string;
}


// PKCE and state values travel in URLs, so they use base64url
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  Buffer.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf)).toString("base64url");


// Unguessable state and verifier values from the platform CSPRNG
function randomString(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}


// PKCE S256 challenge for a verifier
async function sha256(s: string) {
  return b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}


/** Cognito couldn't be asked whether a sign-in still stands. Not the same as Cognito saying it has ended: the request is answered
 * 503 (the app answers an HTTPException as it is), and the error line is one the logged-errors alarm counts */
export class SignInUnavailable extends HTTPException {
  constructor(readonly reason: string) {
    super(503, { cause: "signin_unavailable", res: Response.json({ error: "signin_unavailable", message: "Sign-in is having trouble on our side. Nothing was lost. Try again in a minute." }, { status: 503, headers: { "retry-after": "30" } }) });
    console.error(JSON.stringify({ level: "error", message: "sign-in unavailable", reason }));
  }
}
// How long a token renewal waits for Cognito
const TOKEN_WAIT_MS = 4000;

// Managed Login flow and cookie handling for one user pool and app client
export class CognitoAuth {
  // An access token renewed during this request: the request still carries the expired one
  private renewed = new WeakMap<Request, string>();
  // Verifiers cache the pool's signing keys between requests
  private access;
  private idt;
  // Choice-based sign-in calls; the public client needs no AWS credentials for them
  private idp = new CognitoIdentityProviderClient({});

  // Both verifiers are pinned to this pool and app client
  constructor(private cfg: Required<Pick<Config, "userPoolId" | "clientId" | "authDomain" | "publicUrl">> & Pick<Config, "originSecret">) {
    this.access = CognitoJwtVerifier.create({ userPoolId: cfg.userPoolId, tokenUse: "access", clientId: cfg.clientId });
    this.idt = CognitoJwtVerifier.create({ userPoolId: cfg.userPoolId, tokenUse: "id", clientId: cfg.clientId });
  }

  // HttpOnly, Strict, and scoped to the API path, so page scripts never see a token
  private cookieOpts(maxAge: number) {
    return { httpOnly: true, secure: true, sameSite: "Strict" as const, path: "/1NEON/api", maxAge };
  }

  // Same cookie, but gone when the browser closes. Access tokens last 15 minutes anyway, and a
  // closed browser with Remember me comes back through the refresh cookie
  private sessionOnly() {
    return { ...this.cookieOpts(0), maxAge: undefined };
  }

  // Must match a callback URL registered on the app client
  get redirectUri() {
    return `${this.cfg.publicUrl}/1NEON/api/auth/callback`;
  }

  /** Who is calling, or undefined. Expired access tokens are refreshed transparently */
  async identify(c: Context): Promise<Identity | undefined> {
    const token = getCookie(c, COOKIE.access);
    if (token) {
      try {
        const p = await this.access.verify(token);
        return { sub: p.sub, jti: p.origin_jti as string | undefined };
      } catch {
        /* fall through to refresh */
      }
    }
    // No valid access token: try the refresh token once
    const refresh = getCookie(c, COOKIE.refresh);
    if (!refresh) return undefined;
    const tokens = await this.token({ grant_type: "refresh_token", refresh_token: refresh });
    if (!tokens?.access_token) return undefined;
    // A token that fails verification reads as signed out, not as a server error. Not being able to fetch the signing keys is
    // no verdict on the token: the library names none of its errors, so that case is told apart by class
    const p = await this.access.verify(tokens.access_token).catch((e: unknown) => {
      if (e instanceof FetchError || e instanceof JwksNotAvailableInCacheError || e instanceof WaitPeriodNotYetEndedJwkError) throw new SignInUnavailable("signing keys unread");
      return undefined;
    });
    if (!p) return undefined;
    // The renewed access cookie is session-only, like the first; Remember me rides on the refresh cookie alone
    setCookie(c, COOKIE.access, tokens.access_token, this.sessionOnly());
    this.renewed.set(c.req.raw, tokens.access_token);
    return { sub: p.sub, jti: p.origin_jti as string | undefined };
  }

  /** "sessions" was just switched off: the sign-in in this browser now ends when the browser closes */
  endWithBrowser(c: Context) {
    const refresh = getCookie(c, COOKIE.refresh);
    if (refresh) setCookie(c, COOKIE.refresh, refresh, this.sessionOnly());
  }

  /** The pool's API client and app client, for sign-in steps kept outside this class (machine.ts) */
  get cognito() {
    return { idp: this.idp, clientId: this.cfg.clientId };
  }

  /** Sets the session cookies from a finished Cognito sign-in, as the on-page steps do */
  adopt(c: Context, method: Method, r: AuthenticationResultType, remember = true) {
    // The choice goes with the call: a cookie set on this response isn't on the request finish reads
    return this.finish(c, method, r.AccessToken, r.IdToken, r.RefreshToken, remember);
  }

  /** The caller's current access token, for Cognito calls made on their behalf (passkeys) */
  accessToken(c: Context) {
    return this.renewed.get(c.req.raw) ?? getCookie(c, COOKIE.access);
  }

  /** GET /auth/login: go to Google through Cognito with PKCE; `hint` pre-fills the email */
  async login(c: Context, hint?: string) {
    const verifier = randomString(48);
    const state = randomString(16);
    setCookie(c, COOKIE.flow, `${state}.${verifier}`, { ...this.cookieOpts(600), sameSite: "Lax" });
    // State and verifier ride in a short-lived Lax cookie so the redirect back can read them
    const q = new URLSearchParams({
      response_type: "code",
      client_id: this.cfg.clientId,
      redirect_uri: this.redirectUri,
      scope: "openid email profile aws.cognito.signin.user.admin",
      state,
      code_challenge: await sha256(verifier),
      code_challenge_method: "S256",
      identity_provider: "Google",
      // Google's own sign-in outlives ours, so always ask which account
      prompt: "select_account",
    });
    if (hint) q.set("login_hint", hint);
    return c.redirect(`https://${this.cfg.authDomain}/oauth2/authorize?${q}`);
  }

  /** GET /auth/callback: exchange the code, set cookies, return the verified identity */
  async callback(c: Context): Promise<Verified | undefined> {
    const [state, verifier] = (getCookie(c, COOKIE.flow) ?? "").split(".");
    deleteCookie(c, COOKIE.flow, { path: "/1NEON/api", secure: true });
    // The state must match the cookie, which blocks forged callbacks
    const code = c.req.query("code");
    if (!code || !state || !verifier || c.req.query("state") !== state) return undefined;
    // The page this returns to already says the sign-in didn't finish, whatever the cause
    const tokens = await this.token({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: this.redirectUri }).catch(() => undefined);
    return this.finish(c, "hosted", tokens?.access_token, tokens?.id_token, tokens?.refresh_token);
  }

  // Sets the session cookies from fresh tokens; the ID token carries the email the invite check needs
  private async finish(c: Context, method: Method, access?: string, idToken?: string, refresh?: string, remember?: boolean): Promise<Verified | undefined> {
    if (!access || !idToken) return undefined;
    const id = await this.idt.verify(idToken);
    const at = await this.access.verify(access);
    // Remember me (the default) keeps the refresh cookie 30 days; without it the refresh cookie ends
    // with the browser. The access cookie always does, so a refresh can't make it outlive the choice
    const forget = !keepsSessions(c) || (remember === undefined ? getCookie(c, COOKIE.remember) === "0" : !remember);
    deleteCookie(c, COOKIE.remember, { path: "/1NEON/api", secure: true });
    setCookie(c, COOKIE.access, access, this.sessionOnly());
    if (refresh) setCookie(c, COOKIE.refresh, refresh, forget ? this.sessionOnly() : this.cookieOpts(30 * 24 * 3600));
    return { sub: id.sub, email: String(id.email ?? "").toLowerCase(), emailVerified: String(id.email_verified) === "true", accessToken: access, jti: at.origin_jti as string | undefined, method, refreshToken: refresh, remembered: !forget, ...(id.identities ? { google: true } : {}) };
  }

  // --- On-page sign-in: Cognito's session token waits in an HttpOnly cookie between steps ---

  // The email and Cognito session for the sign-in in progress; five minutes, like Cognito's own
  // The signature says 1NEON wrote it, for a sign-in begun here with this address. Cognito can't say so: it answers a
  // made-up session, or another person's, as a wrong code. Signing in works without it; only the record of failures needs it
  private async keep(c: Context, email: string, session: string | undefined, ours: boolean) {
    if (!session) return;
    const said = `${encodeURIComponent(email)}|${session}|${Math.floor(Date.now() / 1000) + STEP_S}`;
    const signature = ours ? await this.stepSignature(said) : undefined;
    setCookie(c, COOKIE.step, signature ? `${said}|${signature}` : said, this.cookieOpts(STEP_S));
  }
  /** The address the next step will be about, signed by 1NEON or not: what the tries are counted against */
  async stepEmail(c: Context) {
    return (await this.held(c))?.email.toLowerCase();
  }
  private async held(c: Context) {
    const [email, session, until, signature] = (getCookie(c, COOKIE.step) ?? "").split("|");
    if (!email || !session) return undefined;
    const ours = Number(until) > Date.now() / 1000 && fromEdge(signature, await this.stepSignature(`${email}|${session}|${until}`));
    return { email: decodeURIComponent(email), session, ours };
  }
  private async stepSignature(said: string) {
    return this.cfg.originSecret ? b64url(await hmac(this.cfg.originSecret, `1neon-step|${said}`)) : undefined;
  }

  // Turns Cognito's answer into the next step for the page, keeping its session for the step after
  private async next(c: Context, email: string, ours: boolean, method: Method, r: { ChallengeName?: string; Session?: string; ChallengeParameters?: Record<string, string>; AvailableChallenges?: string[]; AuthenticationResult?: AuthenticationResultType }): Promise<{ next: SignInStep; verified?: Verified }> {
    if (r.AuthenticationResult) {
      deleteCookie(c, COOKIE.step, { path: "/1NEON/api", secure: true });
      const v = await this.finish(c, method, r.AuthenticationResult.AccessToken, r.AuthenticationResult.IdToken, r.AuthenticationResult.RefreshToken);
      return v ? { next: { step: "done" }, verified: v } : { next: { step: "failed" } };
    }
    await this.keep(c, email, r.Session, ours);
    switch (r.ChallengeName) {
      case "EMAIL_OTP":
        return { next: { step: "code" } };
      case "SOFTWARE_TOKEN_MFA":
        return { next: { step: "totp" } };
      case "WEB_AUTHN":
        return { next: { step: "passkey", options: JSON.parse(r.ChallengeParameters?.CREDENTIAL_REQUEST_OPTIONS ?? "{}") } };
      case "SELECT_CHALLENGE": {
        const have = r.AvailableChallenges ?? [];
        const methods = [...(have.includes("WEB_AUTHN") ? ["passkey" as const] : []), ...(have.includes("EMAIL_OTP") ? ["code" as const] : [])];
        // A passkey was asked for and Cognito offers none (it holds none for this site's relying party): say so, and send no code
        if (method === "passkey" && !have.includes("WEB_AUTHN")) {
          deleteCookie(c, COOKIE.step, { path: "/1NEON/api", secure: true });
          return { next: { step: "no_passkey" } };
        }
        // Only a code on offer: send it straight away, with the session in this answer (the cookie is only on the response)
        if (methods.length === 1 && methods[0] === "code" && r.Session) return this.pick(c, email, r.Session, "code", ours);
        return { next: { step: methods.length ? "choose" : "failed", methods } as SignInStep };
      }
      default:
        return { next: { step: "failed" } };
    }
  }

  /** POST /auth/start: begin with an email; Cognito answers the same way whether or not it knows the person */
  async start(c: Context, email: string, remember = true, prefer?: "passkey") {
    // Held for the steps to come, like Cognito's own session
    setCookie(c, COOKIE.remember, remember ? "1" : "0", this.cookieOpts(300));
    // Confirming with a passkey asks Cognito for it straight away, skipping the choice
    const params: Record<string, string> = { USERNAME: email, ...(prefer === "passkey" ? { PREFERRED_CHALLENGE: "WEB_AUTHN" } : {}) };
    const r = await this.idp.send(new InitiateAuthCommand({ ClientId: this.cfg.clientId, AuthFlow: "USER_AUTH", AuthParameters: params }));
    return this.next(c, email, true, prefer === "passkey" ? "passkey" : "code", r);
  }

  /** POST /auth/choose: pick a code by email or a passkey */
  async choose(c: Context, method: "code" | "passkey") {
    const h = await this.held(c);
    if (!h) return { next: { step: "failed" } as SignInStep };
    return this.pick(c, h.email, h.session, method, h.ours);
  }

  // Answers Cognito's choice with a method, from a session in hand
  private async pick(c: Context, email: string, session: string, method: "code" | "passkey", ours: boolean) {
    const r = await this.idp.send(new RespondToAuthChallengeCommand({
      ClientId: this.cfg.clientId,
      ChallengeName: "SELECT_CHALLENGE",
      Session: session,
      ChallengeResponses: { USERNAME: email, ANSWER: method === "code" ? "EMAIL_OTP" : "WEB_AUTHN" },
    }));
    return this.next(c, email, ours, method === "passkey" ? "passkey" : "code", r);
  }

  /** POST /auth/answer: the emailed code, an authenticator code, or the passkey's signed response. `refused` names the
   * address whose answer was wrong, for the record of failed sign-ins, or null when 1NEON didn't sign it; it never leaves the API */
  async answer(c: Context, kind: "code" | "totp" | "passkey", value: string) {
    const h = await this.held(c);
    if (!h) return { next: { step: "failed" } as SignInStep };
    const challenge = kind === "code" ? "EMAIL_OTP" : kind === "totp" ? "SOFTWARE_TOKEN_MFA" : "WEB_AUTHN";
    const field = kind === "code" ? "EMAIL_OTP_CODE" : kind === "totp" ? "SOFTWARE_TOKEN_MFA_CODE" : "CREDENTIAL";
    // A passkey answer is written out again from what we read, so Cognito checks the very id we then trust:
    // a message naming two ids can't say one to each
    let credentialId: string | undefined;
    if (kind === "passkey") {
      let parsed: { id?: unknown; rawId?: unknown; response?: unknown };
      try { parsed = JSON.parse(value) as typeof parsed; } catch { return { next: { step: "failed" } as SignInStep }; }
      if (typeof parsed?.id !== "string" || (parsed.rawId !== undefined && parsed.rawId !== parsed.id)) return { next: { step: "failed" } as SignInStep };
      if (!madeHere(parsed, this.cfg.publicUrl)) {
        console.warn(JSON.stringify({ level: "warn", message: "passkey answer not made on this address" }));
        // One made on another page is a failed try. One that can't be read is not, as above
        return { next: { step: "failed" } as SignInStep, ...(madeAt(parsed) ? { refused: h.ours ? h.email : null } : {}) };
      }
      credentialId = parsed.id;
      value = JSON.stringify(parsed);
    }
    try {
      const r = await this.idp.send(new RespondToAuthChallengeCommand({
        ClientId: this.cfg.clientId,
        ChallengeName: challenge,
        Session: h.session,
        ChallengeResponses: { USERNAME: h.email, [field]: value },
      }));
      const next = await this.next(c, h.email, h.ours, kind, r);
      if (kind === "passkey" && "verified" in next && next.verified) next.verified.credentialId = credentialId;
      return next;
    } catch (e) {
      // A wrong code keeps the step; anything else ends it
      const name = (e as { name?: string }).name;
      const refused = h.ours ? h.email : null;
      if (name === "CodeMismatchException") return { next: { step: kind === "totp" ? "totp" : "code" } as SignInStep, wrong: true, refused };
      // Only an answer Cognito judged is a failed try, not a session that ran out
      const said = name === "NotAuthorizedException" && !/session/i.test((e as Error).message);
      return { next: { step: "failed" } as SignInStep, ...(said ? { refused } : {}) };
    }
  }

  /** Revoke a refresh token, with every access token issued from it */
  async revoke(token: string) {
    const r = await fetch(`https://${this.cfg.authDomain}/oauth2/revoke`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token, client_id: this.cfg.clientId }),
    });
    if (!r.ok) throw new Error(`revoke answered ${r.status}`);
  }

  /** Revoke this browser's refresh token, leaving its cookies. A failure is let go: the session's own record shuts it */
  async endRenewal(c: Context) {
    const refresh = getCookie(c, COOKIE.refresh);
    if (refresh) await this.revoke(refresh).catch(() => undefined);
  }

  /** POST /auth/logout: revoke the refresh token and clear cookies */
  async logout(c: Context) {
    await this.endRenewal(c);
    // Clear our cookies, then send the browser to Cognito to end its session too
    for (const name of [COOKIE.access, COOKIE.refresh]) deleteCookie(c, name, { path: "/1NEON/api", secure: true });
    const q = new URLSearchParams({ client_id: this.cfg.clientId, logout_uri: `${this.cfg.publicUrl}/1NEON/` });
    return `https://${this.cfg.authDomain}/logout?${q}`;
  }

  // Token endpoint call. Cognito refusing the token (a 4xx) reads as signed out. Cognito not answering, limiting, or failing
  // does not: the person is still signed in, so the request fails as a server fault and the page keeps what it holds
  private async token(params: Record<string, string>) {
    const r = await fetch(`https://${this.cfg.authDomain}/oauth2/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: this.cfg.clientId, ...params }),
      signal: AbortSignal.timeout(TOKEN_WAIT_MS),
    }).catch((e: unknown) => { throw new SignInUnavailable((e as Error)?.name || "Error"); });
    if (r.status === 429 || r.status >= 500) throw new SignInUnavailable(`HTTP ${r.status}`);
    if (!r.ok) return undefined;
    // The same time limit covers reading the answer, which can also stall or break off
    return (await r.json().catch((e: unknown) => { throw new SignInUnavailable((e as Error)?.name || "Error"); })) as { access_token?: string; id_token?: string; refresh_token?: string };
  }
}
