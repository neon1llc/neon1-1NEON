// apps/web/src/components/billing.tsx - Signing and paying in 1NEON: the signature box used by the
// agreement, approvals, and handover acceptance; the note that asks for the service agreement; how a
// price adds up and the hours logged against an estimate; and a project's invoices with Pay for the
// client and draft, issue, void, credit, and record payment for neon1.


import { tab } from "@neon1llc/ui/browser-store";
import { invoiceSum } from "../lib/invoice-sum.ts";
import { allRefunded, bankTookCents, gaveBackWhole, givenLater, handReversal, refundsOf, netCents, reversible, duesOn, firstDueOn, hourlyPhases, issuedNow, phaseFor, changesOutsidePrice as agreedOutside, phases, chargesMarkedHours, SALES_TAX_WORDS, hasPayMethod, AUTOPAY_NOTICE_DAYS, awaitsAcceptance, chargingNow, methodLabel, AGREEMENT_CHOICES, AGREEMENT_EDITION, SIGN_AUTHORITY, disputeOpen, agreementCovers, type ChoicePicks, type ChoiceValues, InvoiceFields, PaymentFields, SIGN_CONSENT, figuresOn, sendBackFor, currentDecision, depositLines, dollars, failedOn, finalLines, refundCredit, reimbursementLines, burnLine, hoursBurn, hoursRange, hoursStanding, hoursText, invoiceState, invoiceTotal, isOwnOrg, isRefund, lineCents, money, payableOn, undisputedOn, bankHeldOn, paymentPlan, priceMeaning, priceOf, received, signedNameProblem, todayIn, type BasisLine, type DocumentRecord, type InvoiceLine, type InvoiceType, type Item, type PaymentMethod, type PriceTerms, type Project, changesOutsidePrice, workLines } from "@1neon/domain";
import { approvalAmount, changeCostWords, changeLeft, unbilledChanges, isOver, stagesFor } from "@1neon/domain";
import { METHOD_WORDS, STATE_WORDS } from "../lib/invoice-words.ts";
import { lazyChunk } from "../lib/lazychunk.ts";
import { hoursRecordWords, pastHighWords } from "../lib/hours-words.ts";
import { Act } from "./act.tsx";
import { OctagonAlert, Trash2, TriangleAlert, X } from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode, useRef } from "react";
import { Link, useHref, useLocation, useSearchParams } from "react-router";
import { api, DEMO, HttpError, LIVE, NEW_TAB, send, apiOnce } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { logHours } from "../lib/work.ts";
import { useDeleteItem } from "./delete-item.ts";
import { Dialog, Money, dateLabel, useAsk, useToast } from "./ui.tsx";
import { useOrg, useSession } from "../lib/context.ts";

// Rarely needed, so it loads when it's opened
const ReversePayment = lazyChunk(() => import("./reverse-payment.tsx").then((m) => ({ default: m.ReversePayment })));


// --- Paying ---------------------------------------------------------------------------------

/**
 * Pay opens Stripe's page in this tab; without online payment, the invoice's other ways to pay stand.
 * Shared by the project's Invoices and the invoice page, so both say the same thing. Returns the Pay
 * action and, for the demo, the stand-in payment page to render beside it
 */
export function usePay(path: string): [(inv: Pick<Item, "id">) => Promise<void>, ReactNode] {
  const { org } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [demo, setDemo] = useState<DemoSession>();
  const pay = async (inv: Pick<Item, "id">) => {
    try {
      const r = await api<{ url: string }>(`${path}/invoices/${inv.id}/pay`, { method: "POST" });
      // The demo answers with its own address: no money moves, so a stand-in page opens right here
      if (r.url.startsWith("demo:")) setDemo(demoSession(r.url));
      else window.location.assign(r.url);
    } catch (e) {
      toast(e instanceof HttpError && (e.body.error === "payments_off" || e.body.error === "clearing") ? String(e.body.message) : problem(e));
      refresh();
    }
  };
  const page = DEMO ? <DemoCheckout session={demo} onClose={() => setDemo(undefined)} onPaid={() => { setDemo(undefined); toast(PAID_NOTE); refresh(); }} /> : null;
  return [pay, page];
}

// Said once a payment page hands the person back, real or stand-in
const PAID_NOTE = "Card payments show as paid in a moment. Bank payments show as started, then paid once they clear in a few business days.";


// --- The demo's stand-in for the payment page ---------------------------------------------------

/** What the demo's Checkout address carries: the session, the amount, and the invoice it pays */
type DemoSession = { id: string; amountCents: number; invoiceNumber: string; metadata: { tenantId: string; projectId: string; invoiceId: string } };

// Read the demo Checkout address back into its session
const demoSession = (url: string): DemoSession => {
  const q = new URLSearchParams(url.slice(url.indexOf("?") + 1));
  return { id: q.get("session")!, amountCents: Number(q.get("amount")), invoiceNumber: q.get("invoice")!, metadata: { tenantId: q.get("tenantId")!, projectId: q.get("projectId")!, invoiceId: q.get("invoiceId")! } };
};

/** Tell the in-browser API what a payment page would: paid, started (a bank transfer), cleared, or refused */
export async function demoPaymentEvent(s: DemoSession, what: "card" | "bank_started" | "bank_cleared" | "bank_refused") {
  const type = what === "bank_cleared" ? "checkout.session.async_payment_succeeded" : what === "bank_refused" ? "checkout.session.async_payment_failed" : "checkout.session.completed";
  const event = { id: `evt_demo_${s.id}_${what}`, type, data: { object: { object: "checkout.session", id: s.id, payment_status: what === "card" || what === "bank_cleared" ? "paid" : "unpaid", amount_total: s.amountCents, payment_method_types: [what === "card" ? "card" : "us_bank_account"], metadata: s.metadata } } };
  await send("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": "demo" }, body: JSON.stringify(event) });
}

// The stand-in's made-up banks and accounts, so the bank path looks like the real one (pick a bank,
// then an account) without a real bank's name on it
const DEMO_BANKS = [
  { name: "Sample Community Bank", accounts: [{ label: "Business checking", last4: "6789" }, { label: "Business savings", last4: "4321" }] },
  { name: "Sample Credit Union", accounts: [{ label: "Checking", last4: "1180" }] },
];
// Stripe's own published test card, offered with one tap so nobody types a real card into a demo
const TEST_CARD = { number: "4242 4242 4242 4242", expiry: "12 / 34", cvc: "123", zip: "12207" };

/** Digits only, grouped in fours as a card is printed */
const cardDigits = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
/** MM / YY as it's typed */
const expiryDigits = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d; };
/** What's wrong with the card fields, if anything, in the words a payment page would use */
function cardProblem(c: { number: string; expiry: string; cvc: string; name: string; zip: string }): string | undefined {
  if (c.number.replace(/\D/g, "").length < 15) return "Your card number is incomplete.";
  const [mm, yy] = c.expiry.split("/").map((x) => Number(x.trim()));
  if (!mm || mm > 12 || yy === undefined || Number.isNaN(yy) || c.expiry.replace(/\D/g, "").length < 4) return "Your card's expiration date is incomplete.";
  const now = new Date();
  if (2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1)) return "Your card's expiration date is in the past.";
  if (!/^\d{3,4}$/.test(c.cvc)) return "Your card's security code is incomplete.";
  if (c.name.trim().length < 2) return "Enter the name on the card.";
  if (!/^\d{5}$/.test(c.zip)) return "Your ZIP code is incomplete.";
  return undefined;
}

/**
 * The stand-in payment page, laid out as a hosted checkout is: who's being paid and how much on one
 * side; email, card or bank, and Pay on the other; a moment of processing; then a receipt with the
 * way back. It says plainly that it's a demo and no money moves, and carries no payment company's logo
 */
