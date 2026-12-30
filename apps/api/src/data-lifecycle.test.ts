// apps/api/src/data-lifecycle.test.ts - Every repository record family is reviewed for deletion,
// and a free-account purge must clear tenant-owned file sweep state.

import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DocumentRecord } from "@1neon/domain";
import { Credits, MemoryCreditStore } from "@neon1llc/credits";
import { createApp } from "./app.ts";
import { sweepCreditRecords } from "./lib/credits.ts";
import { seed } from "./seed.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge } from "./routes/prospects.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";
import { sweepFiles, watchOp } from "./files.ts";
import { readToken, replyAddress } from "./lib/reply.ts";


// Key families whose export, deletion, purge, and retention behavior has been reviewed.
// A new family fails here until someone decides what the free-account purge does with it.
const REVIEWED = [
  "billDetails", "tenant", "slug", "clientCounter", "proposalCounter", "user", "email", "subject", "session", "sessionSeen", "totp",
  "totpPending", "assurance", "smsChallenge", "smsOwner", "phoneHold", "smsInbound", "sessionRef", "device", "deviceSession", "signedIn", "passkey", "passkeysListed", "cognito", "alert", "hold", "subjectRef", "replyToken", "reported", "disowned", "replyPointer", "smsSent", "security", "member", "bell",
  "project", "projectCounter", "membershipRev", "idempotency", "item", "invoiceNumber", "handoverRev", "doc", "page", "edit", "comment", "audit",
  // Access events, their repeat markers, and refusals are removed with the tenant
  "access", "accessSeen", "refusals",
  "calEvent", "chat", "chatMessage", "chatSeen", "chatBlock", "chatLast",
  // Labels, relations, deliverables, and parts live in their project's partition, and views in the organization's: all leave with a purge
  "label", "relation", "deliverable", "part", "view",
];

// Purge uses synthetic data and in-memory services only.
const OP = "pradeep@neon1.tech";
let repo: Repo;
let table: MemoryTable;
let directory: MemoryDirectory;
let storage: MemoryStorage;
let seeded: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  directory = new MemoryDirectory();
  storage = new MemoryStorage();
  seeded = await seed(repo, OP);
});


describe("stored record lifecycle", () => {
  it("has a reviewed lifecycle for every Repo key family", () => {
    expect([...REVIEWED].sort()).toEqual(Object.keys(keys).sort());
  });

  it("removes a free account's reply-by-email tokens, Trin index, and refusals", async () => {
    const tid = seeded.calder.id;
    const at = new Date();
    const address = await replyAddress(repo, { domain: "reply.example", secret: "test-secret" }, tid, "p_1", "u_1");
    const token = address.split(".")[1]!;
    await table.write([{ put: { PK: `T#${tid}#TRIN`, SK: "V#abc", v: "x" }, guard: { always: true } }, { put: { PK: keys.refusals(tid), SK: "2026-12-29#rf_1", type: "refusal" }, guard: { always: true } }]);
    const kit = { repo, d: { storage, directory }, cfg: { operatorEmails: [OP] } } as never;
    await startPurge(kit, tid, { at });
    expect(await finishPurge(kit, tid, new Date(at.getTime() + PURGE_DRAIN_MS + 1))).toEqual({ deleted: true });
    expect(await readToken(repo, token)).toBeUndefined();
    expect(await table.query(`T#${tid}#TRIN`)).toEqual([]);
    expect(await table.query(keys.refusals(tid))).toEqual([]);
  });

  it("removes a free account's pending document sweep row with its record and bytes", async () => {
    const tid = seeded.calder.id;
    const at = new Date();
    const doc = DocumentRecord.parse({
      tenantId: tid,
      id: "d_pending",
      name: "pending.pdf",
      contentType: "application/pdf",
      size: 4,
      key: "t/" + tid + "/_/d_pending/pending.pdf",
      scan: "pending",
      state: "receiving",
      uploaded: false,
      version: 1,
      createdAt: at.toISOString(),
      updatedAt: at.toISOString(),
      updatedBy: "u_pending",
    });
    await table.write([repo.docOp(doc, { create: true }), watchOp(doc)]);
    const kit = { repo, d: { storage, directory }, cfg: { operatorEmails: [OP] } } as never;
    await startPurge(kit, tid, { at });
    const result = await finishPurge(kit, tid, new Date(at.getTime() + PURGE_DRAIN_MS + 1));
    expect(result).toEqual({ deleted: true });
    expect(await table.query("DOCWATCH", tid + "#")).toEqual([]);
  });
});


