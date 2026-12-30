// apps/api/src/money-clock.test.ts - Saved payments across pauses, retries, and delayed payment events.


import { InvoiceFields, type Item } from "@1neon/domain";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { sweepAutopay } from "./charges.ts";
import type { Deps } from "./lib/kit.ts";
import { activePause, forgetPause, PAUSE_ROW } from "./lib/pause.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { sweepOverdueInvoices } from "./routes/reminders.ts";
import { seed } from "./seed.ts";
import { sweepMissedPayments } from "./settle.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "operator@example.invalid";
const step = (day: string, time = "15:00") => vi.setSystemTime(new Date(`${day}T${time}:00Z`));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  step("2027-01-04");
  forgetPause();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  forgetPause();
});


// Monday's invoice is due Thursday. Use the same setup, confirmation, and issue routes as the portal.
async function openInvoice(kind: "card" | "ach" = "card") {
  const repo = new Repo(new MemoryTable());
  const { acme, raj } = await seed(repo, OP);
  const pay = new MemoryPayments();
  const d: Deps = {
    cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(),
    storage: new MemoryStorage(), payments: pay, records: new MemoryRecords(),
  };
  const k = { repo, d, cfg: d.cfg };
  const app = createApp(d);
  const call = async (path: string, data?: unknown, as = OP, method = data ? "POST" : "GET") => {
    const response = await app.request(`/1NEON/api${path}`, {
      method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as },
      body: data ? JSON.stringify(data) : undefined,
    });
    expect(response.ok, path).toBe(true);
    return JSON.parse(await response.text());
  };
  const org = `/t/${acme.id}`;
  const method = `${org}/billing/method`;
  const { authorization } = await call(method, undefined, raj.email);
  await call(`${method}/setup`, { hash: authorization.hash, consent: true }, raj.email);
  const setup = pay.setups[0]!;
  pay.complete(setup.id, kind);
  await call(`${method}/confirm`, { saved: setup.id }, raj.email);
  const project = await call(`${org}/projects`, { name: "Clock", template: "blank" });
  const invoices = `${org}/projects/${project.id}/invoices`;
  const draft = await call(invoices, { type: "final", lines: [{ text: "Migration", unitCents: 12500 }] });
  const path = `${invoices}/${draft.id}`;
  const issued: Item = await call(`${path}/issue`, { version: draft.version });
  expect(issued.fields.autopay).toMatchObject({ on: "2027-01-07", status: "scheduled" });
  const tenant = async () => (await repo.getTenant(acme.id))!;
  const invoice = async () => (await repo.getItem(acme.id, project.id, issued.id))!;
  const fields = async () => InvoiceFields.parse((await invoice()).fields);
  const sweep = async () => sweepAutopay(k, new Date(), { only: await tenant() });
  const hook = async (type: string, object: Record<string, unknown>) => {
    const signed = await pay.sign({ id: `evt_${type}_${object.id}`, type, data: { object } });
    const response = await app.request("/1NEON/api/billing/stripe", {
      method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body,
    });
    expect(response.status).toBe(200);
  };
  return { repo, k, pay, hook, call, tenant, invoice, fields, sweep, path, method, admin: raj.email, authorization };
}


it("a worker with a warm cache sees another worker's pause before charging", async () => {
  const { k, repo, sweep, pay, fields } = await openInvoice();
  step("2027-01-07");
  expect(await activePause(k)).toBeUndefined();
  // A separate instance writes the same row without clearing this worker's cache
  await repo.table.write([{ put: { ...PAUSE_ROW, pause: { at: new Date().toISOString(), by: "u_ops" }, spans: [] }, guard: { create: true } }]);
  vi.setSystemTime(Date.now() + 1000);
  await sweep();
  expect(pay.charges).toHaveLength(0);
  expect((await fields()).autopay?.status).toBe("scheduled");
});


it.each(["pause", "off"])("a concurrent %s while checking payment pages stops a new debit", async (stop) => {
  const { call, tenant, sweep, pay, fields } = await openInvoice();
  step("2027-01-07");
  const org = `/orgs/${(await tenant()).id}`;
  // The charge worker has claimed the invoice but hasn't asked for money
  const pages = vi.spyOn(pay, "pages").mockImplementationOnce(async () => {
    if (stop === "pause") await call("/platform/pause", { on: true }, OP, "PUT");
    else await call(`${org}/off`, {});
    return [];
  });
  await sweep();
  expect(pages).toHaveBeenCalledOnce();
  expect(pay.charges).toHaveLength(0);
  expect((await fields()).autopay).toMatchObject({ status: "scheduled", tries: 0 });
  step("2027-01-08");
  if (stop === "pause") await call("/platform/pause", { on: false }, OP, "PUT");
  else await call(`${org}/on`, {});
  await sweep();
  expect((await fields()).autopay?.held).toBeTruthy();
  expect(pay.charges).toHaveLength(0);
});


