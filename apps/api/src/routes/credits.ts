// apps/api/src/routes/credits.ts - Adding AI credit in 1NEON: the balance with its history, the exact price of an amount, and
// Stripe Checkout, the same flow and prices as Bright's Account page (the same @neon1llc/credits quote, one balance per account).
// A paid session is booked when the person comes back and when Stripe says so (billing.ts); either way once, by its session id.


import { z } from "zod";
import { MICRO, MIN_TOP_UP, MAX_TOP_UP, TOP_UPS, validTopUp, quote, feeFor, dollars, monthOf, DEFAULTS, type Method } from "@neon1llc/credits";
import { accountOf, bookSession } from "../lib/credits.ts";
import { body, fail, nowFor, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";


// A started session is kept until paid or expired, so a bank debit that clears days later still lands
const PENDING_DAYS = 14;
const Pay = z.strictObject({ dollars: z.number().int().refine((d) => validTopUp(d * MICRO)), method: z.enum(["card", "bank"]) });


/** One quote as the page shows it; amounts are worked out here, never taken from the page */
const shown = (want: number, m: Method) => {
  const q = quote(want, m);
  return { creditMicro: q.credit, chargeMicro: q.charge, feeMicro: q.fee, feePercent: Math.round(q.feeShare * 1000) / 10, charge: dollars(q.charge), fee: dollars(q.fee), credit: dollars(q.credit) };
};


export function creditRoutes(app: App, k: Kit) {
  const { d, repo } = k;
  const pk = (sub: string) => `CREDITPEND#${sub}`;

  // Books every session paid since the person last looked; returns how many are paid but still clearing (a bank debit)
  async function settlePending(sub: string) {
    const co = d.credits?.checkout;
    if (!co || !d.credits) return 0;
    let clearing = 0;
    for (const row of await repo.table.query(pk(sub))) {
      const session = await co.read(row.SK);
      if (!session || session.accountId !== sub || session.status === "expired") { await repo.table.write([{ delete: { PK: row.PK, SK: row.SK } }]); continue; }
      if (session.status === "processing") clearing++;
      if (session.status !== "paid") continue;
      await bookSession(d.credits.ledger, sub, session);
      await repo.table.write([{ delete: { PK: row.PK, SK: row.SK } }]);
    }
    return clearing;
  }

  app.get("/me/credits", async (c) => {
    if (!d.credits) fail(404, "not_found", "Not found.");
    const sub = accountOf(c);
    const pending = await settlePending(sub);
    const b = await d.credits.ledger.balance(sub);
    const history = (await d.credits.ledger.history(sub)).filter((e) => ["usage", "purchase", "refund", "adjustment"].includes(e.kind)).slice(0, 40)
      .map((e) => ({ id: e.id, kind: e.kind, at: e.at, micro: e.micro, bucket: e.bucket, feature: e.ref?.feature, inputTokens: e.ref?.inputTokens, outputTokens: e.ref?.outputTokens }));
    return c.json({
      month: monthOf(nowFor(c)), freeMonthlyMicro: DEFAULTS.freeMonthly, freeMicro: Math.min(b.free, b.poolLeft), paidMicro: b.paid, availableMicro: b.available, freeOpen: b.poolLeft > 0,
      topUp: d.credits.checkout ? Object.fromEntries((["card", "bank"] as const).map((m) => [m, TOP_UPS.map((want) => shown(want, m))])) : undefined,
      topUpLimits: { minDollars: MIN_TOP_UP / MICRO, maxDollars: MAX_TOP_UP / MICRO }, pending, history,
    });
  });

  // The breakdown for any whole-dollar amount, both ways to pay
  app.get("/me/credits/quote", async (c) => {
    if (!d.credits?.checkout) fail(404, "not_found", "Not found.");
    const want = Number(c.req.query("dollars"));
    if (!validTopUp(want * MICRO)) fail(400, "bad_amount", `Choose a whole number of dollars from $${MIN_TOP_UP / MICRO} to $${MAX_TOP_UP / MICRO}.`);
    return c.json({ card: shown(want * MICRO, "card"), bank: shown(want * MICRO, "bank") });
  });

  // Charge and fee are worked out here. The person comes back to their profile, where the session is booked
  app.post("/me/credits/checkout", async (c) => {
    const co = d.credits?.checkout;
    if (!co) fail(404, "not_found", "Adding credit isn't available here yet.");
    const input = await body(c, Pay);
    const sub = accountOf(c);
    const q = quote(input.dollars * MICRO, input.method);
    const back = `${k.d.cfg.publicUrl}/1NEON/me`;
    const session = await co.create({ chargeMicro: q.charge, method: q.method, accountId: sub, creditMicro: q.credit, successUrl: `${back}?credit=added#credits`, cancelUrl: `${back}#credits`, email: who(c).user.email });
    await repo.table.write([{ put: { PK: pk(sub), SK: session.id, ttl: Math.floor(Date.now() / 1000) + PENDING_DAYS * 86400 }, guard: { always: true } }]);
    return c.json({ url: session.url }, 201);
  });
}
