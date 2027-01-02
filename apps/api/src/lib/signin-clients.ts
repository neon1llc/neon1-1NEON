// apps/api/src/lib/signin-clients.ts - 1NEON's two sign-in clients at Cognito while it moves from one to the other. The first is
// a public client. The second has a secret, which this API holds.


import type { Config } from "../config.ts";
import { SignInUnavailable } from "./signin-unavailable.ts";


/** One app client: its ID, and its secret when it has one */
export interface SignInClient { id: string; secret?: string }
export type SignInClientConfig = Required<Pick<Config, "clientId">> & Pick<Config, "signinClientId" | "signinSecret" | "signinNew">;

// A renewal token doesn't say which client made it, and only that client can renew or revoke it. So one from the second client
// is kept with this in front. Cognito's own never start with it
const SECOND = "2.";


/** Which client a sign-in, a renewal, or a token belongs to */
export class SignInClients {
  private first: SignInClient;
  private second?: SignInClient;

  constructor(private cfg: SignInClientConfig) {
    this.first = { id: cfg.clientId };
    if (cfg.signinClientId) this.second = { id: cfg.signinClientId, secret: cfg.signinSecret };
    if (cfg.signinNew && !this.second?.secret) throw new Error("SIGNIN_CLIENT=new needs the second client's ID and secret");
  }

  /** The IDs whose tokens count */
  get ids() {
    return [this.first.id, ...(this.second ? [this.second.id] : [])];
  }

  /** The client new sign-ins use */
  get begins(): SignInClient {
    return this.cfg.signinNew && this.second ? this.second : this.first;
  }

  /** A renewal token as it is kept, by the client named in the access token that came with it */
  keep(token: string, clientId: unknown) {
    return this.second && clientId === this.second.id ? `${SECOND}${token}` : token;
  }

  /** A kept renewal token and the client that made it. Undefined when 1NEON no longer knows that client */
  open(kept: string): { token: string; client: SignInClient } | undefined {
    if (!kept.startsWith(SECOND)) return { token: kept, client: this.first };
    if (!this.second) return undefined;
    // The person is still signed in: this copy of the API just couldn't read the secret
    if (!this.second.secret) throw new SignInUnavailable("sign-in client's secret unread");
    return { token: kept.slice(SECOND.length), client: this.second };
  }
}


const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

/** What Cognito asks of a client with a secret beside the address: proof that the caller holds the secret. Web Crypto, since the
 * offline copy of 1NEON runs this file in a browser */
export async function secretHash(client: SignInClient, username: string): Promise<{ SECRET_HASH?: string }> {
  if (!client.secret) return {};
  const utf8 = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", utf8.encode(client.secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return { SECRET_HASH: base64(new Uint8Array(await crypto.subtle.sign("HMAC", key, utf8.encode(username + client.id)))) };
}

/** The same proof at Cognito's token and revoke addresses */
export const secretHeader = (client: SignInClient): { authorization?: string } =>
  client.secret ? { authorization: `Basic ${btoa(`${client.id}:${client.secret}`)}` } : {};