it("a legal hold stops charges and a missed day needs fresh notice after release", async () => {
  const { tenant, call, sweep, pay, fields, path } = await openInvoice();
  const hold = `/orgs/${(await tenant()).id}/hold`;
  step("2027-01-06");
  await call(hold, { on: true, note: "Review pending" });
  step("2027-01-07");
  await sweep();
  expect(pay.charges).toHaveLength(0);
  step("2027-01-08");
  await call(hold, { on: false });
  await sweep();
  expect(pay.charges).toHaveLength(0);
  expect((await fields()).autopay?.held).toBeTruthy();
  await call(`${path}/autopay/charge`, {});
  expect((await fields()).autopay?.on).toBe("2027-01-13");
  step("2027-01-12");
  await sweep();
  expect(pay.charges).toHaveLength(0);
  step("2027-01-13");
  await Promise.all([sweep(), sweep()]);
  expect(pay.charges).toHaveLength(1);
});


it.each(["removed", "replaced"])("a late setup event cannot restore a %s payment method", async (action) => {
  const { pay, hook, call, tenant, method, admin, authorization } = await openInvoice();
  const first = pay.setups[0]!;
  const replay = () => hook("setup_intent.succeeded", { object: "setup_intent", id: first.id });
  await replay();
  step("2027-01-05");
  if (action === "removed") await call(method, undefined, admin, "DELETE");
  else {
    await call(`${method}/setup`, { hash: authorization.hash, consent: true }, admin);
    const second = pay.setups[1]!;
    pay.complete(second.id, "ach");
    await call(`${method}/confirm`, { saved: second.id }, admin);
  }
  const expected = (await tenant()).payMethod;
  expect(expected?.kind).toBe(action === "removed" ? undefined : "ach");
  step("2027-01-06");
  await replay();
  expect((await tenant()).payMethod).toEqual(expected);
  expect(pay.detached).toEqual(["pm_test_1"]);
});


// Delivery order must not decide whether another debit is authorized.
it("a failed pending transfer cannot restart automatic payment after removal", async () => {
  const { call, pay, method, admin, hook, sweep, fields, authorization } = await openInvoice("ach");
  step("2027-01-07");
  pay.next.push("processing");
  expect(await sweep()).toEqual({ started: 1 });
  step("2027-01-08");
  await call(method, undefined, admin, "DELETE");
  await call(`${method}/setup`, { hash: authorization.hash, consent: true }, admin);
  pay.complete(pay.setups[1]!.id);
  await call(`${method}/confirm`, { saved: pay.setups[1]!.id }, admin);
  await hook("payment_intent.payment_failed", {
    object: "payment_intent", id: "pi_test_1", amount: 12500, status: "requires_payment_method",
    payment_method_types: ["us_bank_account"], last_payment_error: { code: "insufficient_funds" },
    metadata: { ...pay.charges[0]!.metadata, autopay: "1" },
  });
  step("2027-01-13");
  await sweep();
  expect(pay.charges).toHaveLength(1);
  expect((await fields()).autopay?.status).toBe("off");
});


it.each([
  ["processing", "succeeded", "succeeded"],
  ["succeeded", "processing", "succeeded"],
  ["succeeded", "succeeded", "processing"],
])("ACH events %s, %s, %s leave one receipt through a pause", async (...order) => {
  const { repo, hook, call, pay, sweep, invoice } = await openInvoice("ach");
  step("2027-01-07");
  pay.next.push("processing");
  await Promise.all([sweep(), sweep()]);
  expect(pay.charges).toHaveLength(1);
  await call("/platform/pause", { on: true }, OP, "PUT");
  step("2027-01-11");
  const metadata = { ...pay.charges[0]!.metadata, autopay: "1" };
  for (const status of order) {
    await hook(`payment_intent.${status}`, {
      object: "payment_intent", id: "pi_test_1", amount: 12500, status,
      payment_method_types: ["us_bank_account"], metadata,
    });
  }
  await call("/platform/pause", { on: false }, OP, "PUT");
  step("2027-01-13");
  await sweep();
  const paid = await invoice();
  expect(paid.status).toBe("paid");
  const payments = (await repo.listItems(paid.tenantId, paid.projectId)).filter((i) => i.kind === "payment");
  expect(payments.map((i) => [i.status, i.fields.amountCents])).toEqual([["done", 12500]]);
  expect((await repo.listAudit(paid.tenantId)).filter((e) => e.action === "payment.received" && e.target === paid.id)).toHaveLength(1);
  expect(pay.charges).toHaveLength(1);
});


it("a lost charge reply with no webhook reconciles during a pause without another attempt", async () => {
  const { pay, sweep, call, invoice } = await openInvoice();
  step("2027-01-07");
  const charge = pay.charge.bind(pay);
  const attempts = vi.spyOn(pay, "charge").mockImplementationOnce(async (request) => {
    await charge(request);
    throw new Error("Lost response");
  });
  const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(await sweep()).toEqual({ error: 1 });
  expect(errors).toHaveBeenCalledWith(expect.stringContaining("Lost response"));
  await call("/platform/pause", { on: true }, OP, "PUT");
  step("2027-01-07", "15:09");
  await sweep();
  expect((await invoice()).status).toBe("issued");
  step("2027-01-07", "15:11");
  await Promise.all([sweep(), sweep()]);
  expect((await invoice()).status).toBe("paid");
  expect(attempts).toHaveBeenCalledOnce();
});


