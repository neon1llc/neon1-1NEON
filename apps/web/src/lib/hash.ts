// apps/web/src/lib/hash.ts - Reading the #something at the end of an address, which anyone can type or cut short.


/** The hash without its #, decoded; a malformed one is returned as plain text */
export function decodeHash(hash: string): string {
  const text = hash.replace(/^#/, "");
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
