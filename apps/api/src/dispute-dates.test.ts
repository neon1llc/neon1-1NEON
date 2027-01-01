// apps/api/src/dispute-dates.test.ts - What stays owed of a disputed amount is due 15 days after neon1's answer, and the
// rest of the invoice on its own day: in the notice to pay, the pause, the reminder, and wherever the dates show.
// Memory store, synthetic data. The invoice is FLOW-1's $2,250 deposit.


import { calendarEvent, contractStates, duePartsOn, duesOn, invoiceState, longDay, plusDays, todayIn, type CalEntry } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { chargeInvoice } from "./charges.ts";
import { datedThings } from "./lib/dated.ts";
import { sweepOverdueInvoices } from "./routes/reminders.ts";
import { OP, call, cfg, inv, issueDeposit, items, path, payments, repo, s } from "./test/card-invoice.ts";


let today: string;
const on = (n: number) => plusDays(today, n);
const invoice = async () => (await items()).find((i) => i.id === inv.id)!;
const project = async () => (await repo.getProject(s.acme.id, inv.projectId))!;
const states = async (day: string) => contractStates(await project(), await items(), day, s.acme.timeZone);
const change = async (fields: Record<string, unknown>) => {
  const i = await invoice();
  await repo.table.write([repo.itemOp({ ...i, fields: { ...i.fields, ...fields }, version: i.version + 1 }, { version: i.version })]);
};
const dispute = async (cents: number) => expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await invoice()).version, cents, reason: "Not what we agreed" })).status).toBe(200);
const answer = async (creditCents?: number) => expect((await call(OP, "POST", `${path}/invoices/${inv.id}/dispute/resolve`, { version: (await invoice()).version, note: "The work matches the option.", creditCents })).status).toBe(200);
const pay = async (amountCents: number) => expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "check", receivedAt: today })).status).toBeLessThan(300);
const payNotice = async () => (await call(OP, "POST", `${path}/pay-notice`, { version: (await project()).version })).status;
const said = async (action: string) => (await repo.listAudit(s.acme.id)).filter((e) => e.action === action && e.target === inv.id).map((e) => e.summary);

beforeEach(async () => {
  await issueDeposit();
  today = todayIn(s.acme.timeZone);
  await change({ dueDate: on(-48) });
});


describe("an invoice disputed in full and answered with no credit", () => {
  beforeEach(async () => { await dispute(225_000); await answer(); });

  it("isn't overdue until 15 days after the answer, and nothing can pause for it until a week past that", async () => {
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 225_000, due: on(15), answered: true }]);
    expect(invoiceState(await invoice(), await items(), on(15))).toBe("open");
    expect(invoiceState(await invoice(), await items(), on(16))).toBe("overdue");
    expect(await payNotice()).toBe(409);
    expect((await states(on(22))).overdue).toEqual([]);
    expect((await states(on(23))).overdue).toEqual([inv.id]);
  });

  it("says the amount and the day in the answer, on the invoice, and on the calendar", async () => {
    expect((await said("invoice.dispute_resolved"))[0]).toContain(`The work matches the option. $2,250.00 stays owed, due ${longDay(on(15))}`);
    const docs = (await call(s.raj.email, "GET", `/t/${s.acme.id}/docs`)).json.invoices.find((x: { id: string }) => x.id === inv.id);
    expect(docs).toMatchObject({ state: "open", dueDate: on(15) });
    const month = async (day: string) => (await call(s.raj.email, "GET", `/t/${s.acme.id}/calendar?month=${day.slice(0, 7)}`)).json;
    const then = (await month(on(15))).entries.filter((e: CalEntry) => e.itemId === inv.id);
    expect(then).toEqual([expect.objectContaining({ date: on(15), overdue: false })]);
  });

  it("is reminded of once its own day has passed, even when the invoice was reminded of before", async () => {
    // 11am Eastern on each of the days after
    const at = (n: number) => new Date(`${on(n)}T16:00:00Z`);
    await repo.table.write([{ put: { PK: `T#${s.acme.id}`, SK: `REMIND#inv#${inv.id}`, at: "2026-12-29T16:00:00.000Z" }, guard: { create: true } }]);
    for (const n of [1, 5, 14, 15]) await sweepOverdueInvoices({ repo }, at(n));
    expect(await said("invoice.reminded")).toEqual([]);
    for (const n of [16, 17, 18, 19, 20]) await sweepOverdueInvoices({ repo }, at(n));
    expect(await said("invoice.reminded")).toEqual([expect.stringContaining(`was due ${longDay(on(15))}, for the disputed part neon1 answered, and $2,250.00 of that is still owed`)]);
  });
});


