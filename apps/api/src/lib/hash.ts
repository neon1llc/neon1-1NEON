// apps/api/src/lib/hash.ts - Hashes for keys and counters, so no address or token is stored as itself. Web Crypto, not
// node:crypto, so the browser demo can run the same API.


import { sha256Hex } from "@1neon/domain";


/** Bytes as lowercase hex */
export const hex = (bytes: Uint8Array) => [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");

/** A short one-way hash of a value, so counters and records never hold it */
export const shortHash = async (value: string) => (await sha256Hex(value)).slice(0, 24);
