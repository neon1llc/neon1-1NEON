// apps/api/src/missed-payments.test.ts - A payment at Stripe whose notice never reached 1NEON: found on Stripe's own list
// and recorded once, or reported to neon1 once when it can't be.


import type { Item } from "@1neon/domain";
import { balanceOf } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { chargeInvoice, stripePaymentId } from "./charges.ts";
import { MemoryPayments, StripePayments, readEvent } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { settle, sweepMissedPayments } from "./settle.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo, app: ReturnType<typeof createApp>, s: Awaited<ReturnType<typeof seed>>, payments: MemoryPayments, mailer: MemoryMailer, inv: Item, path: string;

async function call(as: string, method: string, at: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${at}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
const k = () => ({ repo, cfg, d: { repo, cfg, payments, mailer } }) as unknown as Parameters<typeof sweepMissedPayments>[0];
const t0 = Date.now();
const at = (minutes: number) => new Date(t0 + minutes * 60_000);
const sweep = (minutes: number) => sweepMissedPayments(k(), at(minutes));
const items = async () => repo.listItems(s.acme.id, inv.projectId);
const paid = async () => (await items()).filter((i) => i.kind === "payment" && i.fields.invoiceId === inv.id);
const alerts = () => mailer.sent.filter((m) => /not recorded/.test(m.subject));

/** The client pays on Stripe's page, and the notice about it is lost */
async function pays(payment_status = "paid", type = "checkout.session.completed") {
  if (!payments.sessions.length) expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
  const page = payments.sessions.at(-1)!;
  payments.used.add(page.id);
  const event = { id: "evt_1", type, data: { object: { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status, payment_intent: "pi_1", payment_method_types: ["us_bank_account", "card"], metadata: page.metadata } } };
  payments.heard = [{ ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) }];
  return event;
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  mailer = new MemoryMailer();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), payments });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const all = () => repo.listItems(p.tenantId, p.id);
  const b = (await all()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const d = (await all()).find((i) => i.kind === "invoice")!;
  inv = (await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version })).json;
});


