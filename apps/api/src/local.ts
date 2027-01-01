// apps/api/src/local.ts - Local, test, and browser-demo stand-ins for the outside services: files,
// sign-in accounts, and mail, all kept in memory. No AWS here, so the demo bundle stays small.


import type { Directory, Inspection, Mailer, Notifier, NotifyRequest, Pusher, ScanVerdict, Storage, Texter } from "./services.ts";
import type { SenderKind } from "./mail.ts";


/** Local and test stand-ins */
/** Files in memory; the dev API serves the links, and anything stored counts as scanned clean */
export class MemoryStorage implements Storage {
  readonly files = new Map<string, { type: string; bytes: Uint8Array }>();
  async putUrl(key: string) {
    return `/1NEON/api/dev-files/${encodeURIComponent(key)}`;
  }
  async getUrl(key: string) {
    return `/1NEON/api/dev-files/${encodeURIComponent(key)}`;
  }
  // Tests set a verdict per key (or a whole outcome) to walk files through each state
  verdicts = new Map<string, ScanVerdict>();
  inspections = new Map<string, Inspection>();
  async inspect(key: string): Promise<Inspection> {
    const set = this.inspections.get(key);
    if (set) return set;
    const f = this.files.get(key);
    return f ? { kind: "present", size: f.bytes.length } : { kind: "absent" };
  }
  async scan(key: string): Promise<ScanVerdict> {
    return this.verdicts.get(key) ?? (this.files.has(key) ? "clean" : "absent");
  }
  async remove(key: string) {
    this.files.delete(key);
  }
  async removeMany(keys: string[]) {
    const failed: string[] = [];
    for (const key of keys) await this.remove(key).catch(() => failed.push(key));
    return failed;
  }
  async put(key: string, bytes: Uint8Array, type: string) {
    this.files.set(key, { type, bytes });
  }
  async get(key: string) {
    const f = this.files.get(key);
    if (!f) throw new Error("NoSuchKey");
    return f.bytes;
  }
}



// The user directory in memory, for local runs and tests
export class MemoryDirectory implements Directory {
  // Emails that would have accounts, for assertions in tests
  readonly users = new Set<string>();
  // Record the invitee instead of calling Cognito
  async ensureUser(email: string) {
    const made = !this.users.has(email);
    this.users.add(email);
    return made;
  }
  // Accounts bright also uses, for tests to arrange
  readonly bright = new Set<string>();
  // Cognito subjects to emails, for tests to arrange
  readonly subjects = new Map<string, string>();
  async bySubject(sub: string) {
    const email = this.subjects.get(sub);
    return email !== undefined && this.users.has(email) ? { username: email, email, groups: this.bright.has(email) ? ["bright"] : [] } : undefined;
  }
  async subjectOf(email: string) {
    return this.users.has(email) ? [...this.subjects].find(([, e]) => e === email)?.[0] : undefined;
  }
  async leaveGroup(username: string) {
    this.bright.delete(username);
  }
  // Forget the account, as Cognito would delete it
  async removeUser(email: string) {
    if (this.bright.has(email)) return "kept" as const;
    this.users.delete(email);
    return "deleted" as const;
  }
  // Passkeys "added" here, and whether the factor lookup should fail, for tests to arrange
  passkeys = 0;
  failLookup = false;
  // Locally nobody has Cognito factors until a passkey is added; tests can make the lookup fail
  async factors() {
    if (this.failLookup) throw new Error("factor lookup unavailable");
    return { totp: false, passkeys: this.passkeys };
  }
  // Passkeys can't be made without a browser; local runs return fixed options and accept anything
  async startPasskey() {
    return { challenge: "bG9jYWw", rp: { id: "localhost", name: "1NEON" }, user: { id: "bG9jYWw", name: "local", displayName: "local" }, pubKeyCredParams: [{ type: "public-key", alg: -7 }] };
  }
  async finishPasskey() {
    this.passkeys++;
  }
  // Emails signed out everywhere, for assertions
  readonly signedOut: string[] = [];
  async listPasskeys() {
    return Array.from({ length: this.passkeys }, (_, i) => ({ id: `pk-${i}`, name: "Passkey" }));
  }
  async removePasskey() {
    this.passkeys = Math.max(0, this.passkeys - 1);
  }
  async signOut(email: string) {
    this.signedOut.push(email);
  }
}


// Keeps sent mail in memory so tests can read invites
export class MemoryMailer implements Mailer {
  // Every message sent, oldest first
  readonly sent: { to: string; subject: string; text: string; html: string; replyTo?: string; as?: SenderKind; attachments?: { name: string; type: string; size: number }[] }[] = [];
  // Record the message instead of sending it
  async send(to: string, subject: string, text: string, html: string, replyTo?: string, _signal?: AbortSignal, attachments?: { name: string; type: string; bytes: Uint8Array }[], as?: SenderKind) {
    this.sent.push({ to, subject, text, html, replyTo, as: as ?? "portal", ...(attachments?.length ? { attachments: attachments.map((a) => ({ name: a.name, type: a.type, size: a.bytes.length })) } : {}) });
  }
}




// Keeps texts in memory so tests (and the demo) can read them
export class MemoryTexter implements Texter {
  readonly sent: { to: string; body: string }[] = [];
  async send(to: string, body: string) {
    this.sent.push({ to, body });
  }
}


/** neon1-notify stand-in: records each request and answers as if every routed channel sent */
export class MemoryNotifier implements Notifier {
  readonly sent: NotifyRequest[] = [];
  async notify(n: NotifyRequest) {
    this.sent.push(n);
    const routed = n.severity === "info" ? ["email"] : ["email", "push"];
    const out = (c: string) => (routed.includes(c) ? "sent" : "skipped:not_routed");
    return { delivered: { email: out("email"), push: out("push"), sms: "skipped:not_routed" }, deduped: false };
  }
}


/** Push alerts kept in memory for tests */
export class MemoryPusher implements Pusher {
  readonly sent: { title: string; message: string; url?: string; quiet?: boolean }[] = [];
  async send(title: string, message: string, opts: { url?: string; quiet?: boolean } = {}) {
    this.sent.push({ title, message, url: opts.url, quiet: opts.quiet });
  }
}
