// apps/api/src/vault.test.ts - Authenticator secrets sealed in the table, without ever costing anyone their authenticator.


import * as OTPAuth from "otpauth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { Vault, VaultError } from "./lib/vault.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const SEED = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
const KEY = "k".repeat(48);
const codeFor = (secret: string, at = Date.now()) => new OTPAuth.TOTP({ algorithm: "SHA1", digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(secret) }).generate({ timestamp: at });
const saved = { secret: SEED, confirmed: true, lastCounter: -1, fails: 0, version: 1 };

let table: MemoryTable;
let key: string | undefined;
let email: string;
let uid: string;


beforeEach(async () => {
  table = new MemoryTable();
  key = KEY;
  const s = await seed(new Repo(table), "pradeep@neon1.tech");
  ({ email, id: uid } = s.raj);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  return () => vi.restoreAllMocks();
});


function build(sealing = true) {
  const repo = new Repo(table, new Vault(async () => { if (!key) throw new Error("denied"); return key; }, sealing));
  const app = createApp({ cfg: { env: "local", publicUrl: "http://t", operatorEmails: ["pradeep@neon1.tech"], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const call = async (method: string, path: string, body?: unknown) => {
    const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email, "x-dev-session": "s1" }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, json: (await r.json()) as Record<string, any> };
  };
  return { repo, call };
}
const stored = async () => JSON.stringify([await table.get(`USER#${uid}`, "TOTP"), await table.get(`USER#${uid}`, "TOTP#PENDING")]);


describe("an authenticator secret", () => {
  it("is sealed from setup on, and its codes still work", async () => {
    const { repo, call } = build();
    await repo.saveSession("s1", uid, true);
    const start = await call("POST", "/me/totp/start", {});
    expect(start.status).toBe(200);
    expect(await stored()).not.toContain(start.json.secret);
    expect((await call("POST", "/me/totp/confirm", { code: codeFor(start.json.secret) })).status).toBe(200);
    expect(await stored()).not.toContain(start.json.secret);
    expect((await repo.getTotp(uid))!.secret).toMatch(/^v1\./);
    expect((await call("POST", "/me/confirm", { code: codeFor(start.json.secret, Date.now() + 30_000) })).status).toBe(200);
  });

  it("saved in the clear before still works, and is sealed when 1NEON is next opened", async () => {
    const { repo, call } = build();
    await repo.table.write([{ put: { PK: `USER#${uid}`, SK: "TOTP", ...saved }, guard: { always: true } }]);
    await repo.saveSession("s1", uid, false);
    expect((await call("GET", "/me")).status).toBe(200);
    expect(await stored()).not.toContain(SEED);
    expect((await call("POST", "/me/confirm", { code: codeFor(SEED) })).status).toBe(200);
  });

  it("opens, and new ones stay in the clear, while sealing is off", async () => {
    await build().repo.saveTotp(uid, saved, { create: true });
    const { repo, call } = build(false);
    await repo.saveSession("s1", uid, false);
    expect((await call("POST", "/me/confirm", { code: codeFor(SEED) })).status).toBe(200);
    await repo.deleteTotp(uid);
    await repo.saveTotp(uid, saved, { create: true });
    expect(await stored()).toContain(SEED);
  });

  it("that can't be opened is said to be out of reach, counts against nobody, and works again after", async () => {
    await build().repo.saveTotp(uid, saved, { create: true });
    key = undefined;
    const { repo, call } = build();
    await repo.saveSession("s1", uid, false);
    const r = await call("POST", "/me/confirm", { code: codeFor(SEED) });
    expect([r.status, r.json.error]).toEqual([503, "authenticator_unavailable"]);
    expect((await repo.getTotp(uid))!.fails).toBe(0);
    // Still listed as set up
    expect((await call("GET", "/me")).json.factors.totp).toBe(true);
    key = KEY;
    expect((await call("POST", "/me/confirm", { code: codeFor(SEED) })).status).toBe(200);
  });

  it("isn't saved in the clear when it's new and the key can't be read; one already so stays usable", async () => {
    key = undefined;
    const { repo, call } = build();
    await repo.saveSession("s1", uid, true);
    expect((await call("POST", "/me/totp/start", {})).status).toBe(503);
    expect(await repo.getPendingTotp(uid)).toBeUndefined();
    await repo.table.write([{ put: { PK: `USER#${uid}`, SK: "TOTP", ...saved }, guard: { always: true } }]);
    expect((await call("POST", "/me/confirm", { code: codeFor(SEED) })).status).toBe(200);
  });

  it("opens for nobody else, and with no other key", async () => {
    const { repo } = build();
    await repo.saveTotp(uid, saved, { create: true });
    const t = (await repo.getTotp(uid))!;
    expect(await repo.totpSecret(uid, t)).toBe(SEED);
    await expect(repo.totpSecret("u_other", t)).rejects.toBeInstanceOf(VaultError);
    key = "x".repeat(48);
    await expect(build().repo.totpSecret(uid, t)).rejects.toBeInstanceOf(VaultError);
    await expect(new Repo(table).totpSecret(uid, t)).rejects.toBeInstanceOf(VaultError);
  });
});
