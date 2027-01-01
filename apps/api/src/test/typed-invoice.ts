// apps/api/src/test/typed-invoice.ts - What the two files of typed invoice tests share: one approved project, and invoices typed by hand on it.


import { InvoiceFields, finalLines, invoiceTotal, lineCents, refundCredit, type Item } from "@1neon/domain";
import { expect } from "vitest";
import { createApp } from "../app.ts";
import { MemoryPayments } from "../payments.ts";
import { seed } from "../seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "../services.ts";
import { Repo } from "../store/repo.ts";
import type { WriteOp } from "../store/types.ts";
import { caller } from "./api.ts";
import { testTable } from "./table.ts";


export const OP = "pradeep@neon1.tech";
export let repo: Repo;
export let app: ReturnType<typeof createApp>;
export let s: Awaited<ReturnType<typeof seed>>;
export let path: string;
export let pid: string;
// 1NEON's own deposit draft, made when the option was approved
export let drafted: Item;

export const call = caller(() => app);
export const items = () => repo.listItems(s.acme.id, pid);
export const now = async (id: string) => (await items()).find((i) => i.id === id)!;
export const typed = async (type: string, unitCents: number, more: Record<string, unknown> = {}): Promise<Item> => {
  const r = await call(OP, "POST", `${path}/invoices`, { type, lines: [{ text: "By hand", unitCents }], ...more });
  expect(r.status).toBe(201);
  return r.json;
};
export const issue = async (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: (await now(d.id)).version });
export const voids = async (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/void`, { version: (await now(d.id)).version, reason: "Entered in error" });
export const out = async (d: Item) => { const r = await issue(d); expect(r.json.message ?? "").toBe(""); expect(r.status).toBe(200); return r.json as Item; };
export const refused = async (d: Item) => { const r = await issue(d); expect(r).toMatchObject({ status: 409, json: { error: "already_billed" } }); return String(r.json.message); };
export const decision = async () => (await items()).find((i) => i.kind === "decision")!;
export const sum = (lines: Parameters<typeof lineCents>[0][]) => lines.reduce((n, l) => n + lineCents(l), 0);
export const standing = async () => (await items()).filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid"));
export const billed = async () => (await standing()).reduce((n, i) => n + sum(InvoiceFields.parse(i.fields).lines), 0);
/** Price the approved work another way, as if it had been approved so */
export const price = async (terms: Record<string, unknown>) => {
  const d = await decision();
  await repo.table.write([repo.itemOp({ ...d, fields: { ...d.fields, terms: { ...(d.fields.terms as object), ...terms } }, version: d.version + 1 }, { version: d.version })]);
};
export const estimate = () => price({ pricing: "estimate", rateCents: 10_000, hoursLow: 10, hoursHigh: 80, depositPercent: 50 });
export const hours = async (n: number) => {
  await new Promise((r) => setTimeout(r, 5));
  const d = await decision();
  await repo.table.write([repo.itemOp({ ...d, id: "i_hours", kind: "time", title: "Build", status: "done", version: 1, createdAt: new Date().toISOString(), fields: { date: "2026-12-01", hours: n } }, { create: true })]);
};
export const change = async (fields: Record<string, unknown>) => {
  const made = await call(OP, "POST", `${path}/items`, { kind: "change", title: "Extra report", fields });
  const r = await call(s.raj.email, "POST", `${path}/items/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
  expect(r.status).toBe(200);
  return r.json as Item;
};
/** Runs `other` to its end just before the write that saves `d` with this status */
export function meanwhile(d: Item, status: string, other: () => Promise<unknown>) {
  const write = repo.table.write.bind(repo.table);
  let ran = false;
  repo.table.write = async (ops: WriteOp[]) => {
    if (!ran && ops.some((op) => "put" in op && op.put.id === d.id && op.put.status === status)) { ran = true; await other(); }
    return write(ops);
  };
  return () => ran;
}

// FLOW-1's option B: $4,500 fixed, with a $2,250 deposit drafted and not issued
export const PRICE = 450_000, DEPOSIT = 225_000;
export const older = async (type: string, number: string, lines: Record<string, unknown>[], more: Record<string, unknown> = {}) => {
  await new Promise((r) => setTimeout(r, 5));
  const r = await call(OP, "POST", `${path}/invoices`, { type, lines: lines.map((l) => (Number(l.unitCents) < 0 ? { ...l, off: "billed" } : l)), ...more });
  expect(r.status).toBe(201);
  const fields = { ...r.json.fields, lines: lines.map((l) => ({ qty: 1, ...l })), number, issuedAt: new Date().toISOString() };
  await repo.table.write([repo.itemOp({ ...r.json, status: "issued", fields, version: 2 }, { version: 1 })]);
  return now(r.json.id);
};
export const refund = async () => { const r = refundCredit(await decision(), await items()); return r ? sum(r.lines) : 0; };
export const left = async () => sum(finalLines(await decision(), await items()));
/** Before each test: a fresh store with what these tests stand on */
export async function setup() {
  repo = new Repo(await testTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: new MemoryPayments() });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  pid = p.id;
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const b = (await items()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  drafted = (await items()).find((i) => i.kind === "invoice")!;
  expect(invoiceTotal(InvoiceFields.parse(drafted.fields))).toBe(DEPOSIT);
}
