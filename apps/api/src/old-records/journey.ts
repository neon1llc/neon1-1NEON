// apps/api/src/old-records/journey.ts - Made-up clients using 1NEON for about two months, so a version leaves one of each
// record people depend on: agreements, approvals, invoices in every state, payments, disputes, Trash, and archives.

import { randomUUID } from "node:crypto";
import type { User } from "@1neon/domain";
import { emptyData, type Data } from "../offline/data.ts";
import { OfflineTable } from "../offline/table.ts";
import { Repo } from "../store/repo.ts";
import { OP, world, type Body, type Reply, type World } from "./world.ts";

export const ADA = "ada.lindqvist@larchlantern.example", BEN = "ben.okoro@larchlantern.example", CAM = "cam.reyes@larchlantern.example", DEE = "dee.marsh@larchlantern.example";
export const FAY = "fay.holloway@quillandoak.example", GUS = "gus.tran@tidewater.example", HAL = "hal.novak@fennelrow.example", IVY = "ivy.stone@fernhollow.example", JOY = "joy.abbott@millbrook.example";
const NAMES: Record<string, [string, string, string]> = {
  [ADA]: ["Ada Lindqvist", "Owner", "admin"], [BEN]: ["Ben Okoro", "Finance lead", "editor"], [CAM]: ["Cam Reyes", "Shop manager", "editor"], [DEE]: ["Dee Marsh", "Bookkeeper", "viewer"],
  [FAY]: ["Fay Holloway", "Owner", "admin"], [GUS]: ["Gus Tran", "Owner", "admin"], [HAL]: ["Hal Novak", "Owner", "admin"],
};

const DAY_MS = 86_400_000;
const day = (ahead = 0) => new Date(Date.now() + ahead * DAY_MS).toISOString().slice(0, 10);

async function start(now: string): Promise<Data> {
  const d = emptyData("Saved records: made-up clients, used by src/old-records", now, [OP]);
  const table = new OfflineTable();
  const op: User = { id: "u_operator", email: OP, name: "Pradeep Tathineni", title: "Engineer", phone: "", operator: false, strongAuth: false, theme: "providence", menu: "default", version: 1, createdAt: now, updatedAt: now, updatedBy: "u_operator" };
  await new Repo(table).createUser(op);
  d.rows = table.snapshot();
  d.accounts.set(OP, { sub: randomUUID(), passkeys: [] });
  return d;
}

// Its own, since this folder also runs inside older versions, which lack packages/domain's must()
const must = <T>(value: T | null | undefined, what: string): T => {
  if (value === null || value === undefined) throw new Error(`Missing: ${what}`);
  return value;
};
const named = (email: string) => must(NAMES[email], `a name for ${email}`);

/** Steps on one project, as the people who take them */
export function project(w: World, tid: string, pid: string, client: string) {
  const at = `/t/${tid}/projects/${pid}`;
  const sign = () => ({ typedName: named(client)[0], consent: true });
  const read = () => w.ok(OP, "GET", at);
  const item = async (id: string): Promise<Reply> => (await read()).items.find((i: Reply) => i.id === id);
  const v = async (id: string) => (await item(id)).version;
  const own = async () => (await read()).project.version;
  const act = async (who: string, id: string, what: string, body: Body = {}) => w.ok(who, "POST", `${at}/invoices/${id}/${what}`, { version: await v(id), ...body });
  return {
    at, tid, pid, read, item, v, own, act, sign,
    invoices: async () => (await read()).items.filter((i: Reply) => i.kind === "invoice"),
    draft: (type: string, text: string, unitCents: number, more: Body = {}) => w.ok(OP, "POST", `${at}/invoices`, { type, lines: [{ text, qty: 1, unitCents }], ...more }),
    async issued(type: string, text: string, unitCents: number, more: Body = {}) { const d = await this.draft(type, text, unitCents, more); return act(OP, d.id, "issue"); },
    paid: (id: string, amountCents: number, method = "check") => w.ok(OP, "POST", `${at}/invoices/${id}/payments`, { amountCents, method, ref: "1042", receivedAt: day(-1) }),
    async online(id: string, way: "card" | "bank" | "lost") {
      const page = new URL((await w.ok(client, "POST", `${at}/invoices/${id}/pay`, {})).url).pathname.split("/").pop() ?? "";
      await w.site.money.finish(page, way);
      return page;
    },
    add: (who: string, kind: string, title: string, more: Body = {}) => w.ok(who, "POST", `${at}/items`, { kind, title, ...more }),
    edit: async (who: string, id: string, body: Body) => w.ok(who, "PATCH", `${at}/items/${id}`, { version: await v(id), ...body }),
    does: async (who: string, path: string, body: Body = {}) => w.ok(who, "POST", `${at}${path}`, { version: await own(), ...body }),
  };
}