function DemoCheckout({ session, onClose, onPaid }: { session?: DemoSession; onClose: () => void; onPaid: () => void }) {
  const me = useSession();
  type Stage = "form" | "processing" | "done";
  const [stage, setStage] = useState<Stage>("form");
  const [method, setMethod] = useState<"card" | "bank">("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: me.user.name ?? "", zip: "" });
  const [bank, setBank] = useState<number>();
  const [account, setAccount] = useState<number>();
  const [tried, setTried] = useState(false);
  // A new session starts on a clean page
  useEffect(() => { setStage("form"); setMethod("card"); setCard({ number: "", expiry: "", cvc: "", name: me.user.name ?? "", zip: "" }); setBank(undefined); setAccount(undefined); setTried(false); }, [session?.id, me.user.name]);
  if (!session) return <Dialog open={false} onClose={onClose} label="Payment page">{null}</Dialog>;
  const amount = money(session.amountCents);
  const wrong = method === "card" ? cardProblem(card) : account === undefined ? "Choose the account to pay from." : undefined;

  // Pay: a short processing beat (as a real page takes), the payment event the in-browser API hears, then the receipt
  const pay = async () => {
    setTried(true);
    if (wrong) return;
    setStage("processing");
    await new Promise((ok) => setTimeout(ok, 1100));
    await demoPaymentEvent(session, method === "card" ? "card" : "bank_started");
    setStage("done");
  };
  const picked = bank === undefined ? undefined : DEMO_BANKS[bank];
  const chosen = picked && account !== undefined ? picked.accounts[account] : undefined;

  return (
    <Dialog open onClose={stage === "processing" ? () => undefined : stage === "done" ? onPaid : onClose} label="Payment page" className="demo-checkout">
      <p className="dc-ribbon">Demo: a stand-in for the payment page. No money moves.</p>
      <div className="dc-grid">
        {/* Who's being paid, for what, and how much */}
        <section className="dc-summary" aria-label="What you're paying">
          {stage === "form" && <button data-content="" type="button" className="dc-back linkish" onClick={onClose}>← Back to 1NEON</button>}
          <p className="dc-merchant"><span className="dc-mark" aria-hidden="true">n1</span> neon1</p>
          <p className="dc-label">Pay neon1</p>
          <p className="dc-amount">{amount}</p>
          <p className="small muted">Invoice {session.invoiceNumber}</p>
        </section>

        {/* The payment side: the form, then processing, then the receipt */}
        <section className="dc-pay" aria-live="polite">
          {stage === "form" && (
            <form onSubmit={(e) => { e.preventDefault(); void pay(); }} noValidate>
              <label htmlFor="dc-email">Email</label>
              <input id="dc-email" type="email" value={me.user.email ?? ""} readOnly />

              <p className="dc-h">Payment method</p>
              <div className="dc-methods" role="tablist" aria-label="Payment method">
                <button type="button" role="tab" aria-selected={method === "card"} className={method === "card" ? "on" : ""} onClick={() => setMethod("card")}>Card</button>
                <button type="button" role="tab" aria-selected={method === "bank"} className={method === "bank" ? "on" : ""} onClick={() => setMethod("bank")}>US bank account</button>
              </div>

              {method === "card" ? (
                <div className="dc-card">
                  <label htmlFor="dc-number">Card information</label>
                  <input id="dc-number" inputMode="numeric" autoComplete="off" placeholder="1234 1234 1234 1234" value={card.number} onChange={(e) => setCard({ ...card, number: cardDigits(e.target.value) })} />
                  <div className="dc-row">
                    <input aria-label="Expiration (MM / YY)" inputMode="numeric" autoComplete="off" placeholder="MM / YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: expiryDigits(e.target.value) })} />
                    <input aria-label="Security code (CVC)" inputMode="numeric" autoComplete="off" placeholder="CVC" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
                  </div>
                  <label htmlFor="dc-name">Name on card</label>
                  <input id="dc-name" autoComplete="off" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                  <label htmlFor="dc-zip">ZIP</label>
                  <input id="dc-zip" inputMode="numeric" autoComplete="off" placeholder="12345" value={card.zip} onChange={(e) => setCard({ ...card, zip: e.target.value.replace(/\D/g, "").slice(0, 5) })} />
                  <button data-content="" type="button" className="linkish small dc-test" onClick={() => setCard({ ...card, ...TEST_CARD })}>Fill in a test card</button>
                </div>
              ) : (
                <div className="dc-bank">
                  {/* First the bank, then one of its accounts, as a bank sign-in would list them */}
                  <p className="small muted">{picked ? `Accounts at ${picked.name}` : "Choose your bank"}</p>
                  {!picked ? (
                    <div className="dc-list">
                      {DEMO_BANKS.map((b, i) => <button key={b.name} type="button" className="dc-choice" onClick={() => { setBank(i); setAccount(undefined); }}>{b.name}</button>)}
                    </div>
                  ) : (
                    <div className="dc-list">
                      {picked.accounts.map((a, i) => (
                        <button key={a.last4} type="button" className={`dc-choice${account === i ? " on" : ""}`} aria-pressed={account === i} onClick={() => setAccount(i)}>{a.label} ••{a.last4}</button>
                      ))}
                      <button data-content="" type="button" className="linkish small" onClick={() => { setBank(undefined); setAccount(undefined); }}>Choose another bank</button>
                    </div>
                  )}
                  <p className="small muted">By paying, you authorize neon1 to debit this account once for {amount}. A bank payment takes a few business days to clear.</p>
                </div>
              )}

              {tried && wrong && <p className="small warn-text" role="alert">{wrong}</p>}
              <button type="submit" className="btn btn-primary dc-submit">Pay {amount}</button>
              <p className="small muted dc-fine">In 1NEON this is Stripe's own page, and 1NEON never sees card or bank details.</p>
            </form>
          )}

          {stage === "processing" && <div className="dc-wait" tabIndex={-1} ref={(el) => el?.focus()}><span className="dc-spin" aria-hidden="true" /><p>Processing…</p></div>}

          {stage === "done" && (
            <div className="dc-done">
              <span className="dc-tick" aria-hidden="true">✓</span>
              {method === "card" ? (
                <><h2>Paid {amount}</h2><p className="small muted">Card ending {card.number.replace(/\D/g, "").slice(-4)}. A receipt goes to {me.user.email}.</p></>
              ) : (
                <><h2>Payment started</h2><p className="small muted">{amount} from {chosen ? `${chosen.label} ••${chosen.last4}` : "your bank account"}. Your bank usually clears it in a few business days; the invoice shows it on its way until then.</p></>
              )}
              <button type="button" className="btn btn-primary" autoFocus onClick={onPaid}>Return to 1NEON</button>
            </div>
          )}
        </section>
      </div>
    </Dialog>
  );
}

/** The demo has no bank, so the visitor plays it for a transfer on its way: it clears, or is refused */
function DemoBank({ payment, onDone }: { payment: Item; onDone: () => void }) {
  const session = { id: String((payment.fields.stripe as { session?: string } | undefined)?.session ?? ""), amountCents: Number(payment.fields.amountCents), invoiceNumber: "", metadata: { tenantId: payment.tenantId, projectId: payment.projectId, invoiceId: String(payment.fields.invoiceId) } };
  if (!session.id) return null;
  const say = async (what: "bank_cleared" | "bank_refused") => {
    await demoPaymentEvent(session, what);
    onDone();
  };
  return (
    <span className="demo-bank">
      <span className="small muted">In this demo, you play the bank:</span>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void say("bank_cleared")}>Clear the payment</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void say("bank_refused")}>Refuse it</button>
    </span>
  );
}


// --- Signing ---------------------------------------------------------------------------------

