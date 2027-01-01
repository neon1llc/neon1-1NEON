// apps/api/src/calendar-invoices.test.ts - Coming up shows an invoice still owed on its due day to everyone who reads the
// project, and leaves out paid invoices and drafts.


import { beforeEach, expect, it } from "vitest";
import { balanceOf, calendarEvent, dollars, type CalEntry, icsFile, InvoiceFields, type CalendarMonth } from "@1neon/domain";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(),
  });
});

/** One month of the calendar, as the person with this email sees it */
async function month(email: string, m: string) {
  const r = await app.request(`/1NEON/api/t/${s.acme.id}/calendar?month=${m}`, { headers: { "x-1neon": "1", "x-dev-user": email } });
  expect(r.status).toBe(200);
  return (await r.json()) as CalendarMonth;
}


it("shows each invoice still owed on its due day, and no paid invoice or draft", async () => {
  const invoices = [];
  for (const p of await repo.listProjects(s.acme.id)) {
    const items = await repo.listItems(s.acme.id, p.id);
    for (const i of items.filter((x) => x.kind === "invoice")) invoices.push({ i, f: InvoiceFields.parse(i.fields), left: balanceOf(i, items), key: p.key });
  }
  const owed = invoices.filter((x) => x.i.status === "issued" && x.f.type !== "credit" && x.left > 0 && x.f.dueDate);
  const settled = invoices.filter((x) => !owed.includes(x));
  // The seed has both kinds, or this test proves nothing
  expect(owed.length).toBeGreaterThan(0);
  expect(settled.length).toBeGreaterThan(0);

  // Someone at the client who isn't asked to pay sees it too, as neon1 does
  for (const email of [s.raj.email, s.dana.email, OP]) {
    const seen = new Map<string, CalEntry>();
    for (const m of new Set(invoices.map((x) => (x.f.dueDate ?? "").slice(0, 7)).filter(Boolean))) {
      const cal = await month(email, m);
      for (const e of [...cal.entries, ...cal.overdue]) if (e.kind === "invoice" && e.itemId) seen.set(e.itemId, e);
    }
    for (const x of owed) {
      const e = seen.get(x.i.id);
      expect(e, `${email} sees ${x.f.number}`).toBeDefined();
      expect([e!.date, e!.projectKey]).toEqual([x.f.dueDate, x.key]);
      expect(e!.title).toContain(x.f.number!);
      // The file for a person's own calendar names the invoice and leaves what is owed in 1NEON
      const file = icsFile([calendarEvent(e!, "t_any", "https://neon1.tech/1NEON")], { now: new Date() });
      expect(file).toContain(`SUMMARY:Invoice ${x.f.number} is due`);
      expect(file).not.toMatch(/\$|\d\.\d\d\b/);
    }
    for (const x of settled) expect(seen.has(x.i.id), `${x.f.number ?? x.i.title} is left out`).toBe(false);
  }
});

it("leaves a disputed part out of what falls due", async () => {
  const items = (await Promise.all((await repo.listProjects(s.acme.id)).map((p) => repo.listItems(s.acme.id, p.id)))).flat();
  const inv = items.find((x) => x.kind === "invoice" && x.status === "issued" && balanceOf(x, items) > 1 && InvoiceFields.parse(x.fields).dueDate)!;
  const left = balanceOf(inv, items), due = InvoiceFields.parse(inv.fields).dueDate!;
  const title = async () => { const cal = await month(OP, due.slice(0, 7)); return [...cal.entries, ...cal.overdue].find((e) => e.itemId === inv.id)?.title; };
  const dispute = async (cents: number) => {
    const now = (await repo.getItem(s.acme.id, inv.projectId, inv.id))!;
    await repo.table.write([repo.itemOp({ ...now, fields: { ...now.fields, dispute: { by: s.dana.id, name: "Dana", at: new Date().toISOString(), cents, reason: "Not done" } }, version: now.version + 1 }, { version: now.version })]);
  };
  await dispute(1);
  expect(await title()).toContain(dollars(left - 1));
  await dispute(left);
  expect(await title()).toBeUndefined();
});