// The times the privacy page gives (neon1-corpus, policies/privacy-1neon.md, "How long 1NEON data is kept")
describe("how long records stay", () => {
  it("keeps a deleted file's name only in audit entries, which end within three years", async () => {
    const app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory, mailer: new MemoryMailer(), texter: new MemoryTexter(), storage });
    const call = (method: string, path: string, body?: unknown) => app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": OP }, body: body === undefined ? undefined : JSON.stringify(body) });
    const made = await call("POST", `/t/${seeded.acme.id}/docs`, { name: "zebra-ledger.pdf", contentType: "application/pdf", size: 4 });
    const { doc } = await made.json() as { doc: DocumentRecord };
    storage.files.set(doc.key, { type: "application/pdf", bytes: new Uint8Array(4) });
    await call("POST", `/t/${seeded.acme.id}/docs/${doc.id}/done`);
    expect((await call("DELETE", `/t/${seeded.acme.id}/docs/${doc.id}`)).status).toBe(200);
    // The watch on its upload link names it too, and ends once no link works
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11 * 60_000 });
    try { await sweepFiles({ repo, storage }); } finally { vi.useRealTimers(); }

    const naming = table.snapshot().filter((r) => JSON.stringify(r).includes("zebra-ledger"));
    expect(naming.map((r) => r.action).sort()).toEqual(["doc.deleted", "doc.uploaded"]);
    const latest = Date.now() / 1000 + 3 * 365 * 86_400 + 1;
    for (const r of naming) expect(r.ttl).toBeLessThanOrEqual(latest);
  });

  it("clears a deleted file's copies, and the name in its storage key, 90 days on, and never expires a file in use", () => {
    const tf = readFileSync(new URL("../../../infra/modules/storage/main.tf", import.meta.url), "utf8");
    const rule = tf.match(/id     = "tidy"[\s\S]*?\n  \}/)![0];
    expect(rule).toContain("noncurrent_version_expiration { noncurrent_days = 90 }");
    expect(rule).toContain("expiration { expired_object_delete_marker = true }");
    // Across the whole bucket, only bug-report screenshots expire by age
    const rules = tf.match(/^  rule \{\n    id[\s\S]*?^  \}/gm)!;
    const byAge = rules.filter((r) => /^\s*expiration \{(?! expired_object_delete_marker = true \})/m.test(r));
    expect(byAge.map((r) => r.match(/filter \{.*\}/)![0])).toEqual(['filter { prefix = "t/_bugs/" }']);
  });

  it("ends AI credit records after seven years, and keeps credit a person bought", async () => {
    const store = new MemoryCreditStore();
    let now = new Date("2026-12-22T12:00:00Z");
    const ledger = new Credits(store, undefined, () => now);
    await ledger.purchase("a", "cs_1", 5_000_000, 500_000, "card");
    now = new Date("2033-12-31T12:00:00Z");
    expect(await sweepCreditRecords({ ledger, topUpUrl: "" })).toEqual({ ended: 0 });
    now = new Date("2034-01-01T12:00:00Z");
    expect(await sweepCreditRecords({ ledger, topUpUrl: "" })).toEqual({ ended: 1 });
    expect(store.entries.has("buy:cs_1")).toBe(false);
    expect((await ledger.balance("a")).paid).toBe(4_500_000);
    // The scheduled run does it
    expect(readFileSync(new URL("./handlers/api.ts", import.meta.url), "utf8")).toContain("sweepCreditRecords(deps.credits,");
    // Without a ledger there is nothing to end
    expect(await sweepCreditRecords(undefined)).toBeUndefined();
  });
});