/** A signature as the API takes it */
export type SignValue = { typedName: string; consent: boolean };
/** The agreement's choices (case studies, client list), every option shown with the same weight */
export function ChoiceFields({ value, onChange, id }: { value: ChoicePicks; onChange: (v: ChoicePicks) => void; id: string }) {
  return (
    <div className="agree-choices">
      {AGREEMENT_CHOICES.map((c) => (
        <fieldset key={c.id}>
          <legend>{c.question}</legend>
          {c.options.map((o) => (
            <label key={o.value} className="agree-opt">
              <input type="radio" name={`${id}-${c.id}`} value={o.value} checked={value[c.id] === o.value} required onChange={() => onChange({ ...value, [c.id]: o.value })} />
              <span><b>{o.label}</b>{o.hint && <span className="muted">. {o.hint}</span>}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}


/** What signing the agreement records besides the signature: the organization's legal name and
 * mailing address, the signer's authority, and both choices, none preselected */
export type AgreeValue = { picks: ChoicePicks; legalName: string; address: string; authority: boolean };
const emptyAgree = (orgName = ""): AgreeValue => ({ picks: {}, legalName: orgName, address: "", authority: false });
/** What is typed on the agreement. Its legal name and address come back after a reload in this tab; the choices, the authority, and the signature never do */
export function useAgree() {
  const { org } = useOrg(), userId = useSession().user.id;
  // The walkthrough neither reads nor keeps the visitor's own words
  const key = LIVE ? "" : `1neon.agree.${org.id}.${userId}`;
  const [value, setValue] = useState<AgreeValue>(() => {
    const kept = key ? tab.json<Partial<Record<"legalName" | "address", unknown>>>(key) : undefined, words = (v: unknown, otherwise: string) => (typeof v === "string" ? v : otherwise);
    return { ...emptyAgree(org.name), legalName: words(kept?.legalName, org.name), address: words(kept?.address, "") };
  });
  const change = (next: AgreeValue) => { setValue(next); if (key) tab.setJson(key, { legalName: next.legalName, address: next.address }); };
  return { value, change, signed: () => { if (key) tab.drop(key); } };
}
/** Every part filled in: both choices picked, a legal name, an address, and authority confirmed */
export const agreeReady = (v: AgreeValue) => Boolean(v.picks.caseStudies && v.picks.naming) && v.legalName.trim().length >= 2 && v.address.trim().length >= 10 && v.authority;
/** The body fields the sign route takes, from a ready value */
export const agreeBody = (v: AgreeValue) => ({ choices: v.picks as ChoiceValues, legalName: v.legalName.trim(), address: v.address.trim(), authority: v.authority });

/** The organization's legal name and address, the two choices, and the authority box */
export function AgreeFields({ value, onChange, id }: { value: AgreeValue; onChange: (v: AgreeValue) => void; id: string }) {
  return (
    <div className="agree-fields">
      <div className="agree-party">
        <label htmlFor={`${id}-legal`}>Organization's legal name</label>
        <input id={`${id}-legal`} value={value.legalName} onChange={(e) => onChange({ ...value, legalName: e.target.value })} maxLength={120} autoComplete="organization" required />
        <label htmlFor={`${id}-address`}>Mailing address</label>
        <textarea id={`${id}-address`} rows={2} value={value.address} onChange={(e) => onChange({ ...value, address: e.target.value })} maxLength={300} autoComplete="street-address" required />
      </div>
      <ChoiceFields id={`${id}-choice`} value={value.picks} onChange={(picks) => onChange({ ...value, picks })} />
      <label className="sign-consent">
        <input type="checkbox" checked={value.authority} onChange={(e) => onChange({ ...value, authority: e.target.checked })} required /> {SIGN_AUTHORITY}
      </label>
    </div>
  );
}


/** Optional words about the work, left with a handover acceptance; published only if ticked */
export function QuoteFields({ value, onChange, id }: { value: QuoteValue; onChange: (v: QuoteValue) => void; id: string }) {
  return (
    <div className="quote-fields">
      <label htmlFor={`${id}-quote`}>How did it go? (optional)</label>
      <textarea id={`${id}-quote`} value={value.text} onChange={(e) => onChange({ ...value, text: e.target.value })} maxLength={500} />
      {value.text.trim() && <label className="sign-consent"><input type="checkbox" checked={value.mayQuote} onChange={(e) => onChange({ ...value, mayQuote: e.target.checked })} /> neon1 may quote this, without our names</label>}
    </div>
  );
}
export type QuoteValue = { text: string; mayQuote: boolean };
/** The quote to send, or nothing when the box is empty */
export const quoteInput = (v: QuoteValue) => (v.text.trim() ? { text: v.text.trim(), mayQuote: v.mayQuote } : undefined);


// The signed-in person's profile name, kept where signReady can read it without a hook; SignBox sets it
let signerName: string | undefined;
/** Ready to send: the consent box ticked and a name that reads as the signer's (see signedNameProblem) */
export const signReady = (v: SignValue) => v.typedName.trim().length >= 2 && v.consent && !signedNameProblem(v.typedName, signerName);

/** Type your full name and tick the consent box; the name, as typed, is the signature */
export function SignBox({ value, onChange, id = "sign" }: { value: SignValue; onChange: (v: SignValue) => void; id?: string }) {
  const me = useSession();
  signerName = me.user.name || undefined;
  const wrong = value.typedName.trim().length >= 2 ? signedNameProblem(value.typedName, signerName) : undefined;
  return (
    <div className="sign-box">
      <label htmlFor={`${id}-name`}>Type your full name to sign</label>
      <input id={`${id}-name`} className="sign-name" value={value.typedName} onChange={(e) => onChange({ ...value, typedName: e.target.value })} maxLength={120} autoComplete="name" required placeholder={signerName} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? `${id}-wrong` : undefined} />
      {wrong && <span id={`${id}-wrong`} className="small warn-text">{wrong}</span>}
      <label className="sign-consent">
        <input type="checkbox" checked={value.consent} onChange={(e) => onChange({ ...value, consent: e.target.checked })} /> {SIGN_CONSENT}
      </label>
    </div>
  );
}

/** Has this organization signed the current edition of the service agreement? neon1's own never needs to */
export function useAgreementSigned() {
  const { org } = useOrg();
  return isOwnOrg(org.slug) || agreementCovers(org.agreements);
}

/** Before an approval: the agreement still needs signing, by an admin of the organization. The link
 * carries the page it was on, so the agreement can lead straight back once it's signed */
export function AgreementNeeded() {
  const { org, access } = useOrg();
  const me = useSession();
  const loc = useLocation();
  const to = `/o/${org.slug}/agreement?back=${encodeURIComponent(loc.pathname + "#options")}`;
  return (
    <p className="notice small agreement-needed">
      {access === "admin" && !me.operator
        ? <>Before approving, sign neon1's service agreement (edition {AGREEMENT_EDITION}). You sign it once, and it covers every project. <Link to={to}>Read and sign it</Link></>
        : <>Approving waits until an admin of {org.name} signs neon1's service agreement. <Link to={to}>Read it</Link></>}
    </p>
  );
}


// --- Prices and hours ------------------------------------------------------------------------

/** A price's terms with the hours behind it, as an option or a decision's copied terms carry them */
export type Priced = PriceTerms & { basis?: BasisLine[] };

/**
 * How a price adds up, shown wherever a price is: what kind it is and what that means for the person
 * paying, the work behind the hours, and when the money is due. Nothing shows for a price in words only
 */
export function PriceBasis({ terms, open = false }: { terms: Priced; open?: boolean }) {
  const p = priceOf(terms);
  if (!p) return null;
  const basis = terms.basis ?? [];
  const sum = basis.reduce((n, b) => n + b.hours, 0);
  return (
    <details className="basis n1-fold n1-more" open={open}>
      <summary>How this adds up</summary>
      <p className="small">{priceMeaning(p, !DEMO)}</p>
      {basis.length > 0 && (
        <table className="basis-table small">
          <caption className="sr">The work behind the hours</caption>
          <tbody>
            {basis.map((b, i) => <tr key={i}><th scope="row">{b.work}</th><td>{hoursText(b.hours)}</td></tr>)}
            <tr className="total"><th scope="row">Expected</th><td>{hoursText(sum)}</td></tr>
          </tbody>
        </table>
      )}
      {/* The range is the honest part of an estimate: say why there is one */}
      {p.kind === "estimate" && p.hoursLow !== p.hoursHigh && <p className="small muted">The range, {hoursRange(p)}, allows for what can't be known until the work starts. If it looks like going past the high end, neon1 says so before it happens, and you decide.</p>}
      <p className="basis-h">When you pay</p>
      <ul className="basis-pay small">{paymentPlan(p).map((l) => <li key={l}>{l}</li>)}</ul>
    </details>
  );
}

/** A change with what is still to bill of it: "Spanish form ($900)", or "Spanish form ($450 of $900 left)" once part is billed */
const stillOf = (c: Item, items: Item[]) => {
  const whole = (approvalAmount(c) ?? 0) * 100, left = changeLeft(c, items) ?? whole;
  return `${c.title} (${left < whole ? `${dollars(left)} of ${dollars(whole)} left` : dollars(whole)})`;
};

/** One estimate's hours: what they come to, what isn't in its price yet, and how near the high end they are. Every phase
 * says the same; `named` puts its title first when there is more than one. `items` are the phase's own, `all` the project's */
function HoursEstimate({ decision, items, all, named, projectKey, over }: { decision: Item; items: Item[]; all: Item[]; named?: boolean; projectKey?: string; over?: boolean }) {
  const { org } = useOrg();
  const me = useSession();
  const terms = (decision.fields.terms ?? {}) as Priced;
  const at = hoursStanding(terms, items);
  if (!at) return null;
  // A closed or ended project has no revised option coming
  const outside = over ? [] : changesOutsidePrice(items);
  const added = outside.filter((c) => approvalAmount(c)), unpriced = outside.filter((c) => !approvalAmount(c));
  const burn = hoursBurn(terms, items);
  const warn = burn && burnLine(burn);
  // The way forward is the existing one: a revised option, written by neon1 in Needs and approved by the client
  const revised = all.find((i) => i.kind === "option" && i.fields.revises === decision.fields.optionId && (i.status === "proposed" || (me.operator && i.status === "draft")));
  return (
    <div className="hours-at">
      <p className="small" style={{ margin: 0 }}>
        <b>{named && `${decision.title.replace(/^Approved: /, "")}: `}{hoursText(at.logged)} logged</b>{at.logged > 0 && <>{DEMO ? "" : <> at {dollars(at.price.rateCents)} an hour</>}: <b>{dollars(at.earnedCents)}</b> so far</>}. The estimate is {hoursRange(at.price)} ({dollars(at.price.lowCents)} to {dollars(at.price.highCents)}), and the total can't pass {dollars(at.price.highCents)} unless you approve a change with its price first. {SALES_TAX_WORDS}
        {at.over > 0 && <> {pastHighWords(at.over, hoursText(at.over), at.price.highCents, items)}</>}
        {at.free > 0 && <> Another {hoursText(at.free)} at no charge.</>}
      </p>
      {/* A change approved with an amount is billed at that amount, on top of the estimate. One in words only waits for a revised option */}
      {added.length > 0 && <p className="small">Approved on top of this estimate: {added.map((c) => stillOf(c, items)).join("; ")}.</p>}
      {unpriced.length > 0 && <p className="small warn-text">Not in this price yet: {unpriced.map((c) => `${c.title}${c.fields.cost ? `, ${changeCostWords({ cost: String(c.fields.cost) }, DEMO ? undefined : at.price.rateCents)}` : ""}`).join("; ")}. neon1 adds {unpriced.length > 1 ? "these" : "this"} with a revised option for you to approve.</p>}
      {warn && burn && (
        <p className={`hours-warn small ${burn.state}`}>
          {burn.state === "at" ? <OctagonAlert size={14} aria-hidden="true" /> : <TriangleAlert size={14} aria-hidden="true" />}
          <span>{warn}.</span>
          {projectKey && (me.operator ? <Link to={`/o/${org.slug}/projects/${projectKey}/needs#options`}>{revised ? "Open the revised option" : "Send a revised option"}</Link> : revised?.status === "proposed" && <Link to={`/o/${org.slug}/projects/${projectKey}/needs#options`}>Review the revised option</Link>)}
        </p>
      )}
      {/* The bar runs to the high end; the mark is the low end */}
      <div className={`hours-bar ${burn?.state ?? "ok"}`} role="img" aria-label={`${hoursText(at.logged)} of ${hoursRange(at.price)}`}>
        <i style={{ width: `${Math.min(100, (at.logged / at.price.hoursHigh) * 100)}%` }} />
        <b style={{ left: `${(at.price.hoursLow / at.price.hoursHigh) * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * Hours on an hourly estimate, under Execute: every entry neon1 logs, the running total against the
 * approved range, and what it comes to so far. The client reads it; neon1 adds entries, and an entry
 * locks once an invoice has billed it. Hidden on a fixed price, which doesn't depend on hours
 */
// Why hours are free, as the hours table says it
const FREE_WORDS = { defect: "defect fix", warranty: "warranty", goodwill: "goodwill" } as const;

export function Hours({ items, path, projectKey, over }: { items: Item[]; path: string; projectKey?: string; over?: boolean }) {
  const { org } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  // Each phase in force has its own estimate; hours count toward one of them
  const all = phases(items);
  const estimates = all.filter((x) => hoursStanding((x.decision.fields.terms ?? {}) as Priced, x.items));
  const [picked, setPhase] = useState("");
  const phase = all.length > 1 ? picked || (hourlyPhases(items).at(-1) ?? all.at(-1)!).decision.id : undefined;
  const terms = (currentDecision(items).decision?.fields.terms ?? {}) as Priced;
  const at = all.length === 1 ? hoursStanding(terms, items) : undefined;
  const hourly = estimates.length > 0;
  const entries = items.filter((i) => i.kind === "time").sort((a, b) => String(a.fields.date).localeCompare(String(b.fields.date)) || a.createdAt.localeCompare(b.createdAt));
  const [date, setDate] = useState(todayIn(org.timeZone));
  const [hours, setHours] = useState("");
  const [what, setWhat] = useState("");
  const [free, setFree] = useState<"" | keyof typeof FREE_WORDS>("");
  const [busy, setBusy] = useState(false);
  const remove = useDeleteItem(path);
  if (!hourly && !entries.length) return null;
  const n = Number(hours);
  // Quarter hours, as the API takes them
  const ready = what.trim().length >= 3 && n > 0 && n <= 24 && Number.isInteger(n * 4);
  const add = async () => {
    setBusy(true);
    try {
      await logHours(path, { what: what.trim(), date, hours: n, noCharge: free || undefined, phase });
      setHours("");
      setWhat("");
      setFree("");
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    refresh();
  };
  // The invoice is named only when its lines charge the hours marked with it
  const billedAs = (id: unknown) => {
    const on = items.find((i) => i.id === id);
    return on?.fields.number && chargesMarkedHours(on, items) ? `billed on ${String(on.fields.number)}` : "billed";
  };
  return (
    <section className="kind-group" id="hours">
      <h2 className="section-h">Hours <small>{at ? `${Number(at.logged.toFixed(2))} of ${hoursRange(at.price)}` : hoursText(entries.reduce((s, i) => s + Number(i.fields.hours || 0), 0))}</small></h2>
      {hourly
        ? estimates.map((x) => <HoursEstimate key={x.decision.id} decision={x.decision} items={x.items} all={items} named={all.length > 1} projectKey={projectKey} over={over} />)
        : <p className="small muted">{hoursRecordWords(terms, Boolean(currentDecision(items).decision))}</p>}
      {entries.length > 0 && (
        <table className="hours-table small">
          <thead><tr><th scope="col">Date</th><th scope="col">Work done</th><th scope="col" className="num">Hours</th><th scope="col"><span className="sr">Billing</span></th></tr></thead>
          <tbody>
            {entries.map((i) => (
              <tr key={i.id} id={`item-${i.id}`}>
                <td className="nowrap">{dateLabel(String(i.fields.date))}</td>
                <td>{i.title}</td>
                <td className="num">{Number(Number(i.fields.hours).toFixed(2))}</td>
                <td className="nowrap">
                  {i.fields.invoiceId ? <span className="tag">{billedAs(i.fields.invoiceId)}</span>
                    : <span className="row-end">
                      {i.fields.noCharge ? <span className="tag">no charge, {FREE_WORDS[i.fields.noCharge as keyof typeof FREE_WORDS] ?? "free"}</span> : !me.operator && hourly && <span className="muted">not billed yet</span>}
                      {/* neon1 can delete any entry no invoice holds, a mistyped no-charge one too */}
                      {me.operator && <Act icon={Trash2} label="Delete" tone="danger" title={`Delete the entry: ${i.title}`} run={() => void remove(i, "Hours entry")} />}
                    </span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!entries.length && <p className="small muted">No hours logged yet.</p>}
      {/* neon1 logs its own hours; the client only reads them */}
      {me.operator && hourly && (
        <form className="hours-add" onSubmit={(e) => { e.preventDefault(); if (ready && !busy) void add(); }}>
          <div><label htmlFor="hours-date">Date</label><input id="hours-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></div>
          <div><label htmlFor="hours-n">Hours</label><input id="hours-n" type="number" min={0.25} max={24} step={0.25} value={hours} onChange={(e) => setHours(e.target.value)} required /></div>
          <div><label htmlFor="hours-free">Charge</label><select id="hours-free" value={free} onChange={(e) => setFree(e.target.value as typeof free)}><option value="">Billable</option>{(Object.keys(FREE_WORDS) as (keyof typeof FREE_WORDS)[]).map((k) => <option key={k} value={k}>No charge: {FREE_WORDS[k]}</option>)}</select></div>
          {all.length > 1 && <div><label htmlFor="hours-phase">Piece of work</label><select id="hours-phase" value={phase} onChange={(e) => setPhase(e.target.value)}>{all.map((x) => <option key={x.decision.id} value={x.decision.id}>{x.decision.title.replace(/^Approved: /, "")}</option>)}</select></div>}
          <div className="grow"><label htmlFor="hours-what">Work done</label><input id="hours-what" value={what} onChange={(e) => setWhat(e.target.value)} maxLength={200} placeholder="e.g. Matched stock counts" required /></div>
          <button className="btn btn-ghost" disabled={!ready || busy}>Log hours</button>
        </form>
      )}
    </section>
  );
}


// --- Invoices ----------------------------------------------------------------------------------

// Invoice types, states and payment methods in words
const TYPE_WORDS: Record<InvoiceType, string> = { deposit: "Deposit", progress: "Progress", final: "Final", reimbursement: "Purchases at cost", retainer: "Care plan", credit: "Credit" };
// The same, named as the thing "Issue this ...?" asks about
const ISSUE_WORDS: Record<InvoiceType, string> = { deposit: "deposit invoice", progress: "progress invoice", final: "final invoice", reimbursement: "invoice for purchases at cost", retainer: "care plan invoice", credit: "credit" };

/** Dollars typed by a person ("1,250.50") as cents, or undefined when it isn't an amount */
const centsOf = (s: string, signed = false) => {
  const n = Number(s.replace(/[$,\s]/g, ""));
  return s.trim() && Number.isFinite(n) && (n > 0 || (signed && n < 0)) ? Math.round(n * 100) : undefined;
};

/**
 * A project's invoices in Execute: every issued invoice with what's left to pay and Pay for the client;
 * for neon1, the drafts too, with issue, void, credit, and payments received by hand
 */
export function Invoices({ items, docs, path, project }: { items: Item[]; docs: DocumentRecord[]; path: string; project: Project }) {
  const { org } = useOrg();
  const me = useSession();
  const toast = useToast();
  const ask = useAsk();
  const refresh = useRefresh(org.id);
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState<Item>();
  const [sending, setSending] = useState<Item>();
  const [voiding, setVoiding] = useState<Item>();
  const [reversing, setReversing] = useState<Item>();
  const invoices = items.filter((i) => i.kind === "invoice").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const today = todayIn(org.timeZone);
  // Changes approved on top of the price that no issued invoice names. Nothing adds their lines by itself, so neon1 is
  // told here and again before issuing a final. Estimates say it beside their hours (HoursEstimate)
  // while the work goes on. A project that closed can still have one to bill; one that ended early billed what it came to
  const over = isOver(project, stagesFor(org, project));
  const outside = over && project.ended ? [] : phases(items).filter((x) => over || !hoursStanding((x.decision.fields.terms ?? {}) as Priced, x.items)).flatMap((x) => unbilledChanges(x.items)).filter((c) => !over || approvalAmount(c));
  const wordsOnly = outside.filter((c) => !approvalAmount(c)), priced = outside.filter((c) => approvalAmount(c));
  const withSums = (list: Item[], from = items) => list.map((c) => stillOf(c, from)).join("; ");

  // Back from Stripe: say what happens next, once
  useEffect(() => {
    if (!params.get("paid")) return;
    toast(PAID_NOTE);
    params.delete("paid");
    setParams(params, { replace: true });
  }, [params, setParams, toast]);

  // What is being sent now: a second press of the same button never sends a second charge
  const acting = useRef(new Set<string>());
  const act = async (url: string, body: unknown, done: string): Promise<boolean> => {
    if (acting.current.has(url)) return false;
    acting.current.add(url);
    let ok = true;
    try {
      const r = await api<{ result?: string }>(url, { method: "POST", body });
      // A charge that found nothing to take: the client just paid, or what's left is disputed or on its way
      toast(r?.result === "waiting" ? "Not charged: a payment is on its way, or what's left is in dispute." : r?.result === "error" ? "Stripe didn't answer. 1NEON checks and tries again within working hours." : done);
    } catch (e) {
      toast(problem(e));
      ok = false;
    }
    acting.current.delete(url);
    refresh();
    return ok;
  };
  // A draft asks for nothing yet, so it can go; a card hold it carries is freed
  const drop = async (inv: Item) => {
    if (!(await ask({ title: `Delete this ${TYPE_WORDS[InvoiceFields.parse(inv.fields).type].toLowerCase()} draft?`, body: "The client never saw it. You can make a new one.", yes: "Delete", danger: true }))) return;
    try {
      await api(`${path}/items/${inv.id}?version=${inv.version}`, { method: "DELETE" });
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  const [pay, payPage] = usePay(path);
  // Issuing asks the client for money and tells them, and an issued invoice can't be edited. So it asks first, and
  // names what this project has already invoiced: a deposit typed by hand leaves the drafted one still waiting
  const issue = async (inv: Item) => {
    const f = InvoiceFields.parse(inv.fields);
    const credit = f.type === "credit";
    const what = credit ? (isRefund(inv, items) ? "refund" : "discount") : ISSUE_WORDS[f.type];
    const before = credit ? [] : invoices.filter((i) => (i.status === "issued" || i.status === "paid") && i.fields.type !== "credit");
    const named = before.slice(0, 3).map((i) => { const x = InvoiceFields.parse(i.fields); return `${x.number}, ${TYPE_WORDS[x.type].toLowerCase()} ${money(invoiceTotal(x))}, ${STATE_WORDS[invoiceState(i, items, today)]}`; });
    const already = before.length ? ` Already invoiced here: ${named.join("; ")}${before.length > 3 ? `; and ${before.length - 3} more` : ""}.` : "";
    const off = f.lines.flatMap((l) => (l.off ? [` "${l.text}" ${l.off === "billed" ? "takes off earlier billing" : "is a discount"}.`] : [])).join("");
    // What approved changes would still have to be billed for, with this final issued as it is
    const then = items.map((i) => (i.id === inv.id ? { ...i, status: "issued", fields: { ...i.fields, lines: workLines({ id: inv.id, createdAt: inv.createdAt, fields: f }, items).lines, issuedAt: new Date().toISOString(), changesApart: true } } : i));
    const left = f.type === "final" ? unbilledChanges(phaseFor(inv, then)?.items ?? then) : [];
    const sums = left.filter((c) => approvalAmount(c)), words = left.filter((c) => !approvalAmount(c));
    const missing = (sums.length ? ` Approved on top of the price and not billed here: ${withSums(sums, then)}. To bill it now, delete this draft and make a new one with a line titled for it.` : "")
      + (words.length ? ` ${words.map((c) => `${c.title}, ${String(c.fields.cost)},`).join(" ")} has no price in numbers yet and needs a revised option.` : "");
    const told = own ? "It opens to pay." : credit ? `${org.name} is told.` : `${org.name} is told and can pay it.`;
    if (!(await ask({ title: `Issue this ${what} for ${money(Math.abs(invoiceTotal(f)))}?`, body: `${told}${credit ? "" : " Once issued it can't be edited, only voided."}${off}${already}${missing}`, yes: "Issue" }))) return;
    await act(`${path}/invoices/${inv.id}/issue`, { version: inv.version }, own ? (credit ? "Issued." : "Issued. It's open to pay now.") : credit ? "Issued. The client is told." : "Issued. The client is told and can pay it now.");
  };
  // neon1's own organization is its own client: there neon1 pays like any client would
  const own = isOwnOrg(org.slug);
  // The invoice's page, where the client reads it and pays: a link neon1 can send by text or email
  const root = useHref("/").replace(/\/$/, "");
  const copyLink = async (inv: Item) => {
    const url = `${location.origin}${root}/o/${org.slug}/projects/${project.key}/invoices/${inv.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Copied. The client opens it, signed in, and pays with Pay.");
    } catch {
      toast(url);
    }
  };
  const sum = invoiceSum(items);
  if (!invoices.length && !me.operator) return null;
  return (
    <section className="kind-group" id="billing">
      <h2 className="section-h">Invoices <small>{invoices.length}</small></h2>
      {wordsOnly.length > 0 && <p className="small warn-text">Not on any invoice yet: {wordsOnly.map((c) => `${c.title}, ${String(c.fields.cost)}`).join("; ")}. neon1 adds {wordsOnly.length > 1 ? "these" : "this"} with a revised option for you to approve. {me.operator && <Link to={`/o/${org.slug}/projects/${project.key}/needs#options`}>Open options</Link>}</p>}
      {me.operator && priced.length > 0 && <p className="small warn-text">Approved and not on an issued invoice: {withSums(priced)}. Give {priced.length > 1 ? "each" : "it"} a line with its title when you make the invoice that bills it.</p>}
      {/* With more than one invoice, what they come to together: the same figures the rows below show */}
      {sum.count > 1 && <p className="small muted">{[`${money(sum.invoiced)} invoiced`, `${money(sum.settled)} paid or credited`, sum.held > 0 && `${money(sum.held)} in dispute, held`, `${money(sum.owed)} owed`].filter(Boolean).join(" · ")}</p>}
      {invoices.map((inv) => {
        const f = InvoiceFields.parse(inv.fields);
        const state = invoiceState(inv, items, today);
        const fig = figuresOn(inv, items);
        // A disputed part is held, not owed: the invoice says total, held and balance, and only the balance can be overdue
        const split = fig.held > 0 || (fig.balance > 0 && fig.balance < fig.total);
        // Money received, bank transfers still clearing, and what's left to pay once those are counted
        const on = items.filter((i) => i.kind === "payment" && i.fields.invoiceId === inv.id);
        // On a credit: what still has to go back to the client for it
        const owedBack = sendBackFor(inv, items);
        const paidOn = on.filter(received).map((i) => PaymentFields.parse(i.fields));
        const clearing = on.filter((i) => i.status === "pending");
        const payable = payableOn(inv, items);
        const bankHeld = bankHeldOn(inv, items);
        const takenBack = on.reduce((s, i) => s + bankTookCents(i), 0);
        // A disputed part waits for its answer, so Pay asks only for the rest
        const due = undisputedOn(inv, items);
        const dues = duesOn(inv, items), dueDate = firstDueOn(inv, items);
        // neon1's charge shows its day first: one not scheduled before, or what was disputed or reversed and isn't due yet
        const notice = !f.autopay || f.autopay.status === "off" || f.autopay.held || dues.some((x) => givenLater(x) && (x.due ?? "") > todayIn(org.timeZone));
        const failed = failedOn(inv, items);
        // Until the charge answers, nothing else can settle it
        const charging = chargingNow(inv, new Date().toISOString());
        return (
          <div key={inv.id} className={`item invoice-row is-${state}`} id={`item-${inv.id}`}>
            <div>
              <div className="invoice-head">
                <Link className="title" to={`/o/${org.slug}/projects/${project.key}/invoices/${inv.id}`} {...NEW_TAB}>{f.number ?? `${TYPE_WORDS[f.type]} draft`}</Link>
                <span className="tag">{f.type === "credit" ? (isRefund(inv, items) ? "Refund" : "Discount") : TYPE_WORDS[f.type]}</span>
                <span className={`tag${state === "overdue" ? " warn" : state === "paid" ? " client" : ""}`}>{STATE_WORDS[state]}</span>{disputeOpen(inv) && <span className="tag warn">disputed</span>}
              </div>
              <div className="purchase-meta">
                <span>{money(fig.total)}{split ? " total" : ""}</span>
                {fig.held > 0 && <span>{money(fig.held)} in dispute, held</span>}
                {bankHeld > 0 && <span>{money(bankHeld)} disputed with the bank</span>}
                {takenBack > 0 && <span>{money(takenBack)} taken back by the bank</span>}
                {split && fig.balance > 0 && <span>{money(fig.balance)} balance due</span>}
                {dueDate && state !== "paid" && state !== "refunded" && state !== "credited" && state !== "void" && state !== "credit" && !(fig.held > 0 && fig.balance === 0) && <span className="muted">due {dateLabel(dueDate)}{dues.slice(1).map((x) => `, ${money(x.cents)} of it ${dateLabel(x.due)}`)}</span>}
                {paidOn.map((x, i) => { const r = handReversal({ fields: x }); return <span key={i} className="muted">{money(x.amountCents)} by {METHOD_WORDS[x.method]}, {dateLabel(x.receivedAt)}{r && `, reversed ${dateLabel(r.at)}: ${r.hand?.note}`}{refundsOf({ fields: x }).map((b) => `, ${money(b.cents)} ${b.state === "pending" ? "being refunded since" : "refunded"} ${dateLabel(b.at)}`)}</span>; })}
                {clearing.map((x) => <span key={x.id} className="muted">{money(Number(x.fields.amountCents))} bank payment started {dateLabel(String(x.fields.receivedAt))}; it clears in a few business days</span>)}
                {failed && <span className="warn-text">{failed.method === "card" ? `the charge of ${money(failed.amountCents)} on ${dateLabel(failed.receivedAt)}` : `the bank payment of ${money(failed.amountCents)} started ${dateLabel(failed.receivedAt)}`} didn't go through{f.autopay?.last?.reason ? `: ${f.autopay.last.reason.toLowerCase()}` : ""}</span>}
                {f.hold?.status === "held" && inv.status === "draft" && <span className="muted">{money(f.hold.amountCents)} held on {f.hold.method}; issuing charges it</span>}
                {f.autopay?.status !== "charging" && inv.status === "issued" && due > 0 && hasPayMethod(org) && awaitsAcceptance(project, items, f.type, inv) && <span className="muted">not charged automatically until the work is accepted</span>}
                {f.autopay?.status === "scheduled" && f.autopay.held && inv.status === "issued" && <span className="muted">not charged on its day; {me.operator ? "charge it to set a new day" : "neon1 sets a new day, with notice"}</span>}
                {f.autopay?.status === "scheduled" && !f.autopay.held && inv.status === "issued" && !awaitsAcceptance(project, items, f.type, inv) && <span>{f.autopay.tries ? "tried again" : "charged"} to {f.autopay.method} on {dateLabel(f.autopay.on)}</span>}
                {charging && <span>being charged to {f.autopay!.method} now</span>}
                {f.autopay?.status === "charging" && !charging && inv.status === "issued" && <span>the charge to {f.autopay.method} isn't confirmed; it's checked, and tried again if it didn't go through</span>}
                {f.autopay?.status === "off" && f.autopay.off?.why === "another_way" && inv.status === "issued" && <span className="muted">paying another way</span>}
                {f.voided && <span className="muted">voided: {f.voided.reason}</span>}
                {f.sent && <span className="muted">{money(f.sent.cents)} sent back by {METHOD_WORDS[f.sent.method]}, {dateLabel(f.sent.on)}</span>}
                {me.operator && owedBack > 0 && <span className="warn-text">{money(owedBack)} to send back</span>}
              </div>
              <div className="line" style={{ marginTop: "var(--sp-1)" }}>
                {/* The client pays what's left; neon1 manages its drafts and records what arrives */}
                {due > 0 && !charging && (!me.operator || own) && <button className="btn btn-primary btn-sm" onClick={() => void pay(inv)}>{failed ? "Pay again: " : "Pay "}{money(due)}</button>}
                {/* neon1 in a client's organization: the client pays from here; neon1 can send them the page */}
                {due > 0 && !charging && me.operator && !own && <button className="btn btn-ghost btn-sm" onClick={() => void copyLink(inv)}>Copy the pay link</button>}
                {/* Before its day, the client can pay this one another way instead of the saved method */}
                {(f.autopay?.status === "scheduled" || f.autopay?.status === "charging") && !charging && inv.status === "issued" && (!me.operator || own) && <button className="btn btn-ghost btn-sm" onClick={() => void act(`${path}/invoices/${inv.id}/autopay/off`, {}, "It won't be charged. The invoice shows when it's due.")}>Pay another way</button>}
                {/* neon1 charges the saved method now: an invoice from before it was saved, or after a declined card was replaced */}
                {me.operator && !own && org.payMethod && inv.status === "issued" && due > 0 && f.type !== "deposit" && f.type !== "credit" && !awaitsAcceptance(project, items, f.type, inv) && f.autopay?.off?.why !== "another_way" && !charging && (f.autopay?.held || !["scheduled", "started"].includes(f.autopay?.status ?? "")) && !(f.autopay?.status === "failed" && f.autopay.pm === org.payMethod.id) && <button className="btn btn-ghost btn-sm" onClick={() => void act(`${path}/invoices/${inv.id}/autopay/charge`, {}, notice ? "Scheduled, and the client is told. The invoice shows the day." : "Charge sent. The invoice shows how it went.")}>Charge {methodLabel(org.payMethod)}{notice && ` in ${AUTOPAY_NOTICE_DAYS} business days`}</button>}
                {/* The demo has no bank, so the visitor plays it: the transfer clears, or is refused */}
                {DEMO && clearing.map((x) => <DemoBank key={x.id} payment={x} onDone={refresh} />)}
                {me.operator && inv.status === "draft" && <button className="btn btn-primary btn-sm" onClick={() => void issue(inv)}>Issue</button>}
                {me.operator && inv.status === "draft" && <button className="btn btn-ghost btn-sm" onClick={() => void drop(inv)}>Delete</button>}
                {me.operator && owedBack > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setSending(inv)}>Record money sent</button>}
                {me.operator && payable > 0 && !charging && <button className="btn btn-ghost btn-sm" onClick={() => setPaying(inv)}>Record a payment</button>}
                {me.operator && !charging && inv.status !== "void" && on.some(reversible) && <button className="btn btn-ghost btn-sm" onClick={() => setReversing(inv)}>Reverse a payment</button>}
                {me.operator && (inv.status === "issued" || (inv.status === "paid" && allRefunded(inv, items))) && !charging && paidOn.every((x) => gaveBackWhole({ fields: x })) && !items.some((i) => i.fields.appliesTo === inv.id && i.status !== "void" && i.fields.sent) && !clearing.length && f.type !== "credit" && <button className="btn btn-ghost btn-sm" onClick={() => setVoiding(inv)}>Void</button>}
              </div>
            </div>
          </div>
        );
      })}
      {me.operator && <div className="actions" style={{ marginTop: "var(--sp-2)" }}><button className="btn btn-ghost btn-sm" onClick={() => setCreating(true)}>New invoice</button></div>}
      <NewInvoice open={creating} onClose={() => setCreating(false)} path={path} items={items} docs={docs} issued={invoices.filter((i) => i.status === "issued" || i.status === "paid")} />
      <RecordPayment invoice={paying} items={items} onClose={() => setPaying(undefined)} onSave={(body) => { void act(`${path}/invoices/${paying!.id}/payments`, body, "Payment recorded.").then((ok) => { if (ok) setPaying(undefined); }); }} />
      {payPage}
      <Dialog open={Boolean(sending)} onClose={() => setSending(undefined)} label="Record money sent">
        <SentForm cents={sending ? sendBackFor(items.find((i) => i.id === sending.id) ?? sending, items) : 0} paidBy={sending ? paidBy(sending, items) : undefined} onCancel={() => setSending(undefined)} onSave={(body) => { const credit = sending!; void act(`${path}/invoices/${credit.id}/sent`, { ...body, version: (items.find((i) => i.id === credit.id) ?? credit).version }, "Recorded.").then((ok) => { if (ok) setSending(undefined); }); }} />
      </Dialog>
      <Dialog open={Boolean(reversing)} onClose={() => setReversing(undefined)} label="Reverse a payment" title={`Reverse a payment on ${String(reversing?.fields.number ?? "")}`} settingsHeader protectDraft>
        {reversing && <Suspense fallback={<p className="helper" role="status">Opening…</p>}>
          <ReversePayment invoice={items.find((i) => i.id === reversing.id) ?? reversing} items={items} project={project} onCancel={() => setReversing(undefined)} onReverse={(payment, reason, why) => { void act(`${path}/invoices/${reversing.id}/payments/${payment.id}/reverse`, { version: payment.version, reason, why }, "Reversed. Both stay on record.").then((ok) => { if (ok) setReversing(undefined); }); }} />
        </Suspense>}
      </Dialog>
      <Dialog open={Boolean(voiding)} onClose={() => setVoiding(undefined)} label="Void invoice" title={`Void ${String(voiding?.fields.number ?? "this invoice")}?`} settingsHeader protectDraft>
        <VoidForm onCancel={() => setVoiding(undefined)} onVoid={(reason) => { const inv = voiding!; void act(`${path}/invoices/${inv.id}/void`, { version: (items.find((i) => i.id === inv.id) ?? inv).version, reason }, "Voided. It stays on record, marked void.").then((ok) => { if (ok) setVoiding(undefined); }); }} />
      </Dialog>
    </section>
  );
}

/** The method the client paid the credited invoice with, when every payment on it used the same one */
function paidBy(credit: Item, items: Item[]): PaymentMethod | undefined {
  const on = InvoiceFields.parse(credit.fields).appliesTo;
  const used = new Set(items.filter((i) => i.kind === "payment" && i.fields.invoiceId === on && received(i) && netCents(i) > 0).map((i) => PaymentFields.parse(i.fields).method));
  return used.size === 1 ? [...used][0] : undefined;
}

/** How and when neon1 sent a credit's money back */
function SentForm({ cents, paidBy, onSave, onCancel }: { cents: number; paidBy?: PaymentMethod; onSave: (body: { method: PaymentMethod; ref: string; sentOn: string; cents: number }) => void; onCancel: () => void }) {
  const { org } = useOrg();
  const [method, setMethod] = useState<PaymentMethod | "">(paidBy ?? "");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(todayIn(org.timeZone));
  return (
    <form className="stack-form" onSubmit={(e) => { e.preventDefault(); if (method && cents > 0) onSave({ method, ref: ref.trim(), sentOn: on, cents }); }}>
      <h2>Record money sent</h2>
      <p className="small muted">{cents > 0 ? `${money(cents)} goes back for this credit.` : "Nothing has to be sent back for this credit now."}</p>
      <label htmlFor="sent-method">How it was sent</label>
      <select id="sent-method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} required>
        {!paidBy && <option value="" disabled>Choose one</option>}
        {(Object.keys(METHOD_WORDS) as PaymentMethod[]).map((m) => <option key={m} value={m}>{METHOD_WORDS[m].charAt(0).toUpperCase() + METHOD_WORDS[m].slice(1)}</option>)}
      </select>
      <label htmlFor="sent-ref">Reference (optional)</label>
      <input id="sent-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={120} />
      <label htmlFor="sent-on">Sent on</label>
      <input id="sent-on" type="date" value={on} onChange={(e) => setOn(e.target.value)} required style={{ maxWidth: "13.75rem" }} />
      <div className="actions"><button className="btn btn-primary" disabled={!method || cents <= 0}>Record</button><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

/** Why an invoice is void, in a sentence the client will read */
function VoidForm({ onVoid, onCancel }: { onVoid: (reason: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState("");
  return (
    <form className="stack-form" onSubmit={(e) => { e.preventDefault(); onVoid(reason.trim()); }}>
      <p className="small muted">It stays on record, marked void, with your reason. Nobody can pay it afterwards.</p>
      <fieldset><legend>Invoice</legend><label htmlFor="void-reason">Reason</label>
        <input id="void-reason" value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={500} required />
      </fieldset>
      <div className="actions"><button className="btn btn-primary" disabled={reason.trim().length < 3}>Void it</button><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

/** A payment that arrived by check, Zelle, or wire (or one Stripe didn't report) */
function RecordPayment({ invoice, items, onClose, onSave }: { invoice?: Item; items: Item[]; onClose: () => void; onSave: (body: unknown) => void }) {
  const { org } = useOrg();
  // What can still be recorded: the undisputed balance, less a bank payment on its way
  const left = invoice ? undisputedOn(invoice, items) : 0;
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("check");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(todayIn(org.timeZone));
  // Each opening starts clean, from what's owed then. An amount being entered never changes by itself: after an answer that
  // was lost, a second press must send the same payment
  useEffect(() => { setMethod("check"); setRef(""); setOn(todayIn(org.timeZone)); if (invoice) setAmount((left / 100).toFixed(2)); }, [invoice?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const cents = centsOf(amount);
  return (
    <Dialog open={Boolean(invoice)} onClose={onClose} label="Record a payment" title={`Record a payment on ${String(invoice?.fields.number ?? "")}`} settingsHeader protectDraft>
      <form className="stack-form" onSubmit={(e) => { e.preventDefault(); if (cents) onSave({ amountCents: cents, method, ref: ref.trim(), receivedAt: on }); }}>
        <p className="small muted">{money(left)} is owed.</p>
        {invoice && figuresOn(invoice, items).held > 0 && <p className="small muted">{money(figuresOn(invoice, items).held)} is in dispute and held.</p>}
        <fieldset><legend>Payment</legend>
          <label htmlFor="pay-amount">Amount</label>
          <Money id="pay-amount" value={amount} onChange={setAmount} required style={{ maxWidth: "13.75rem" }} />
          <label htmlFor="pay-method">How it arrived</label>
          <select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            {(Object.keys(METHOD_WORDS) as PaymentMethod[]).map((m) => <option key={m} value={m}>{METHOD_WORDS[m].charAt(0).toUpperCase() + METHOD_WORDS[m].slice(1)}</option>)}
          </select>
          <label htmlFor="pay-ref">Reference (optional)</label>
          <input id="pay-ref" value={ref} onChange={(e) => setRef(e.target.value)} maxLength={120} />
          <label htmlFor="pay-on">Received on</label>
          <input id="pay-on" type="date" value={on} onChange={(e) => setOn(e.target.value)} required style={{ maxWidth: "13.75rem" }} />
        </fieldset>
        <div className="actions"><button className="btn btn-primary" disabled={!cents || cents > left}>Record {cents ? money(cents) : ""}</button>{cents !== undefined && cents > left && <span className="small warn-text">That's more than the {money(left)} owed.</span>}<button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}

/** neon1 drafts an invoice: 1NEON fills in the lines it would suggest for a deposit, the final balance,
 * or purchases at cost, and every line stays editable: change an amount, reword it, or add your own */
function NewInvoice({ open, onClose, path, items, docs, issued }: { open: boolean; onClose: () => void; path: string; items: Item[]; docs: DocumentRecord[]; issued: Item[] }) {
  const { org } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [type, setType] = useState<InvoiceType>("deposit");
  const [lines, setLines] = useState<{ text: string; amount: string; ref?: string; off?: InvoiceLine["off"] }[]>([]);
  const [appliesTo, setAppliesTo] = useState("");
  // Discount or refund is neon1's to say, so neither is picked until they do
  const [refund, setRefund] = useState<boolean>();
  // The lines a refund filled in, to tell them from ones typed since
  const [filled, setFilled] = useState("");
  const [terms, setTerms] = useState("15");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // What 1NEON suggests for this kind of invoice, from the decision in force or neon1's receipts
  // With more than one phase in force, each is invoiced on its own
  const all = phases(items);
  const [phase, setPhase] = useState("");
  // A credit's phase is its invoice's. Before one is chosen, the phase that money is owed back on
  const reduced = type === "credit" ? items.find((i) => i.id === appliesTo) : undefined;
  const d = type === "credit" ? (reduced ? phaseFor(reduced, items) : all.find((x) => refundCredit(x.decision, items)))?.decision ?? currentDecision(items).decision : all.find((x) => x.decision.id === phase)?.decision ?? currentDecision(items).decision;
  const phased = all.length > 1 && type !== "reimbursement" && type !== "retainer" && type !== "credit";
  // Agreed changes with an amount that no invoice bills yet, one press each, so the line stays tied to its change
  const drafted = items.filter((i) => i.kind === "invoice" && i.status === "draft").flatMap((i) => InvoiceFields.parse(i.fields).lines);
  const agreed = type === "final" || type === "progress" ? agreedOutside(all.find((x) => x.decision.id === d?.id)?.items ?? items).filter((c) => approvalAmount(c) && ![...lines, ...drafted].some((l) => l.ref === c.id)) : [];
  // The invoices standing issued when the lines were filled in. One voided while the form is open was still taken off
  const [saw, setSaw] = useState<string[]>([]);
  const suggest = (t: InvoiceType) => {
    const out = t === "deposit" ? (d ? depositLines(d, undefined, items) : []) : t === "final" || t === "progress" ? (d ? finalLines(d, items) : []) : t === "reimbursement" ? reimbursementLines(items, docs) : [];
    return out.map((l) => ({ text: l.text, amount: (lineCents(l) / 100).toFixed(2), ref: l.ref }));
  };
  // Each time the form opens, or the kind changes, it starts from the suggestion (or one empty line)
  useEffect(() => {
    if (!open) return;
    setRefund(undefined);
    setFilled("");
    setAppliesTo("");
    const s = suggest(type);
    setLines(s.length ? s : [{ text: "", amount: "" }]);
    setSaw(issuedNow(items));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, type, type === "credit" ? "" : d?.id]);
  // One issued while the form is open may be taken off by hand, so it joins the list; the lines stay as typed
  const standing = issuedNow(items).join();
  useEffect(() => {
    if (open) setSaw((was) => issuedNow(items, was));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standing]);
  // Money 1NEON finds owed back, and on which invoice
  const back = type === "credit" && d ? refundCredit(d, items) : undefined;
  const owed = back?.lines.reduce((n, l) => n + lineCents(l), 0) ?? 0;
  // Lines neon1 typed stay, whatever is picked above them
  const untouched = !lines.some((l) => l.text.trim() || l.amount.trim()) || JSON.stringify(lines) === filled;
  const fill = (of: typeof back) => {
    const next = of ? of.lines.map((l) => ({ text: l.text, amount: (lineCents(l) / 100).toFixed(2), ref: l.ref })) : [{ text: "", amount: "" }];
    setLines(next);
    setFilled(of ? JSON.stringify(next) : "");
  };
  // Refund fills in what's owed back; Discount starts from an empty line, since it is new money off
  const kind = (asRefund: boolean) => {
    setRefund(asRefund);
    if (!untouched) return;
    const on = asRefund && back && (!appliesTo || appliesTo === back.appliesTo) ? back : undefined;
    if (on) setAppliesTo(on.appliesTo);
    fill(on);
  };
  // Another invoice to reduce: what 1NEON filled in for money owed back holds only on the invoice it was for
  const reduce = (id: string) => {
    setAppliesTo(id);
    const on = items.find((i) => i.id === id), of = on && phaseFor(on, items)?.decision;
    if (all.length < 2 || !of || of.id === d?.id) return;
    const owes = refundCredit(of, items);
    if (refund && untouched) fill(owes?.appliesTo === id ? owes : undefined);
  };
  // Money typed off once something was billed: neon1 says what it is, since its words can't be relied on
  const asksOff = (l: (typeof lines)[number]) => Boolean(standing) && !l.ref && (type === "deposit" || type === "progress" || type === "final") && (centsOf(l.amount, true) ?? 0) < 0;
  const change = (i: number, to: Partial<(typeof lines)[number]>) => setLines(lines.map((x, j) => (j === i ? { ...x, ...to } : x)));
  // A line with an amount but no words is named for the kind of invoice, so it's never dropped
  const typed: InvoiceLine[] = lines.flatMap((l) => {
    const cents = centsOf(l.amount, true);
    if (cents === undefined) return [];
    return [{ text: (l.text.trim() || TYPE_WORDS[type]).slice(0, 200), qty: 1, unitCents: cents, ref: l.ref, off: asksOff(l) ? l.off : undefined }];
  });
  const total = typed.reduce((n, l) => n + l.unitCents, 0);
  const unread = lines.filter((l) => l.amount.trim() && centsOf(l.amount, true) === undefined).length;
  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await apiOnce(`${path}/invoices`, { type, decisionId: phased ? d?.id : undefined, lines: typed.length ? typed : undefined, sawIssued: typed.length && (type === "final" || type === "progress") ? saw : undefined, appliesTo: type === "credit" ? appliesTo : undefined, refund: type === "credit" ? refund : undefined, termsDays: Number(terms), note: note.trim() });
      toast("Draft saved. Check it, then Issue.");
      setNote("");
      onClose();
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    refresh();
  };
  const ready = typed.length > 0 && total > 0 && !unread && (type !== "credit" || (Boolean(appliesTo) && refund !== undefined));
  return (
    <Dialog open={open} onClose={onClose} label="New invoice" title="New invoice" settingsHeader protectDraft>
      <form className="stack-form" onSubmit={(e) => { e.preventDefault(); if (ready) void save(); }}>
        <fieldset><legend>Invoice</legend>
          <label htmlFor="inv-type">What it's for</label>
          <select id="inv-type" value={type} onChange={(e) => setType(e.target.value as InvoiceType)}>
            {(Object.keys(TYPE_WORDS) as InvoiceType[]).map((t) => <option key={t} value={t}>{TYPE_WORDS[t]}</option>)}
          </select>
          {phased && (
            <>
              <label htmlFor="inv-phase">Piece of work</label>
              <select id="inv-phase" value={d?.id} onChange={(e) => setPhase(e.target.value)}>{all.map((x) => <option key={x.decision.id} value={x.decision.id}>{x.decision.title.replace(/^Approved: /, "")}</option>)}</select>
            </>
          )}
          {type === "credit" && (
            <>
              <label htmlFor="inv-applies">Reduces</label>
              <select id="inv-applies" value={appliesTo} onChange={(e) => reduce(e.target.value)} required>
                <option value="" hidden>Choose an invoice</option>
                {issued.filter((i) => i.fields.type !== "credit").map((i) => <option key={i.id} value={i.id}>{String(i.fields.number)}</option>)}
              </select>
              <div className="check-row" role="radiogroup" aria-label="Kind of credit">
                <label className="check"><input type="radio" name="inv-credit" checked={refund === false} onChange={() => kind(false)} required /> Discount</label>
                <label className="check"><input type="radio" name="inv-credit" checked={refund === true} onChange={() => kind(true)} /> Refund of money owed back</label>
              </div>
              {back && <p className="small muted">{money(owed)} is owed back on {String(items.find((i) => i.id === back.appliesTo)?.fields.number ?? "an invoice")}. Refund fills it in.</p>}
            </>
          )}
        </fieldset>
        <p className="small muted">{suggest(type).length ? "Filled in from the approved option or receipts. Edit or add lines." : "Add each line with what it's for and the amount."}</p>
        <fieldset className="inv-lines">
          <legend>Lines</legend>
          {lines.map((l, i) => (
            <div className="inv-line" key={i}>
              <input aria-label={`Line ${i + 1}: what it's for`} placeholder={`What it's for (e.g. ${TYPE_WORDS[type]})`} value={l.text} onChange={(e) => change(i, { text: e.target.value })} maxLength={200} />
              <Money label={`Line ${i + 1}: amount in dollars`} placeholder="0.00" value={l.amount} onChange={(v) => change(i, { amount: v, ...((centsOf(v, true) ?? 0) < 0 !== (centsOf(l.amount, true) ?? 0) < 0 && { ref: undefined }) })} invalid={Boolean(l.amount.trim()) && centsOf(l.amount, true) === undefined} />
              {lines.length > 1 && <Act icon={X} label="Remove" title={`Remove line ${i + 1}`} run={() => setLines(lines.filter((_, j) => j !== i))} />}
              {asksOff(l) && <div className="check-row" role="radiogroup" aria-label={`Line ${i + 1}: what it takes off`}>
                {(["discount", "billed"] as const).map((o) => <label key={o} className="check"><input type="radio" name={`inv-off-${i}`} checked={l.off === o} onChange={() => change(i, { off: o })} required /> {o === "billed" ? "Takes off earlier billing" : "Discount"}</label>)}
              </div>}
            </div>
          ))}
          <div className="inv-lines-foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLines([...lines, { text: "", amount: "" }])}>Add a line</button>
            {agreed.map((c) => <button key={c.id} type="button" className="btn btn-ghost btn-sm" onClick={() => setLines([...lines.filter((l) => l.text.trim() || l.amount.trim()), { text: c.title.slice(0, 200), amount: ((changeLeft(c, items) ?? 0) / 100).toFixed(2), ref: c.id }])}>Add {stillOf(c, items)}</button>)}
            <span className="small">{unread ? <span className="warn-text">Type each amount as a number, like 200 or 1,250.50.</span> : <>Total <b>{money(total)}</b></>}</span>
          </div>
        </fieldset>
        <fieldset><legend>Payment terms</legend>
          <label htmlFor="inv-terms">Due in (days)</label>
          <input id="inv-terms" type="number" inputMode="numeric" min={0} max={90} value={terms} onChange={(e) => setTerms(e.target.value)} style={{ maxWidth: "7.5rem" }} />
          <label htmlFor="inv-note">Note on the invoice (optional)</label>
          <textarea id="inv-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="e.g. Deposit of 20% of the low end, as agreed" />
        </fieldset>
        <div className="actions"><button className="btn btn-primary" disabled={!ready || busy}>{busy ? "Saving…" : `Save draft${total > 0 ? ` for ${money(total)}` : ""}`}</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </form>
    </Dialog>
  );
}


/** One invoice line's amount, for the printed invoice */
export const lineAmount = (l: InvoiceLine) => money(lineCents(l));