describe("a payment whose notice never came", () => {
  it("is recorded after a few minutes, and the invoice is open for changes again", async () => {
    await pays();
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).json.error).toBe("payment_found");
    // Its notice can still be on the way
    expect(await sweep(2)).toMatchObject({ recorded: 0 });
    expect(await sweep(8)).toMatchObject({ recorded: 1 });
    expect(await paid()).toMatchObject([{ status: "done", fields: { amountCents: 225_000, method: "card" } }]);
    expect((await items()).find((i) => i.id === inv.id)!.status).toBe("paid");
    expect(await sweep(14)).toMatchObject({ recorded: 0, waiting: 0 });
    expect(alerts()).toHaveLength(0);
  });

  it("is recorded once when the notice comes late, or at the same moment", async () => {
    const event = await pays();
    const [r] = await Promise.all([sweep(8), settle(k(), readEvent(JSON.stringify(event)))]);
    expect(r).toMatchObject({ waiting: 0 });
    const { body, header } = await payments.sign(event);
    expect((await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status).toBe(200);
    expect(await paid()).toHaveLength(1);
  });

  it("follows a bank transfer: started, then cleared or refused", async () => {
    await pays("unpaid");
    await sweep(8);
    expect(await paid()).toMatchObject([{ status: "pending" }]);
    expect(await sweep(14)).toMatchObject({ recorded: 0, waiting: 0 });
    await pays("unpaid", "checkout.session.async_payment_failed");
    expect(await sweep(20)).toMatchObject({ recorded: 1 });
    expect(await paid()).toMatchObject([{ status: "failed", fields: { method: "ach" } }]);
  });

  it("moves on a saved bank account's charge, and leaves refused tries it never recorded alone", async () => {
    const meta = { autopay: "1", tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id };
    const intent = (type: string, id = "pi_9") => readEvent(JSON.stringify({ id: "e", type, data: { object: { object: "payment_intent", id, status: type.split(".")[1], amount: 225_000, payment_method_types: ["us_bank_account"], metadata: meta } } }));
    await settle(k(), intent("payment_intent.processing"));
    payments.heard = [{ ...intent("payment_intent.succeeded"), created: Math.floor(t0 / 1000) }, { ...intent("payment_intent.payment_failed", "pi_8"), created: Math.floor(t0 / 1000) }];
    expect(await sweep(8)).toMatchObject({ recorded: 1, waiting: 0 });
    expect(await paid()).toMatchObject([{ id: stripePaymentId(s.acme.id, "pi_9"), status: "done" }]);
  });

  it("is reported to neon1 once when it can't be recorded for an hour, with the client and invoice named", async () => {
    await pays();
    const write = repo.table.write.bind(repo.table);
    repo.table.write = async (ops) => { if (ops.some((op) => "put" in op && op.put.kind === "payment")) throw new Error("refused"); return write(ops); };
    for (const m of [8, 30, 60]) expect(await sweep(m)).toMatchObject({ waiting: 1, alerted: 0 });
    // While email is down it's tried again less and less often
    const send = mailer.send.bind(mailer);
    let asked = 0;
    mailer.send = async () => { asked++; throw new Error("mail is down"); };
    for (let m = 70; m <= 190; m += 5) await sweep(m);
    expect(asked).toBe(4);
    mailer.send = send;
    expect(await sweep(225)).toMatchObject({ alerted: 1 });
    expect(await sweep(400)).toMatchObject({ waiting: 1, alerted: 0 });
    expect(alerts()).toHaveLength(1);
    expect(alerts()[0]).toMatchObject({ to: OP, subject: expect.stringContaining(String(inv.fields.number)) });
    expect(alerts()[0]!.text).toContain(s.acme.name);
    expect(alerts()[0]!.text).toContain("$2,250");
    repo.table.write = write;
    expect(await sweep(410)).toMatchObject({ recorded: 1 });
  }, 60_000);

  it("is still reported when the alert's pass was cut off while sending, or the invoice can't be read whole", async () => {
    await pays();
    const it0 = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, lines: "broken" }, version: it0.version + 1 }, { version: it0.version })]);
    await sweep(8);
    const send = mailer.send.bind(mailer);
    mailer.send = () => new Promise<never>(() => undefined);
    void sweep(70);
    await new Promise((r) => setTimeout(r, 200));
    mailer.send = send;
    expect(await sweep(76)).toMatchObject({ alerted: 0 });
    expect(await sweep(86)).toMatchObject({ alerted: 1 });
    expect(await sweep(96)).toMatchObject({ alerted: 0 });
    expect(alerts()).toHaveLength(1);
  });

  it("isn't added to one neon1 already recorded by hand", async () => {
    await pays();
    const real = payments.pages.bind(payments);
    // A day later the page is past, so the payment can be recorded by hand
    payments.pages = async () => [];
    const hand = (ref: string, amountCents: number) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "card", ref, receivedAt: "2026-12-01" });
    expect((await hand("From Stripe", 225_000)).status).toBe(201);
    for (const m of [8, 30]) expect(await sweep(m)).toMatchObject({ recorded: 0, waiting: 1, alerted: 0 });
    expect(await sweep(70)).toMatchObject({ recorded: 0, alerted: 1 });
    expect(alerts()[0]!.text).toContain("recorded by hand");
    expect(alerts()[0]!.text).toContain("give this one back");
    expect(await paid()).toHaveLength(1);
    payments.pages = real;
  });

  it("isn't added by its own notice either, when that comes after neon1 recorded it by hand", async () => {
    const event = await pays();
    const notice = async (o: Record<string, unknown> = {}, type = event.type) => {
      const { body, header } = await payments.sign({ ...event, type, data: { object: { ...event.data.object, created: Math.floor(t0 / 1000), ...o } } });
      expect((await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status).toBe(200);
    };
    payments.pages = async () => [];
    const hand = (ref: string, amountCents: number) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "card", ref, receivedAt: "2026-12-01" });
    expect((await hand("From Stripe", 225_000)).status).toBe(201);
    await notice();
    await notice({ payment_status: "unpaid" });
    await notice({}, "checkout.session.async_payment_succeeded");
    expect(await paid()).toHaveLength(1);
    // The list check then tells neon1
    await sweep(8);
    expect(await sweep(70)).toMatchObject({ recorded: 0, alerted: 1 });
  });

  it("goes by Stripe's number when neon1 wrote it down, in one payment or several", async () => {
    await pays();
    payments.pages = async () => [];
    const hand = (amountCents: number) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "card", ref: "Stripe pi_1", receivedAt: "2026-12-01" });
    expect((await hand(100_000)).status).toBe(201);
    expect((await hand(125_000)).status).toBe(201);
    expect(await sweep(8)).toMatchObject({ recorded: 0, waiting: 0 });
    expect(await paid()).toHaveLength(2);
  });

  it("doesn't count a hand-recorded Stripe payment twice after Stripe's list outage", async () => {
    await pays();
    const recent = payments.recent.bind(payments);
    const pages = payments.pages.bind(payments);
    payments.pages = async () => { throw new Error("Stripe is unreachable"); };
    payments.recent = async () => { throw new Error("Stripe is unreachable"); };
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "pi_1", receivedAt: "2026-12-01" })).status).toBe(201);
    expect((await sweep(8)).error).toContain("Stripe is unreachable");
    payments.recent = recent;
    payments.pages = pages;
    expect(await sweep(14)).toMatchObject({ recorded: 0, waiting: 1 });
    const recordedCents = (await paid()).reduce((sum, payment) => sum + Number(payment.fields.amountCents), 0);
    expect(recordedCents).toBeLessThanOrEqual(225_000);
    expect(await sweep(80)).toMatchObject({ recorded: 0, waiting: 1, alerted: 1 });
  });

  it("doesn't count a hand-recorded Stripe payment twice when its notice was missed", async () => {
    await pays();
    payments.pages = async () => [];
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "pi_1", receivedAt: "2026-12-01" })).status).toBe(201);
    expect(await sweep(8)).toMatchObject({ recorded: 0, waiting: 1 });
    const recordedCents = (await paid()).reduce((sum, payment) => sum + Number(payment.fields.amountCents), 0);
    expect(recordedCents).toBeLessThanOrEqual(225_000);
    expect(await sweep(70)).toMatchObject({ recorded: 0, waiting: 1, alerted: 1 });
  });

  it("leaves a Stripe reference mismatch out for reconciliation rather than counting it twice", async () => {
    const event = await pays();
    payments.pages = async () => [];
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "pi_1", receivedAt: "2026-12-01" })).status).toBe(201);
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    const recordedCents = (await paid()).reduce((sum, payment) => sum + Number(payment.fields.amountCents), 0);
    expect(recordedCents).toBeLessThanOrEqual(225_000);
    expect((await items()).find((i) => i.id === inv.id)!.status).toBe("issued");
    expect((await items()).find((i) => i.id === inv.id)!.fields.paymentReview).toBeDefined();
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).json.error).toBe("payment_review");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 1, method: "card", ref: "another", receivedAt: "2026-12-01" })).json.error).toBe("payment_review");
    // The payment reference matches, but the hand-entered amount needs reconciliation
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    expect(await paid()).toHaveLength(1);
  });

  it("does not add a missed Stripe payment on top of a later hand entry with no reference", async () => {
    const event = await pays();
    payments.pages = async () => [];
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "", receivedAt: "2026-12-01" })).status).toBe(201);
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    const recordedCents = (await paid()).reduce((sum, payment) => sum + Number(payment.fields.amountCents), 0);
    expect(recordedCents).toBe(100_000);
    expect((await items()).find((i) => i.id === inv.id)!.fields.paymentReview).toBeDefined();
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).json.error).toBe("payment_review");
  });

  it("caps a mismatched hand amount at the money Stripe actually took", async () => {
    const event = await pays();
    payments.pages = async () => [];
    const current = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...current, fields: { ...current.fields, lines: [{ text: "Work", unitCents: 500_000 }] }, version: current.version + 1 }, { version: current.version })]);
    inv = (await repo.getItem(inv.tenantId, inv.projectId, inv.id))!;
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 300_000, method: "card", ref: "pi_1", receivedAt: "2026-12-01" })).status).toBe(201);
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    const updated = (await items()).find((i) => i.id === inv.id)!;
    expect(balanceOf(updated, await items())).toBe(275_000);
    expect(updated.status).toBe("issued");
    expect(updated.fields.paymentReview).toMatchObject({ stripePayments: [{ stripePaymentId: "pi_1", amountCents: 225_000 }] });
  });

  it("does not retry an automatic charge while a named Stripe amount mismatch waits for review", async () => {
    const event = await pays();
    payments.pages = async () => [];
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "pi_1", receivedAt: "2026-12-01" })).status).toBe(201);
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    const current = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...current, fields: { ...current.fields, autopay: { on: "2026-12-01", method: "Visa •••• 4242", pm: "pm_1", status: "scheduled" } }, version: current.version + 1 }, { version: current.version })]);
    const project = await repo.getProject(s.acme.id, inv.projectId);
    expect(project).toBeDefined();
    expect(await chargeInvoice(k(), s.acme, project!, inv.id, "2026-12-01")).toBe("waiting");
    expect(payments.charges).toHaveLength(0);
  });

  it("holds checkout when a hand reference says Stripe but names no Stripe payment", async () => {
    const event = await pays();
    payments.pages = async () => [];
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 100_000, method: "card", ref: "Stripe", receivedAt: "2026-12-01" })).status).toBe(201);
    await settle(k(), { ...readEvent(JSON.stringify(event)), created: Math.floor(t0 / 1000) });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).json.error).toBe("payment_review");
    expect(payments.sessions).toHaveLength(1);
  });

  it("is added from a saved card or a hold beside a payment by hand, and neon1 is told once, and not of a hold 1NEON took itself", async () => {
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 50_000, method: "check", ref: "Check 12", receivedAt: "2026-12-01" })).status).toBe(201);
    const told = () => mailer.sent.filter((m) => /may be recorded twice/.test(m.subject)).length;
    const taken = (id: string, hold?: string) => settle(k(), readEvent(JSON.stringify({ id: "e", type: "payment_intent.succeeded", data: { object: { object: "payment_intent", id, created: Math.floor(t0 / 1000) - 86_400, status: "succeeded", amount: 60_000, payment_method_types: ["card"], metadata: { autopay: "1", ...(hold ? { hold } : {}), tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } })));
    await taken("pi_5", "1");
    expect([(await paid()).length, told()]).toEqual([2, 0]);
    // Two notices of it at the same moment
    await Promise.all([taken("pi_4"), taken("pi_4")]);
    expect([(await paid()).length, told()]).toEqual([3, 1]);
  });

  it("isn't recorded once refunded, or when a refusal comes after the invoice was paid", async () => {
    await pays();
    payments.heard = [{ ...payments.heard[0]!, refunded: true }];
    expect(await sweep(8)).toMatchObject({ recorded: 0, waiting: 1 });
    await pays("unpaid", "checkout.session.async_payment_failed");
    const it0 = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...it0, status: "paid", version: it0.version + 1 }, { version: it0.version })]);
    expect(await sweep(14)).toMatchObject({ recorded: 0, waiting: 0 });
    expect(await paid()).toHaveLength(0);
  });

  it("is recorded for a saved card whose answer and notice were both lost, on a void invoice too", async () => {
    const it0 = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...it0, status: "void", version: it0.version + 1 }, { version: it0.version })]);
    const object = { object: "payment_intent", id: "pi_7", status: "succeeded", amount: 225_000, payment_method_types: ["card"], metadata: { autopay: "1", tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } };
    payments.heard = [{ ...readEvent(JSON.stringify({ id: "e", type: "payment_intent.succeeded", data: { object } })), created: Math.floor(t0 / 1000) }];
    expect(await sweep(8)).toMatchObject({ recorded: 1 });
    expect(await paid()).toMatchObject([{ status: "done" }]);
  });

  it("counts a transfer's start and its end apart, so trouble with one doesn't silence or rush the other", async () => {
    await pays("unpaid");
    const write = repo.table.write.bind(repo.table);
    const block = () => { repo.table.write = async (ops) => { if (ops.some((op) => "put" in op && op.put.kind === "payment")) throw new Error("refused"); return write(ops); }; };
    block();
    await sweep(8);
    expect(await sweep(70)).toMatchObject({ alerted: 1 });
    repo.table.write = write;
    await sweep(76);
    expect(await paid()).toMatchObject([{ status: "pending" }]);
    await pays("paid");
    block();
    expect(await sweep(5000)).toMatchObject({ waiting: 1, alerted: 0 });
    expect(await sweep(5070)).toMatchObject({ waiting: 1, alerted: 1 });
  }, 60_000);

  it("is reported to nobody for a test organization", async () => {
    await pays();
    payments.heard = [{ ...payments.heard[0]!, refunded: true }];
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, test: true, version: t.version + 1 }, { version: t.version })]);
    await sweep(8);
    expect(await sweep(70)).toMatchObject({ alerted: 1 });
    expect(alerts()).toHaveLength(0);
  });

  it("tells neon1 once when Stripe's list can't be read for an hour, and again only after it could be", async () => {
    const real = payments.recent.bind(payments);
    const lost = async () => { throw new Error("no permission"); };
    const told = () => mailer.sent.filter((m) => /can't be read/.test(m.subject)).length;
    payments.recent = lost;
    for (const m of [0, 30, 70, 80, 200]) await sweep(m);
    expect(told()).toBe(1);
    payments.recent = real;
    await sweep(210);
    payments.recent = lost;
    await sweep(220);
    expect(told()).toBe(1);
    await sweep(290);
    expect(told()).toBe(2);
  });

  it("isn't reported when it belongs to an organization that isn't here", async () => {
    await pays();
    const e = payments.heard[0]!;
    payments.heard = [{ ...e, session: { ...e.session!, metadata: { tenantId: "t_gone", projectId: "p", invoiceId: "i" } } }];
    for (const m of [8, 80, 90]) expect(await sweep(m)).toMatchObject({ waiting: 0 });
    expect(alerts()).toHaveLength(0);
  });

  it("asks Stripe once in five minutes, however often the pass runs", async () => {
    let asked = 0;
    payments.recent = async () => { asked++; return []; };
    const base = Math.ceil(t0 / 300_000) * 300_000;
    for (const m of [0, 1, 2, 3, 4, 5]) await sweepMissedPayments(k(), new Date(base + m * 60_000));
    expect(asked).toBe(2);
  });
});