describe("an invoice disputed in part", () => {
  it("keeps the rest on its own day, before and after the answer", async () => {
    await dispute(100_000);
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 125_000, due: on(-48) }]);
    await answer();
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 125_000, due: on(-48) }, { cents: 100_000, due: on(15), answered: true }]);
    expect(await payNotice()).toBe(200);
  });

  it("is two dates on the calendar, each with its own amount", async () => {
    await change({ dueDate: on(-1) });
    await dispute(100_000);
    await answer();
    const { entries, overdue } = await datedThings(repo, (await repo.getTenant(s.acme.id))!, s.raj.id, today, on(30), today);
    const mine = [...overdue, ...entries].filter((e) => e.itemId === inv.id);
    expect(mine.map((e) => [e.date, e.title.replace(/^.* due: /, ""), e.overdue])).toEqual([[on(-1), "$1,250", true], [on(15), "$1,000", false]]);
    expect(new Set(mine.map((e) => calendarEvent(e, s.acme.id).uid)).size).toBe(2);
  });

  it("counts a payment against the earlier part first", async () => {
    await dispute(100_000);
    await answer();
    await pay(125_000);
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 100_000, due: on(15), answered: true }]);
    expect(invoiceState(await invoice(), await items(), today)).toBe("partly_paid");
    expect((await states(today)).overdue).toEqual([]);
  });

  it("needs a new notice to pay for the part that fell due after the last one", async () => {
    await dispute(100_000);
    expect(await payNotice()).toBe(200);
    expect((await states(today)).payNotice).toBeDefined();
    await answer();
    await pay(125_000);
    const later = await states(on(23));
    expect(later.overdue).toEqual([inv.id]);
    expect(later.payNotice).toBeUndefined();
  });

  it("gives the part of it left after a credit the same days, and starts them again if that credit is voided", async () => {
    await dispute(100_000);
    await answer(40_000);
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 125_000, due: on(-48) }, { cents: 60_000, due: on(15), answered: true }]);
    expect((await said("invoice.dispute_resolved"))[0]).toContain(`so $1,850.00 is left to pay, $600.00 of it due ${longDay(on(15))}`);
    const was = await invoice(), d = was.fields.dispute as { resolved: object };
    await change({ dispute: { ...d, resolved: { ...d.resolved, due: on(-5) } } });
    const credit = (await items()).find((i) => i.kind === "invoice" && i.fields.type === "credit")!;
    expect((await call(OP, "POST", `${path}/invoices/${credit.id}/void`, { version: credit.version, reason: "Credited by mistake" })).status).toBe(200);
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 125_000, due: on(-48) }, { cents: 100_000, due: on(15), answered: true }]);
  });
});


describe("the day a disputed part is due", () => {
  it("is never earlier than the invoice's own", async () => {
    await change({ dueDate: on(40) });
    await dispute(100_000);
    await answer();
    expect(duePartsOn(await invoice(), await items())).toEqual([{ cents: 225_000, due: on(40) }]);
  });

  it("is counted from the answer for one answered before its day was kept", async () => {
    await dispute(225_000);
    await answer();
    const d = (await invoice()).fields.dispute as { resolved: Record<string, unknown> };
    await change({ dispute: { ...d, resolved: { ...d.resolved, due: undefined, at: "2026-12-30T15:00:00.000Z" } } });
    expect(duePartsOn(await invoice(), await items())[0]!.due).toBe("2027-01-14");
  });
});


describe("a saved card's charge whose day passed during the dispute", () => {
  it("gets a new day with the usual notice, not a charge the moment neon1 answers", async () => {
    await call(s.raj.email, "GET", `/t/${s.acme.id}`);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, payMethod: { id: "pm_1", customer: "cus_1", kind: "card", brand: "visa", last4: "4242", expMonth: 12, expYear: 2099, by: { id: s.raj.id, name: "Priya" }, at: "2026-12-01T00:00:00.000Z" } as never, version: t.version + 1 }, { version: t.version })]);
    await change({ dueDate: on(-2), autopay: { on: on(-2), method: "Visa •••• 4242", pm: "pm_1", status: "scheduled", tries: 0 } });
    await dispute(225_000);
    await answer();
    expect((await said("invoice.dispute_resolved"))[0]).not.toContain("stays owed");
    const k = { repo, cfg, d: { payments } } as never;
    expect(await chargeInvoice(k, (await repo.getTenant(s.acme.id))!, await project(), inv.id, today)).toBe("waiting");
    const day = ((await invoice()).fields.autopay as { on: string; status: string });
    expect(day.status).toBe("scheduled");
    expect(day.on > today).toBe(true);
    expect(duesOn(await invoice(), await items())).toEqual([{ cents: 225_000, due: day.on }]);
  });
});
