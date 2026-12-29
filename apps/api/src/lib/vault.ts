// apps/api/src/lib/vault.ts - Seals an authenticator app's secret before it is saved, so a copy of the table alone can't
// make anyone's codes. The key is a random one of its own, kept in Parameter Store and never written to the table.


/** A secret that can't be sealed or opened right now: the key can't be read, or isn't the one it was sealed with */
export class VaultError extends Error {
  override name = "VaultError";
}

const PREFIX = "v1.";
export const isSealed = (s: string) => s.startsWith(PREFIX);

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));


export class Vault {
  private key?: Promise<Awaited<ReturnType<typeof crypto.subtle.importKey>>>;

  /** `read` fetches the key. `sealing` off only opens, so a release that seals can follow one that can open */
  constructor(private read: () => Promise<string | undefined>, readonly sealing: boolean) {}

  // Kept once read. A failed read is forgotten, so the next try asks again
  private load() {
    this.key ??= (async () => {
      const text = await this.read();
      if (!text || text.length < 32) throw new Error("no key");
      const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`1neon-totp:${text}`));
      return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
    })().catch((e: unknown) => {
      this.key = undefined;
      console.error(JSON.stringify({ level: "error", message: "authenticator key unreadable", name: (e as Error).name || "Error" }));
      throw new VaultError();
    });
    return this.key;
  }

  /** Bound to the person: a sealed secret moved to someone else's record doesn't open there */
  async seal(uid: string, secret: string): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(uid) }, await this.load(), new TextEncoder().encode(secret));
    return `${PREFIX}${b64(iv)}.${b64(out)}`;
  }

  async open(uid: string, sealed: string): Promise<string> {
    const [, iv, data] = sealed.split(".");
    const key = await this.load();
    try {
      return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv!), additionalData: new TextEncoder().encode(uid) }, key, unb64(data!)));
    } catch {
      console.error(JSON.stringify({ level: "error", message: "authenticator secret didn't open" }));
      throw new VaultError();
    }
  }
}