describe("Stripe's own list", () => {
  it("reads as the notices would: paid, on its way, refused, and only 1NEON's invoices and charges", async () => {
    const meta = { tenantId: "t", projectId: "p", invoiceId: "i" };
    const session = (id: string, payment_status: string, pi: string, metadata: object = meta) => ({ object: "checkout.session", id, created: 5, status: "complete", payment_status, amount_total: 100, metadata, payment_method_types: ["us_bank_account", "card"], payment_intent: { object: "payment_intent", id: `pi_${id}`, status: pi, latest_charge: { created: 86_400, amount: 100, amount_captured: 100, amount_refunded: id === "c" ? 50 : 0, payment_method_details: { type: id === "a" ? "card" : "us_bank_account" } } } });
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      asked.push(u);
      const data = u.includes("checkout/sessions")
        ? u.includes("starting_after=b") ? [session("c", "unpaid", "requires_payment_method"), session("d", "paid", "succeeded", { kind: "ai_credits" })] : [session("a", "paid", "succeeded"), session("b", "unpaid", "processing")]
        : [{ object: "payment_intent", id: "x", created: 5, status: "succeeded", amount: 300, amount_received: 225, payment_method_types: ["us_bank_account", "card"], latest_charge: { created: 86_400, amount: 300, amount_captured: 225, amount_refunded: 75, payment_method_details: { type: "card" } }, metadata: { ...meta, autopay: "1", hold: "1" } }, { object: "payment_intent", id: "y", created: 5, status: "succeeded", amount: 100, metadata: meta }, { object: "payment_intent", id: "z", created: 5, status: "processing", amount: 100, metadata: { ...meta, autopay: "1" } }];
      return new Response(JSON.stringify({ data, has_more: u.includes("checkout/sessions") && !u.includes("starting_after") }));
    });
    const r = await new StripePayments("sk_test_x", "whsec_test").recent(new Date(1_000_000));
    vi.unstubAllGlobals();
    expect(r.map((e) => [e.type, e.session?.id ?? e.intent?.id, e.session?.paymentStatus, e.session?.paymentIntent, e.created])).toEqual([
      ["checkout.session.completed", "a", "paid", "pi_a", 5], ["checkout.session.completed", "b", "unpaid", "pi_b", 5], ["checkout.session.async_payment_failed", "c", "unpaid", "pi_c", 5], ["payment_intent.succeeded", "x", undefined, undefined, 5],
    ]);
    // How it was paid, the day a card was, and whether it was given back
    expect(r.slice(0, 3).map((e) => [e.session!.method, e.on, e.refunded])).toEqual([["card", "1970-01-02", false], ["us_bank_account", undefined, false], ["us_bank_account", undefined, true]]);
    // A hold taken in part: the rest was let go, not given back
    expect(r[3]!.on).toBeUndefined();
    expect(r[3]).toMatchObject({ refunded: false, intent: { amount: 225, kind: "card" } });
    expect(asked.filter((u) => u.includes("created[gte]=1000"))).toHaveLength(3);
  });

  it("reads without charges when the key may not see them", async () => {
    vi.stubGlobal("fetch", async (u: string) => (u.includes("latest_charge") ? new Response(JSON.stringify({ error: { message: "no permission" } }), { status: 403 }) : new Response(JSON.stringify({ data: [] }))));
    expect(await new StripePayments("rk_test_x", "whsec_test").recent(new Date(0))).toEqual([]);
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { message: "down" } }), { status: 500 }));
    await expect(new StripePayments("rk_test_x", "whsec_test").recent(new Date(0))).rejects.toThrow("down");
    vi.unstubAllGlobals();
  });
});
