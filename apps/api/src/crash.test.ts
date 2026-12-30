// apps/api/src/crash.test.ts - A page's crash report: anyone may send one, only its checked fields are logged, and a flood is capped.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const app = () => createApp({
  cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: false, originLock: false },
  repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(),
});
const CRASH = { kind: "page", name: "TypeError", frames: ["Project-a1.js:1:20"], place: "/o/:slug/projects/:key" };
const send = (to: ReturnType<typeof app>, body: string) => to.request("/1NEON/api/crash", { method: "POST", headers: { "x-1neon": "1", "user-agent": "Mozilla/5.0 Chrome/140.0 Safari/537.36", cookie: "session=private" }, body });

describe("crash reports", () => {
  let logged: string[];
  beforeEach(() => { logged = []; vi.spyOn(console, "error").mockImplementation((line: string) => { logged.push(line); }); });
  afterEach(() => vi.restoreAllMocks());

  it("logs the checked fields and nothing else that was sent", async () => {
    const res = await send(app(), JSON.stringify({ ...CRASH, message: "dana@acme.example", email: "dana@acme.example" }));
    expect(res.status).toBe(204);
    expect(logged.map((l) => JSON.parse(l) as unknown)).toEqual([{ level: "error", message: "page crashed", ...CRASH, browser: "Chrome 140" }]);
  });

  it("answers the same and logs nothing for anything that isn't a report", async () => {
    const api = app();
    for (const body of ["", "{", "null", JSON.stringify({ ...CRASH, place: "/o/acme-dental-7" }), JSON.stringify({ ...CRASH, note: "x".repeat(3000) })]) {
      expect((await send(api, body)).status).toBe(204);
    }
    expect(logged).toEqual([]);
  });

  it("stops logging a flood", async () => {
    const api = app();
    for (let i = 0; i < 30; i++) await send(api, JSON.stringify(CRASH));
    expect(logged).toHaveLength(20);
  });
});
