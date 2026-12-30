// apps/api/src/signin-reset-mail.test.ts - After neon1 resets a lost sign-in (scripts/reset-sign-in.mjs), the rows the
// script writes become the person's email and a dated line in their security history.


import { beforeEach, expect, it } from "vitest";
import { createApp } from "./app.ts";
import type { Config } from "./config.ts";
import { drainOutbox } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Row } from "./store/types.ts";
// The script's own writer, so a change to its rows fails here. It is plain JavaScript, with no types of its own
// @ts-expect-error
import { recordReset as scriptReset } from "../../../scripts/sign-ins/lib.mjs";


const OP = "pradeep@neon1.tech";
const cfg: Config = { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let table: MemoryTable;
let repo: Repo;
let mailer: MemoryMailer;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
});

type Store = { list: (PK: string, prefix: string) => Promise<Row[]>; put: (item: Row) => Promise<unknown> };
const recordReset = scriptReset as (store: Store, uid: string, opts: { now: Date }) => Promise<void>;

/** The script's view of the table: plain puts and prefix reads */
const store = (): Store => ({
  list: (PK: string, prefix: string) => table.query(PK, prefix),
  put: (item: Row) => table.write([{ put: item, guard: { always: true } }]),
});


it("emails the person and shows the dated record in their security history, for each reset", async () => {
  const later = new Date(), now = new Date(later.getTime() - 3_600_000);
  await recordReset(store(), s.raj.id, { now });
  expect(await drainOutbox({ repo, mailer, cfg })).toMatchObject({ sent: 1 });
  expect(mailer.sent).toHaveLength(1);
  const mail = mailer.sent[0]!;
  expect(mail.to).toBe(s.raj.email);
  expect(mail.subject).toContain("reset your sign-in");
  expect(mail.text).toContain("checking by phone that it was you");
  expect(mail.text).toContain("Reply to this email now");

  // A second reset the same day is told and recorded too
  await recordReset(store(), s.raj.id, { now: later });
  expect(await drainOutbox({ repo, mailer, cfg })).toMatchObject({ sent: 1 });
  expect(mailer.sent.map((m) => m.to)).toEqual([s.raj.email, s.raj.email]);

  const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage() });
  const r = await app.request("/1NEON/api/me/security", { headers: { "x-1neon": "1", "x-dev-user": s.raj.email } });
  const activity = ((await r.json()) as { activity: { action: string; at: string; summary: string }[] }).activity;
  const mine = activity.filter((e) => e.action === "signin.reset");
  expect(mine.map((e) => e.at).sort()).toEqual([now.toISOString(), later.toISOString()]);
  expect(mine[0]).toMatchObject({ summary: "neon1 reset your sign-in after checking it was you" });
});


it("keeps a row of a kind it doesn't know, tries it again, and never drops it as sent", async () => {
  await table.write([{ put: { PK: "OUTBOX", SK: "S#future", type: "outbox", state: "pending", payload: { kind: "from-a-later-release", userId: s.raj.id }, createdAt: new Date(0).toISOString(), nextAt: new Date(0).toISOString(), attempts: 0, version: 1 }, guard: { always: true } }]);
  expect(await drainOutbox({ repo, mailer, cfg })).toMatchObject({ processed: 1, sent: 0, retrying: 1 });
  const [row] = await table.query("OUTBOX");
  expect(row).toMatchObject({ SK: "S#future", attempts: 1 });
  expect(mailer.sent).toHaveLength(0);
});
