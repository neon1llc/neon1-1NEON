// apps/api/src/lib/pkce.ts - The random and hashed values a sign-in carries to Cognito and back


// PKCE and state values travel in URLs, so they use base64url
export const b64url = (buf: ArrayBuffer | Uint8Array) =>
  Buffer.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf)).toString("base64url");


// Unguessable state and verifier values from the platform CSPRNG
export function randomString(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}


// PKCE S256 challenge for a verifier
export async function sha256(s: string) {
  return b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}