/** Stripe saying something happened, signed as Stripe signs it */
export async function stripeSays(w: World, type: string, object: Body) {
  const { body, header } = await w.site.money.payments.sign({ id: `evt_${type}_${String(object.id)}_${String(object.status)}`, type, data: { object } });
  const r = await w.site.fetch("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body });
  if (!r.ok) throw new Error(`${type}: ${r.status} ${await r.text()}`);
}
export const bankDispute = (w: World, page: string, amount: number, status: string) =>
  stripeSays(w, status === "won" || status === "lost" ? "charge.dispute.closed" : "charge.dispute.created", { object: "dispute", id: `du_${page}`, payment_intent: `pi_${page}`, amount, status, reason: "product_not_received" });

/** The steps, and the names saved.test.ts finds their records by */
export async function journey(now: string, switches = false): Promise<{ data: Data; ids: Record<string, string>; w: World }> {
  const data = await start(now), w = await world(data, switches), ids: Record<string, string> = {};
  const id = (name: string) => must(ids[name], `the ${name} record`);
  const person = (email: string) => { if (!data.accounts.has(email)) data.accounts.set(email, { sub: randomUUID(), passkeys: [] }); if (!data.people.some((p) => p.email === email)) data.people.push({ email, name: NAMES[email]?.[0] ?? email, what: "made up" }); };
  const move = async (by: string) => { const { failed } = await w.site.advance(by); if (failed.length) throw new Error(JSON.stringify(failed)); w.again(); };

  // --- Organizations, people, the agreement, and a saved card
  async function organization(key: string, name: string, people: string[]) {
    const org = await w.ok(OP, "POST", "/orgs", { name });
    ids[key] = org.id;
    await w.ok(OP, "POST", `/t/${org.id}/members/invite`, { people: people.map((email) => ({ email, name: named(email)[0], title: named(email)[1], access: named(email)[2] })) });
    for (const email of people) {
      person(email);
      const me = await w.ok(email, "GET", "/me");
      for (const i of me.invitations ?? []) await w.ok(email, "POST", `/me/invitations/${i.tenantId}/accept`, {});
    }
    return org.id as string;
  }
  const sign = async (tid: string, who: string, legalName: string) => {
    const { edition, hash } = await w.ok(who, "GET", `/t/${tid}/agreement`);
    await w.ok(who, "POST", `/t/${tid}/agreement/sign`, { typedName: named(who)[0], consent: true, authority: true, legalName, address: "31 Lantern Lane, Moss Creek, NC 28601", choices: { caseStudies: "no", naming: "no" }, edition, hash });
  };
  const saveCard = async (tid: string, who: string) => {
    const m = await w.ok(who, "GET", `/t/${tid}/billing/method`);
    const { url } = await w.ok(who, "POST", `/t/${tid}/billing/method/setup`, { hash: m.authorization.hash, consent: true });
    await w.site.money.finish(new URL(url).pathname.split("/").pop() ?? "", "card");
  };
  const org = await organization("org", "Larch and Lantern", [ADA, BEN, CAM, DEE]);
  await sign(org, ADA, "Larch and Lantern LLC");
  await w.ok(ADA, "PUT", `/t/${org}/billing/details`, { poNumber: "PO-118", payablesEmail: "payables@larchlantern.example" });
  const made = async (key: string, name: string, tid = org, client = ADA, more: Body = {}) => {
    const p = await w.ok(OP, "POST", `/t/${tid}/projects`, { name, template: "blank", summary: "Made up.", ...more });
    ids[key] = p.id;
    return project(w, tid, p.id, client);
  };

  // --- Approvals: a proposal, an option signed for, changes in each standing, a purchase, and a handover half accepted
  const a = await made("approved", "Order board");
  const option = await a.add(OP, "option", "A. One board for every order", { body: "From quote to van.", status: "proposed", fields: { pricing: "fixed", cost: "$9,000", depositPercent: 25, timeline: "4 weeks" } });
  await a.add(OP, "option", "B. Two boards", { status: "proposed", fields: { pricing: "fixed", cost: "$12,000", timeline: "6 weeks" } });
  await w.ok(OP, "POST", `${a.at}/proposals`, { note: "Two ways to do it." });
  await w.ok(ADA, "POST", `${a.at}/items/${option.id}/approve`, { version: await a.v(option.id), signature: a.sign() });
  ids.option = option.id;
  const deposit = (await a.invoices()).find((i: Reply) => i.fields.type === "deposit");
  await a.act(OP, deposit.id, "issue");
  ids.deposit = deposit.id;
  ids.depositPage = await a.online(deposit.id, "card");
  for (const [key, title, cost] of [["changeAgreed", "A second pickup place", 450], ["changeOpen", "Text when it's ready", 300], ["changeDeclined", "A printed ticket", 200]] as const) {
    const c = await a.add(OP, "change", title, { fields: { cost: `$${cost}`, amount: cost } });
    ids[key] = c.id;
    if (key === "changeAgreed") await w.ok(ADA, "POST", `${a.at}/items/${c.id}/approve-change`, { version: await a.v(c.id), initials: "AL" });
    if (key === "changeDeclined") await a.edit(ADA, c.id, { status: "cancelled" });
  }
  ids.purchase = (await a.add(OP, "purchase", "Label printer", { fields: { buyer: "neon1", estimate: "$400" } })).id;
  await w.ok(ADA, "POST", `${a.at}/items/${ids.purchase}/agree`, { version: await a.v(id("purchase")), initials: "AL" });
  ids.step = (await a.add(OP, "handoff", "Order board is live")).id;
  ids.stepOpen = (await a.add(OP, "handoff", "Everyone has a sign-in")).id;
  ids.task = (await a.add(CAM, "task", "Send last month's orders", { dueDate: day(20) })).id;
  await w.ok(CAM, "POST", `${a.at}/items/${ids.task}/comments`, { body: "They are in two spreadsheets." });
  await w.ok(OP, "POST", `/t/${org}/chat`, { text: "The board is ready to look at." });

  // --- Invoices: one of each, on a project with no approved price
  const m = await made("money", "Monthly help");
  ids.draft = (await m.draft("progress", "August, still a draft", 40_000)).id;
  ids.open = (await m.issued("progress", "May", 50_000)).id;
  ids.part = (await m.issued("progress", "June", 60_000)).id;
  await m.paid(id("part"), 25_000);
  ids.void = (await m.issued("progress", "A mistake", 70_000)).id;
  await m.act(OP, id("void"), "void", { reason: "Sent to the wrong project" });
  ids.disputed = (await m.issued("progress", "Disputed and not answered", 80_000)).id;
  await m.act(ADA, id("disputed"), "dispute", { cents: 30_000, reason: "Two hours were not agreed" });
  ids.answered = (await m.issued("progress", "Disputed and answered", 90_000)).id;
  await m.act(BEN, id("answered"), "dispute", { cents: 90_000, reason: "Not what we agreed" });
  ids.credited = (await m.issued("progress", "Disputed and credited in part", 100_000)).id;
  await m.act(ADA, id("credited"), "dispute", { cents: 60_000, reason: "The report was late" });
  ids.settled = (await m.issued("progress", "Disputed and credited in full", 20_000)).id;
  await m.act(ADA, id("settled"), "dispute", { cents: 20_000, reason: "We never used this" });
  await m.act(OP, id("settled"), "dispute/resolve", { note: "Agreed, it comes off.", creditCents: 20_000 });
  ids.card = (await m.issued("progress", "Paid by card", 110_000)).id;
  await m.online(id("card"), "card");
  ids.bank = (await m.issued("progress", "A bank payment on its way", 120_000)).id;
  ids.bankPage = await m.online(id("bank"), "bank");
  ids.held = (await m.issued("progress", "Held by the bank", 130_000)).id;
  ids.heldPage = await m.online(id("held"), "card");
  await bankDispute(w, id("heldPage"), 130_000, "needs_response");
  ids.lost = (await m.issued("progress", "Taken back by the bank", 140_000)).id;
  const lostPage = await m.online(id("lost"), "card");
  await bankDispute(w, lostPage, 140_000, "needs_response");
  await bankDispute(w, lostPage, 140_000, "lost");
  ids.discounted = (await m.issued("progress", "With a discount", 150_000)).id;
  ids.discount = (await m.issued("credit", "For the slow start", 15_000, { appliesTo: ids.discounted, goodwill: true })).id;
  ids.taxed = (await m.draft("reimbursement", "Cables, still a draft", 9_900)).id;
  ids.missed = (await m.issued("progress", "Paid, and Stripe's notice was lost", 21_000)).id;
  await m.online(id("missed"), "lost");

  // --- Money that went back: a card payment refunded in Stripe, and a check neon1 took back. Versions up to v0.35.2 keep neither
  if ("refund" in w.site.money) {
    ids.refunded = (await m.issued("progress", "Paid by card, then refunded in part", 160_000)).id;
    await w.site.money.refund(await m.online(id("refunded"), "card"), 60_000);
    ids.bounced = (await m.issued("progress", "Paid by a check that bounced", 170_000)).id;
    await m.paid(id("bounced"), 170_000);
    const check = (await m.read()).items.find((i: Reply) => i.kind === "payment" && i.fields.invoiceId === ids.bounced);
    await w.ok(OP, "POST", `${m.at}/invoices/${id("bounced")}/payments/${check.id}/reverse`, { version: check.version, reason: "The check bounced", why: "returned" });
  }

  // --- A saved card: one charge to come, one disputed before its day, and one chosen to be paid another way
  const s = await organization("cardOrg", "Quill and Oak", [FAY]);
  await sign(s, FAY, "Quill and Oak Inc.");
  await saveCard(s, FAY);
  const c = await made("charges", "Shop website", s, FAY);

  // --- Trash, an archived project, a project that ended, one waiting, and one paused
  const t = await made("trashed", "An old idea");
  ids.trashedInvoice = (await t.issued("progress", "Billed, then moved to Trash", 33_000)).id;
  await t.paid(id("trashedInvoice"), 13_000);
  await t.add(CAM, "task", "A note to keep");
  // v0.35.0 and later keep a project with records out of Trash. What v0.34.0 put there stays there
  const kept = await w.call(OP, "DELETE", t.at, { version: await t.own(), confirm: (await t.read()).project.key });
  if (kept.status >= 300 && kept.body.error !== "on_record") throw new Error(JSON.stringify(kept.body));
  const n = await made("trashedEmpty", "An older idea");
  await n.add(CAM, "task", "Another note to keep");
  await w.ok(OP, "DELETE", n.at, { version: await n.own(), confirm: (await n.read()).project.key });
  const e = await made("ended", "Stock count");
  ids.endedChange = (await e.add(OP, "change", "Count twice a week", { fields: { cost: "$500", amount: 500 } })).id;
  ids.endedInvoice = (await e.issued("progress", "Work up to the end", 44_000)).id;
  await e.does(OP, "/end", { reason: "other", note: "Both sides agreed to stop." });
  const q = await made("waiting", "Price labels");
  await q.does(OP, "/waiting", { need: "The price list for spring." });
  const z = await made("paused", "Delivery map");
  await z.does(OP, "/waiting", { need: "The van's route." });

  await move("20d");
  await m.act(OP, id("answered"), "dispute/resolve", { note: "The work matches what was approved." });
  await m.act(OP, id("credited"), "dispute/resolve", { note: "Part of it comes off.", creditCents: 25_000 });
  await move("6d");
  await z.does(OP, "/pause", { reason: "waiting", note: "Until the route is known." });

  // Near the end, so each charge is still to come
  ids.scheduled = (await c.issued("progress", "To be charged", 51_000)).id;
  ids.scheduledDisputed = (await c.issued("progress", "Disputed before its charge", 52_000)).id;
  await c.act(FAY, id("scheduledDisputed"), "dispute", { cents: 12_000, reason: "One page is missing" });
  ids.scheduledAnswered = (await c.issued("progress", "Disputed and answered before its charge", 53_000)).id;
  await c.act(FAY, id("scheduledAnswered"), "dispute", { cents: 13_000, reason: "One picture is missing" });
  await c.act(OP, id("scheduledAnswered"), "dispute/resolve", { note: "The picture is there now." });
  ids.off = (await c.issued("progress", "Paid another way", 54_000)).id;
  await w.ok(FAY, "POST", `${c.at}/invoices/${ids.off}/autopay/off`, { version: await c.v(id("off")) });
  const fix = await made("quickFix", "Router keeps dropping", s, FAY, { template: "quick_fix" });
  const quote = await w.ok(OP, "POST", `${fix.at}/quote`, { title: "Reset the router", pricing: "fixed", priceCents: 25_000 });
  await w.ok(FAY, "POST", `${fix.at}/items/${quote.option.id}/approve`, { version: quote.option.version, signature: fix.sign() });
  ids.fixStep = (await fix.read()).items.find((i: Reply) => i.kind === "handoff").id;

  // --- A deleted organization waiting to be purged, and one cleared whose records can be put back
  for (const [key, name, who, what] of [["deletedOrg", "Tidewater Supply", GUS, "archive"], ["resetOrg", "Fennel Row", HAL, "reset"]] as const) {
    const tid = await organization(key, name, [who]);
    const p = await made(`${key}Project`, "Their project", tid, who);
    const i = await p.issued("progress", "Their invoice", 61_000);
    await p.paid(i.id, 61_000);
    const r = await w.ok(OP, "POST", `/orgs/${tid}/${what}`, { confirm: name, request: "They asked by email on the 3rd", days: 30, ...(what === "reset" ? { keep: {} } : {}) });
    ids[`${key}Stamp`] = r.stamp;
  }

  // --- A free account, and a sign-up whose code hasn't come back yet
  for (const [email, name, orgName] of [[IVY, "Ivy Stone", "Fern Hollow Books"], [JOY, "Joy Abbott", "Millbrook Yarn"]] as const) {
    const r = await w.site.fetch("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ email, name, kind: "small", org: orgName, place: "Asheville, NC", terms: true, elapsed: 9000 }) });
    if (!r.ok) throw new Error(`sign-up: ${r.status} ${await r.text()}`);
    if (email === IVY) { person(email); await w.ok(email, "GET", "/me"); }
  }
  const free = (await w.ok(IVY, "GET", "/me")).orgs[0].id;
  ids.freeOrg = free;
  ids.freeProject = (await w.ok(IVY, "POST", `/t/${free}/projects`, { name: "Reading club" })).id;
  ids.freeTrashed = (await w.ok(IVY, "POST", `/t/${free}/projects`, { name: "A false start" })).id;
  const gone = (await w.ok(IVY, "GET", `/t/${free}/projects/${ids.freeTrashed}`)).project;
  await w.ok(IVY, "DELETE", `/t/${free}/projects/${ids.freeTrashed}`, { version: gone.version, confirm: gone.key });
  return { data: w.site.snapshot(), ids, w };
}
