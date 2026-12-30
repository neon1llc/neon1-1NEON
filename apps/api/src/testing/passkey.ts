// apps/api/src/testing/passkey.ts - A passkey's answer as a browser would send it, for the tests. Unsigned.

/** `said` is what the browser wrote about the page: its address, and whether another site framed it */
export function made(id: string, origin = "https://example.invalid", said: object = {}) {
  const client = { type: "webauthn.get", challenge: "x", origin, crossOrigin: false, ...said };
  return { id, rawId: id, type: "public-key", response: { clientDataJSON: Buffer.from(JSON.stringify(client)).toString("base64url") } };
}
