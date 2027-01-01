// apps/api/src/offline/money.ts - Stripe's stand-in, at its edge: the pages a client pays or saves a card on, and the
// notices Stripe sends afterwards, signed as it signs them. 1NEON's own webhook checks and records them.


import { MemoryPayments, readEvent, type CheckoutRequest, type HeardPayment, type SetupRequest } from "../payments.ts";
import type { Data } from "./data.ts";
import { must } from "./must.ts";


/** How someone can leave Stripe's page. "lost" pays, and the notice about it never arrives */
export const WAYS = { card: "Pay by card", bank: "Pay from a bank account", lost: "Pay by card, and lose Stripe's notice" } as const;
export type Way = keyof typeof WAYS;

/** One of Stripe's own pages, as the stand-in shows it */
interface Page { id: string; title: string; amountCents?: number; ways: Way[]; cancelUrl: string }


/** Copies of the fields a stand-in keeps, and back again: what is in the data file is what Stripe would remember */
function kept<T extends object>(target: T, was: Record<string, unknown>, leave: string[] = []) {
  for (const [k, v] of Object.entries(was)) if (k in target && !leave.includes(k)) (target as Record<string, unknown>)[k] = v;
  return () => Object.fromEntries(Object.entries(target).filter(([k, v]) => !leave.includes(k) && typeof v !== "function"));
}


class Payments extends MemoryPayments {
  constructor(private pageUrl: (id: string) => string) { super("whsec_offline"); }
  override async checkout(r: CheckoutRequest) { const { id } = await super.checkout(r); return { id, url: this.pageUrl(id) }; }
  override async setup(r: SetupRequest) { const s = await super.setup(r); return { ...s, url: this.pageUrl(s.id) }; }
  /** Offline there is no dev card shortcut: the save page is here */
  override testMode = false;
}


export class Money {
  readonly payments: Payments;
  private state: () => { payments: Record<string, unknown> };

  /** `post` delivers a signed notice to 1NEON's webhook */
  constructor(data: Data, publicUrl: string, private post: (body: string, signature: string) => Promise<Response>) {
    const pageUrl = (id: string) => `${publicUrl}/__offline/stripe/${id}`;
    this.payments = new Payments(pageUrl);
    const payments = kept(this.payments, data.payments, ["pageUrl", "webhookSecret", "testMode"]);
    this.state = () => ({ payments: payments() });
  }

  /** What to write to the data file */
  save() { return this.state(); }

  page(id: string): Page | undefined {
    const s = this.payments.sessions.find((x) => x.id === id);
    if (s) return this.payments.closed.has(id) || this.payments.used.has(id) ? undefined : { id, title: `Invoice ${s.invoiceNumber}`, amountCents: s.amountCents, ways: ["card", "bank", "lost"], cancelUrl: s.cancelUrl };
    const setup = this.payments.setups.find((x) => x.id === id);
    if (setup && !this.payments.methods.has(id)) return { id, title: `Save a way to pay for ${setup.orgName}`, ways: ["card", "bank"], cancelUrl: setup.cancelUrl };
    return undefined;
  }

  // Notices 1NEON didn't take. Stripe sends each again, signed afresh, until it is taken
  undelivered: object[] = [];

  private async notice(type: string, object: Record<string, unknown>) {
    await this.deliver({ id: `evt_offline_${object.id}_${type}`, type, data: { object } });
  }

  private async deliver(event: object) {
    const { body, header } = await this.payments.sign(event);
    if (!(await this.post(body, header)).ok) this.undelivered.push(event);
  }

  /** Send what wasn't taken once more */
  async sendAgain() {
    for (const event of this.undelivered.splice(0)) await this.deliver(event);
  }

  /** The person finishes the page. Returns where Stripe sends them next */
  async finish(id: string, way: Way): Promise<string | undefined> {
    const page = this.page(id);
    if (!page?.ways.includes(way)) return undefined;
    const setup = this.payments.setups.find((x) => x.id === id);
    if (setup) {
      this.payments.complete(id, way === "bank" ? "ach" : "card");
      await this.notice("setup_intent.succeeded", { object: "setup_intent", id });
      return setup.successUrl.replace("{CHECKOUT_SESSION_ID}", id);
    }
    this.payments.used.add(id);
    const s = must(this.payments.sessions.find((x) => x.id === id));
    this.payments.intents.set(`pi_${id}`, s.metadata);
    const object = this.session(id, way === "bank" ? "us_bank_account" : "card", way !== "bank");
    this.heard("checkout.session.completed", object);
    if (way !== "lost") await this.notice("checkout.session.completed", object);
    return s.successUrl;
  }

  /** A bank payment started earlier clears, or comes back unpaid */
  async settle(id: string, cleared: boolean) {
    const type = `checkout.session.async_payment_${cleared ? "succeeded" : "failed"}`;
    if (!this.waiting().some((w) => w.id === id)) return false;
    const object = this.session(id, "us_bank_account", cleared);
    this.heard(cleared ? "checkout.session.completed" : type, object);
    await this.notice(type, object);
    return true;
  }

  /** Payments taken, and what of each can still be refunded */
  refundable() {
    const back = (intent: string) => (this.payments.refunded ?? []).filter((r) => r.intent === intent && r.status !== "failed" && r.status !== "canceled").reduce((n, r) => n + r.amount, 0);
    return this.payments.heard.filter((e) => e.session?.paymentStatus === "paid").map((e) => {
      const s = must(e.session), left = s.amountTotal - back(`pi_${s.id}`);
      return { id: s.id, amountCents: left };
    }).filter((x) => x.amountCents > 0);
  }

  /** Someone at neon1 refunds in Stripe's dashboard */
  async refund(id: string, cents: number) {
    const can = this.refundable().find((x) => x.id === id);
    if (!can || !Number.isInteger(cents) || cents <= 0 || cents > can.amountCents) return false;
    const intent = `pi_${id}`, made = { id: `re_offline_${(this.payments.refunded ??= []).length + 1}`, intent, amount: cents, status: "succeeded", created: Math.floor(Date.now() / 1000), metadata: this.payments.intents.get(intent) ?? {} };
    this.payments.refunded.push(made);
    await this.notice("refund.created", { object: "refund", id: made.id, payment_intent: intent, amount: cents, status: made.status });
    return true;
  }

  /** Bank payments on their way */
  waiting() {
    return this.payments.heard.filter((e) => e.session?.paymentStatus === "unpaid" && e.type === "checkout.session.completed").map((e) => ({ id: must(e.session).id, amountCents: must(e.session).amountTotal }));
  }

  private session(id: string, method: string, paid: boolean) {
    const s = must(this.payments.sessions.find((x) => x.id === id));
    return { object: "checkout.session", id, mode: "payment", amount_total: s.amountCents, payment_status: paid ? "paid" : "unpaid", payment_intent: `pi_${id}`, payment_method_types: [method], metadata: s.metadata, created: Math.floor(Date.now() / 1000) };
  }

  // What Stripe lists when 1NEON asks it for recent payments: how each one stands now
  private heard(type: string, object: { id: string; created: number }) {
    const e = readEvent(JSON.stringify({ id: `look_${object.id}`, type, data: { object } }));
    this.payments.heard = [...this.payments.heard.filter((x) => x.session?.id !== object.id), { ...e, created: object.created } as HeardPayment];
  }
}
