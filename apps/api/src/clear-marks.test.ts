// apps/api/src/clear-marks.test.ts - Going back to a version that saves without changing marks, then forward again.
// scripts/clear-marks.mjs starts the marks over, and no page, reminder, or charge goes on what was read before.


import { Item } from "@1neon/domain";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Kit } from "./lib/kit.ts";
import { forgetPause } from "./lib/pause.ts";
import { MemoryMailer } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { revKey, touched } from "./store/rev.ts";
import type { WriteOp } from "./store/types.ts";
import { seed } from "./seed.ts";
import { createApp } from "./app.ts";
import { MemoryDirectory, MemoryStorage } from "./services.ts";


const { clearMarks } = (await import(new URL("../../../scripts/clear-marks.mjs", import.meta.url).href)) as {
  clearMarks(store: { organizations(): Promise<string[]>; remove(pk: string, sk: string): Promise<unknown> }): Promise<{ cleared: number; failed: string[] }>;
};
const OP = "operator@example.invalid", ADMIN = "priya@harborlineoutfitters.example";


/** Marks kept as rows, the way DynamoTable keeps them. `old` is the version from before the marks: it changes none */
class RowMarks extends MemoryTable {
  old = false;
  override async write(ops: WriteOp[]) {
    await super.write(ops);
    if (!this.old) for (const tid of touched(ops)) await this.mark(tid);
  }
  override async rev(tid: string) {
    const { PK, SK } = revKey(tid);
    return String(((await this.get(PK, SK)) ?? (await this.mark(tid))).rev);
  }
  private async mark(tid: string) {
    const row = { ...revKey(tid), rev: crypto.randomUUID() };
    await super.write([{ put: row, guard: { always: true } }]);
    return row;
  }
}

beforeEach(() => {
  forgetPause();
  vi.useFakeTimers({ toFake: ["Date"] });
  // A Tuesday, in sending hours
  vi.setSystemTime(new Date("2027-01-12T16:00:10Z"));
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

const later = (minutes: number) => vi.setSystemTime(Date.now() + minutes * 60_000);

/** One client whose work holds nothing due, and the passes of a process that starts now */
async function start() {
  const table = new RowMarks(), repo = new Repo(table), s = await seed(repo, OP), tid = s.acme.id;
  for (const p of await repo.listProjects(tid)) for (const i of await repo.listItems(tid, p.id)) await repo.table.write([{ delete: { PK: `T#${tid}#P#${p.id}`, SK: `ITEM#${i.id}` }, guard: { always: true } }]);
  const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, mailer = new MemoryMailer();
  const k = { repo, cfg, d: { cfg, repo, mailer } } as unknown as Kit;
  vi.resetModules();
  const { sweepOverdueInvoices } = await import("./routes/reminders.ts"), { sweepWorkDue } = await import("./routes/workdue.ts");
  const passes = async () => ({ overdue: (await sweepOverdueInvoices(k)).sent, due: (await sweepWorkDue(k)).sent });
  const project = (await repo.listProjects(tid)).find((p) => !p.archived)!, person = (await repo.listMembers(tid)).find((m) => m.email === ADMIN)!;
  const common = { tenantId: tid, projectId: project.id, body: "", rank: "z", version: 1, createdAt: "2027-01-02T15:00:00.000Z", updatedAt: "2027-01-02T15:00:00.000Z", updatedBy: "x" };
  /** An invoice whose day has passed, and work due today */
  const saveDue = async () => {
    await repo.saveItem(Item.parse({ ...common, id: "iBill", kind: "invoice", title: "Invoice", status: "issued", fields: { type: "final", number: "INV-1", issuedAt: "2027-01-02T15:00:00.000Z", dueDate: "2027-01-11", lines: [{ text: "Work", unitCents: 20_000 }] } }), { create: true });
    await repo.saveItem(Item.parse({ ...common, id: "iTask", kind: "task", title: "Due today", status: "open", assigneeId: person.userId, dueDate: "2027-01-12", fields: {} }), { create: true });
  };
  const clear = () => clearMarks({
    organizations: async () => (await table.queryIndex("GSI2", "KIND#TENANT")).map((t) => String(t.id)),
    remove: (PK, SK) => table.write([{ delete: { PK, SK }, guard: { always: true } }]),
  });
  return { table, repo, cfg, tid, passes, saveDue, clear };
}


it("sends every reminder that fell due while the old version ran, once the marks are cleared", async () => {
  const { table, passes, saveDue, clear } = await start();
  // Past the first minutes, so this process keeps what it reads
  later(60);
  expect(await passes()).toEqual({ overdue: 0, due: 0 });
  table.old = true;
  await saveDue();
  table.old = false;
  later(60);
  // What the step is for: the copy still passes for the newest
  expect(await passes()).toEqual({ overdue: 0, due: 0 });
  expect(await clear()).toMatchObject({ failed: [] });
  later(60);
  expect(await passes()).toEqual({ overdue: 1, due: 1 });
});


it("sends them without the step too, when the old version was still finishing a save as this one started", async () => {
  const { table, passes, saveDue } = await start();
  expect(await passes()).toEqual({ overdue: 0, due: 0 });
  table.old = true;
  await saveDue();
  table.old = false;
  later(60);
  expect(await passes()).toEqual({ overdue: 1, due: 1 });
});


it("answers a page in full again once the marks are cleared", async () => {
  const { table, repo, cfg, tid, saveDue, clear } = await start();
  const app = createApp({ cfg, repo, mailer: new MemoryMailer(), directory: new MemoryDirectory(), storage: new MemoryStorage() });
  const ask = async (mark?: string) => app.request(`/1NEON/api/t/${tid}/projects`, { headers: { "x-dev-user": ADMIN, "x-1neon": mark ? `1;${mark}` : "1" } });
  const mark = (await ask()).headers.get("x-1neon-mark")!;
  table.old = true;
  await saveDue();
  table.old = false;
  expect((await ask(mark)).status).toBe(204);
  await clear();
  expect((await ask(mark)).status).toBe(200);
});


it("clears every organization's mark where the API keeps it, and names those it couldn't", async () => {
  const removed: string[] = [], tids = Array.from({ length: 23 }, (_, i) => `t${i}`);
  const r = await clearMarks({ organizations: async () => tids, remove: async (PK, SK) => { if (PK === "REV#t7") throw new Error("down"); removed.push(`${PK} ${SK}`); } });
  expect(r).toEqual({ cleared: 22, failed: ["t7"] });
  expect(removed).toEqual(tids.filter((t) => t !== "t7").map((t) => `${revKey(t).PK} ${revKey(t).SK}`));
});
