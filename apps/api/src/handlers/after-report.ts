// apps/api/src/handlers/after-report.ts - The function the API calls after "This wasn't me" (lib/clean-account.ts). It is
// apart from the API so that the API itself can never set a password or sign in as someone.

import { AdminInitiateAuthCommand, AdminSetUserMFAPreferenceCommand, AdminSetUserPasswordCommand, AdminUserGlobalSignOutCommand, CognitoIdentityProviderClient, DeleteWebAuthnCredentialCommand, ListWebAuthnCredentialsCommand } from "@aws-sdk/client-cognito-identity-provider";
import { Overtaken, cleanAccount, isCleanAccount, type AccountKeys } from "../lib/clean-account.ts";
import { withLimits } from "../lib/limits.ts";
import type { Passkey } from "../services.ts";

const idp = new CognitoIdentityProviderClient(withLimits());
const named = (e: unknown) => (e as { name?: string }).name;
const ended = (e: unknown): never => {
  throw named(e) === "NotAuthorizedException" && /revoked/i.test((e as Error).message) ? new Overtaken((e as Error).message) : e;
};

/** Cognito, for the pool and the app client Terraform names (USER_POOL_ID, CLIENT_ID) */
export const cognitoKeys = (client: Pick<CognitoIdentityProviderClient, "send">, UserPoolId: string, ClientId: string): AccountKeys => ({
  async setPassword(Username, Password) {
    try {
      await client.send(new AdminSetUserPasswordCommand({ UserPoolId, Username, Password, Permanent: true }));
      return true;
    } catch (e) {
      if (named(e) !== "UserNotFoundException") throw e;
      return false;
    }
  },
  async signOut(Username) {
    await client.send(new AdminUserGlobalSignOutCommand({ UserPoolId, Username }));
  },
  async noAuthenticator(Username) {
    await client.send(new AdminSetUserMFAPreferenceCommand({ UserPoolId, Username, SoftwareTokenMfaSettings: { Enabled: false, PreferredMfa: false } }));
  },
  async signIn(USERNAME, PASSWORD) {
    try {
      const r = await client.send(new AdminInitiateAuthCommand({ UserPoolId, ClientId, AuthFlow: "ADMIN_USER_PASSWORD_AUTH", AuthParameters: { USERNAME, PASSWORD } }));
      const token = r.AuthenticationResult?.AccessToken;
      // Its own authenticator step, say, switched on again by someone still signed in
      if (!token) throw new Error(`Cognito asked for ${r.ChallengeName ?? "more"}`);
      return { token, sub: String((JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as { sub?: unknown }).sub) };
    } catch (e) {
      const why = named(e) === "NotAuthorizedException" ? (e as Error).message : "";
      if (/disabled/i.test(why)) return "off";
      if (/attempts exceeded/i.test(why)) return "locked";
      if (/incorrect/i.test(why)) throw new Overtaken(why);
      throw e;
    }
  },
  async passkeys(AccessToken) {
    const found: Passkey[] = [];
    let NextToken: string | undefined;
    do {
      const r = await client.send(new ListWebAuthnCredentialsCommand({ AccessToken, MaxResults: 20, NextToken })).catch(ended);
      for (const c of r.Credentials ?? []) {
        // One that can't be named can't be deleted, so the report mustn't pass for finished
        if (!c.CredentialId) throw new Error("a passkey came without an id");
        found.push({ id: c.CredentialId, name: "", added: c.CreatedAt?.toISOString() });
      }
      NextToken = r.NextToken;
    } while (NextToken);
    return found;
  },
  async removePasskey(AccessToken, CredentialId) {
    await client.send(new DeleteWebAuthnCredentialCommand({ AccessToken, CredentialId })).catch((e) => {
      if (named(e) !== "ResourceNotFoundException") ended(e);
    });
  },
});

export async function handler(event: unknown) {
  if (!isCleanAccount(event)) throw new Error("not a request from the API");
  const { USER_POOL_ID, CLIENT_ID } = process.env;
  if (!USER_POOL_ID || !CLIENT_ID) throw new Error("USER_POOL_ID or CLIENT_ID isn't set");
  const result = await cleanAccount(cognitoKeys(idp, USER_POOL_ID, CLIENT_ID), event);
  if (result.later) console.error(JSON.stringify({ level: "error", message: "password sign-in is locked; passkeys wait for the owner's next sign-in" }));
  else console.log(JSON.stringify({ level: "info", message: "account cleaned after a report", removed: result.removed }));
  return result;
}
