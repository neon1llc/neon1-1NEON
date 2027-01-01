// apps/api/src/topups.ts - AI credit kept in step with Stripe: a paid top-up is booked, and one whose money went back loses its
// credit. Stripe's notices book most of them (settle.ts); every few minutes Stripe's own lists are read for the rest, and for refunds,
// which send no notice here. Covers top-ups made in bright before it stopped using AI credit, too. Each payment, refund, and dispute counts once.


import { dollars, type Entry } from "@neon1llc/credits";
import { bookSession } from "./lib/credits.ts";
import { isDev } from "./dev-guard.ts";
import type { Kit } from "./lib/kit.ts";
import { isSettled, settledUntil } from "./lib/orgwork.ts";
import { ConflictError } from "./store/types.ts";


type K = Pick<Kit, "repo" | "d">;

// How often Stripe's lists are read. A page opened LOOK_BACK_DAYS ago can still be clearing its bank debit, and a refund
// can fail up to 75 days after it was made (45 pending, then 30 at the bank)
const EVERY_MINUTES = 5, LOOK_BACK_DAYS = 21, REFUND_DAYS = 80;
const DAY = 86_400_000;
// The fee Stripe really kept can be known, or saved, a little after the payment is booked. It is asked for again this long
const FEE_SETTLES_MS = 3_600_000;


/** Books one Checkout session if it is paid. Safe to repeat */
export async function bookTopUp(k: K, id: string) {
  const credits = k.d.credits, paid = await credits?.checkout?.read(id);
  if (!credits || paid?.status !== "paid") return false;
  await bookSession(credits.ledger, paid.accountId, paid);
  await k.repo.table.write([{ delete: { PK: `CREDITPEND#${paid.accountId}`, SK: paid.id } }]);
  return true;
}


/** Takes back, or returns, the credit of the top-up a payment was for. The top-up is booked first, in case it never was */
async function moveCredit(k: K, intent: string, returnId: string, amountMicro: number, returned: boolean) {
  const credits = k.d.credits, topUp = await credits?.checkout?.ofIntent(intent);
  if (!credits || !topUp || !(await bookTopUp(k, topUp.id))) return undefined;
  if (!returned) return credits.ledger.takeBack(topUp.accountId, topUp.id, returnId, amountMicro);
  await credits.ledger.giveBack(topUp.accountId, topUp.id, returnId);
  return { short: 0, closed: true };
}


/** What a dispute over a top-up did to its credit, in words for neon1's alert (disputes.ts) */
export async function disputedTopUp(k: K, intent: string, disputeId: string, amountMicro: number, won: boolean) {
  const moved = await moveCredit(k, intent, disputeId, amountMicro, won);
  if (!moved) return "Its top-up can't be found, so its credit is unchanged. Check it.";
  if (won) return "Its credit counts again, less anything refunded.";
  if (moved.closed) return "The bank had already decided it for neon1, so its credit is unchanged.";
  return `Its credit was taken back.${moved.short ? ` ${dollars(moved.short)} of it was already used, and the account's next top-up covers that first.` : ""}`;
}


/** Say, once a day, that dev's Stripe key may not read refunds */
async function warnOnce(k: K, at: Date) {
  const mark = { PK: "CONFIG", SK: `REMIND#topups#refunds#${at.toISOString().slice(0, 10)}`, ttl: Math.floor(at.getTime() / 1000) + 2 * 86_400 };
  const first = await k.repo.table.write([{ put: mark, guard: { create: true } }]).then(() => true, () => false);
  if (first) console.warn(JSON.stringify({ level: "warn", message: "refunds of AI credit can't be read: the Stripe key needs Charges and Refunds: Read" }));
}


/** Books the paid top-ups Stripe lists that the ledger lacks, and moves credit for refunds made or failed since the last look */
export async function sweepTopUps(k: K, at = new Date()) {
  const credits = k.d.credits, checkout = credits?.checkout;
  if (!credits || !checkout) return undefined;
  const slot = Math.floor(at.getTime() / (EVERY_MINUTES * 60_000));
  // Each minute's run asks; a write that's refused is charged like one that lands
  if (isSettled(k.repo, `topups#${slot}`)) return { skipped: true };
  const asked = () => settledUntil(k.repo, `topups#${slot}`, Date.now() + EVERY_MINUTES * 60_000);
  try {
    await k.repo.table.write([{ put: { PK: "CONFIG", SK: `REMIND#topups#${slot}`, ttl: Math.floor(at.getTime() / 1000) + 86_400 }, guard: { create: true } }]);
  } catch (e) {
    if (e instanceof ConflictError) asked();
    return { skipped: true };
  }
  asked();
  const paid = await checkout.paid(new Date(at.getTime() - LOOK_BACK_DAYS * DAY));
  // What the ledger holds already is read once per account, so nothing recorded is asked of Stripe again
  const held = new Map<string, Promise<Map<string, Entry>>>();
  const recorded = (accountId: string) => {
    const entries = held.get(accountId) ?? credits.ledger.history(accountId).then((all) => new Map(all.map((e) => [e.id, e])));
    held.set(accountId, entries);
    return entries;
  };
  let booked = 0, moved = 0, failed = 0;
  const attempt = async (what: string, id: string, run: () => Promise<void>) => {
    try {
      await run();
    } catch (x) {
      failed++;
      console.error(JSON.stringify({ level: "error", message: `${what} not recorded`, id, error: String(x).slice(0, 200) }));
    }
  };
  for (const p of paid) {
    await attempt("AI credit top-up", p.id, async () => {
      const entries = await recorded(p.accountId), had = entries.get(`buy:${p.id}`);
      if (had && (entries.has(`fee:${p.id}`) || at.getTime() - Date.parse(had.at) > FEE_SETTLES_MS)) return;
      if (await bookTopUp(k, p.id) && !had) booked++;
    });
  }
  // Read only now, so refunds that can't be listed never keep a paid top-up from being booked
  const refunds = await checkout.refunds(new Date(at.getTime() - REFUND_DAYS * DAY)).catch(async (x) => {
    // In production a key that may not read refunds means credit is kept that shouldn't be, so it fails and alarms
    if (!isDev(k.d.cfg) || !/^stripe 403:/.test((x as Error).message)) throw x;
    await warnOnce(k, at);
    return undefined;
  });
  if (!refunds) return { booked, moved, failed, refunds: "unreadable" };
  for (const r of refunds) {
    await attempt("AI credit refund", r.id, async () => {
      const entries = await recorded(r.accountId), out = entries.get(`back:${r.id}:out`);
      // Taken once, and returned once if the refund failed. One heard of only as failed took nothing (its cash is 0)
      if (out && (!r.failed || out.ref?.cash === 0 || entries.has(`back:${r.id}:in`))) return;
      if (!(await moveCredit(k, r.intent, r.id, r.amountMicro, r.failed))) throw new Error("its top-up isn't found or paid");
      moved++;
    });
  }
  return { booked, moved, failed };
}
