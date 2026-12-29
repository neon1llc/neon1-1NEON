// apps/api/src/billdetails.test.ts - A client's PO number, payables email and tax ID: who may read them,
// what an issued invoice carries, and that the tax ID never reaches a record other members read


import { beforeEach, describe, expect, it } from "vitest";
import { InvoiceFields } from "@1neon/domain";
import { createApp } from "./app.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { drainOutbox } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const TAX = "12-3456789";
let repo: Repo, mailer: MemoryMailer, app: ReturnType<typeof createApp>, s: Awaited<ReturnType<typeof seed>>;
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage() });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, text, json: text.startsWith("{") && r.headers.get("content-type")?.includes("json") ? JSON.parse(text) : undefined };
}

// Approve FLOW-1's option B and issue its deposit
async function issue() {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const path = `/t/${p.tenantId}/projects/${p.id}`;
  const b = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const draft = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "invoice")!;
  const r = await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version });
  expect(r.status).toBe(200);
  return r.json;
}

const save = (payablesEmail: string) => call(s.raj.email, "PUT", `/t/${s.acme.id}/billing/details`, { poNumber: "PO-7781", payablesEmail, taxId: TAX });

describe("billing details", () => {
  it("are read and changed by the organization's admins and neon1 only", async () => {
    const url = `/t/${s.acme.id}/billing/details`;
    expect((await save("ap@harborline.example")).status).toBe(200);
    expect((await call(OP, "GET", url)).json.taxId).toBe(TAX);
    expect((await call(s.dana.email, "GET", url)).status).toBe(403);
    expect((await call(s.dana.email, "PUT", url, { taxId: "0" })).status).toBe(403);
    expect((await save("not an address")).status).toBe(400);
  });

  it("put the PO number and payables email on an issued invoice, and the tax ID nowhere members read", async () => {
    await save("ap@harborline.example");
    const inv = await issue();
    expect(inv.fields.billTo).toMatchObject({ po: "PO-7781", email: "ap@harborline.example" });
    const t = `/t/${s.acme.id}`;
    for (const path of [`${t}`, `${t}/activity`, `${t}/export`, `${t}/members`]) expect((await call(s.dana.email, "GET", path)).text).not.toContain(TAX);
  });

  it("mail the payables team only at a test alias outside production", async () => {
    await save("ap@harborline.example");
    await issue();
    await drainOutbox({ cfg, repo, mailer, texter: new MemoryTexter() } as never);
    expect(mailer.sent.map((m) => m.to)).not.toContain("ap@harborline.example");
  });

  it("send the bill to a test alias with its PO number", async () => {
    await save("neon1llc.test+ap@gmail.com");
    await issue();
    await drainOutbox({ cfg, repo, mailer, texter: new MemoryTexter() } as never);
    const got = mailer.sent.filter((m) => m.to === "neon1llc.test+ap@gmail.com");
    expect(got).toHaveLength(1);
    expect(got[0]!.text).toContain("PO-7781");
    expect(got[0]!.text).not.toContain("is charged");
    expect(got[0]!.text).not.toContain(TAX);
  });

  it("tell the payables team when the saved card is charged, so it doesn't also pay", async () => {
    const f = InvoiceFields.parse({ type: "deposit", number: "INV-0039-01", lines: [{ text: "Deposit", qty: 1, unitCents: 50_000 }], dueDate: "2027-01-08", autopay: { on: "2027-01-08", method: "Visa •••• 4242", pm: "pm_1", status: "scheduled" } });
    const o = { org: "Harborline", voided: false, url: "https://example.invalid" };
    expect(payablesMail(f, o).text).toContain("Visa •••• 4242 is charged January 8, 2027, so there's nothing to send");
    expect(payablesMail(f, { ...o, voided: true }).text).not.toContain("is charged");
    expect(payablesMail({ ...f, autopay: undefined }, o).text).not.toContain("is charged");
  });

  it("name the retry and how to stop it when a failed charge is tried again, so nobody pays twice", () => {
    const autopay = { on: "2027-01-12", method: "Visa •••• 4242", pm: "pm_1", status: "scheduled" as const, tries: 1 };
    const f = InvoiceFields.parse({ type: "deposit", number: "INV-0039-01", lines: [{ text: "Deposit", qty: 1, unitCents: 50_000 }], dueDate: "2027-01-08", autopay });
    const o = { org: "Harborline", voided: false, failed: true, url: "https://example.invalid" };
    const text = payablesMail(f, o).text;
    expect(text).toContain("tried again on January 12, 2027");
    expect(text).toContain("Pay another way");
    expect(text).not.toContain("still to be paid");
    expect(payablesMail({ ...f, autopay: { ...autopay, status: "started" } }, o).text).toContain("under way");
    expect(payablesMail({ ...f, autopay: { ...autopay, status: "failed" } }, o).text).toContain("still to be paid");
  });

  it("tell the payables team when a charge fails, so it pays", () => {
    const f = InvoiceFields.parse({ type: "deposit", number: "INV-0039-01", lines: [{ text: "Deposit", qty: 1, unitCents: 50_000 }], dueDate: "2027-01-08", autopay: { on: "2027-01-08", method: "Visa •••• 4242", pm: "pm_1", status: "failed" } });
    const mail = payablesMail(f, { org: "Harborline", voided: false, failed: true, url: "https://example.invalid" });
    expect(mail.subject).toContain("INV-0039-01");
    expect(mail.text).toContain("still to be paid");
    expect(mail.text).not.toContain("is charged");
  });
});


describe("a change to billing details", () => {
  it("changes only what was sent, so an older page doesn't undo a colleague's", async () => {
    const url = `/t/${s.acme.id}/billing/details`;
    expect((await save("ap@harborline.example")).status).toBe(200);
    const r = await call(s.raj.email, "PUT", url, { poNumber: "PO-9" });
    expect(r.json).toMatchObject({ poNumber: "PO-9", payablesEmail: "ap@harborline.example", taxId: TAX });
    // Emptied on purpose is still a change
    expect((await call(s.raj.email, "PUT", url, { taxId: "" })).json).toMatchObject({ poNumber: "PO-9", taxId: "" });
  });
});