it.each(["pause", "off", "hold"])("Charge before the first sweep after %s schedules notice instead of taking money", async (stop) => {
  const { call, tenant, fields, path, pay, sweep, invoice, repo } = await openInvoice();
  const org = `/orgs/${(await tenant()).id}`;
  const set = (on: boolean) => {
    if (stop === "pause") return call("/platform/pause", { on }, OP, "PUT");
    if (stop === "hold") return call(`${org}/hold`, { on, note: "Review pending" });
    return call(`${org}/${on ? "off" : "on"}`, {});
  };
  step("2027-01-06");
  await set(true);
  step("2027-01-08");
  await set(false);
  // A weekend passes with no billing worker to materialize the hold
  step("2027-01-11");
  const result = await call(`${path}/autopay/charge`, {});
  expect(pay.charges).toHaveLength(0);
  expect(result.result).toBe("scheduled");
  expect((await fields()).autopay?.on).toBe("2027-01-14");
  const i = await invoice();
  const notices = (await repo.listAudit(i.tenantId)).filter((e) => e.target === i.id && e.action === "invoice.autopay_set");
  expect(notices.at(-1)?.summary).toContain("January 14");
  step("2027-01-13");
  await sweep();
  expect(pay.charges).toHaveLength(0);
  step("2027-01-14");
  await sweep();
  expect(pay.charges).toHaveLength(1);
});


it("removal during payment page closure stops the claimed try even after another method is saved", async () => {
  const { call, pay, method, admin, sweep, fields, authorization } = await openInvoice();
  step("2027-01-07");
  vi.spyOn(pay, "pages").mockImplementationOnce(async () => {
    await call(method, undefined, admin, "DELETE");
    return [];
  });
  await sweep();
  expect(pay.charges).toHaveLength(0);
  expect((await fields()).autopay?.off?.why).toBe("removed");
  await call(`${method}/setup`, { hash: authorization.hash, consent: true }, admin);
  pay.complete(pay.setups[1]!.id, "ach");
  await call(`${method}/confirm`, { saved: pay.setups[1]!.id }, admin);
  step("2027-01-08");
  await sweep();
  expect(pay.charges).toHaveLength(0);
  expect((await fields()).autopay?.status).toBe("off");
});


it("Charge waits just like the hourly pass while missing payments cannot be checked", async () => {
  const { k, pay, path, call, fields } = await openInvoice();
  step("2027-01-07");
  vi.spyOn(pay, "recent").mockRejectedValueOnce(new Error("List unavailable"));
  const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(await sweepMissedPayments(k)).toMatchObject({ error: expect.stringContaining("List unavailable") });
  expect(errors).toHaveBeenCalled();
  expect(await sweepAutopay(k)).toMatchObject({ unread: true });
  const response = await call(`${path}/autopay/charge`, {});
  expect(pay.charges).toHaveLength(0);
  expect(response.result).toBe("waiting");
  expect((await fields()).autopay?.tries).toBe(0);
  step("2027-01-07", "15:10");
  expect(await sweepMissedPayments(k)).toMatchObject({ waiting: 0 });
  await call(`${path}/autopay/charge`, {});
  expect(pay.charges).toHaveLength(1);
});


it("an overdue reminder waits through a pause during item lookup and goes once on resume", async () => {
  const { k, repo, invoice, fields, call, path, admin, tenant } = await openInvoice();
  await call(`${path}/autopay/off`, {}, admin);
  const i = await invoice();
  const due = (await fields()).dueDate;
  const reminders = async () => (await repo.listAudit(i.tenantId)).filter((e) => e.target === i.id && e.action === "invoice.reminded");
  const run = async () => sweepOverdueInvoices(k, new Date(), { only: await tenant() });
  step("2027-02-13");
  expect(due! < "2027-02-13").toBe(true);
  await run();
  expect(await reminders()).toHaveLength(0);
  // The 15th is Presidents' Day, when no reminder goes out
  step("2027-02-16");
  const list = repo.listItems.bind(repo);
  vi.spyOn(repo, "listItems").mockImplementation(async (tid, pid) => {
    if (pid === i.projectId) {
      vi.mocked(repo.listItems).mockRestore();
      await call("/platform/pause", { on: true }, OP, "PUT");
    }
    return list(tid, pid);
  });
  await run();
  expect(await reminders()).toHaveLength(0);
  step("2027-02-17");
  await call("/platform/pause", { on: false }, OP, "PUT");
  await Promise.all([run(), run()]);
  expect(await reminders()).toHaveLength(1);
  expect((await fields()).dueDate).toBe(due);
});
