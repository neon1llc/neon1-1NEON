// apps/api/src/lib/hash.ts - Hashes for keys and counters, so no address or token is stored as itself. Web Crypto, not
// node:crypto, so the browser demo can run the same API.


import { sha256Hex } from "@1neon/domain";


/** Bytes as lowercase hex */
export const hex = (bytes: Uint8Array) => [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");

/** A short one-way hash of a value, so counters and records never hold it */
export const shortHash = async (value: string) => (await sha256Hex(value)).slice(0, 24);


/** The same under a key, when there is one. Addresses are few enough to hash them all and look one up, so counters
 * that name one use this. `length` is in hex characters */
export async function keyedHash(value: string, key: string | undefined, length = 24): Promise<string> {
  if (!key) return (await sha256Hex(value)).slice(0, length);
  const bytes = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", bytes.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", k, bytes.encode(`1neon-counter|${value}`)))).slice(0, length);
}
