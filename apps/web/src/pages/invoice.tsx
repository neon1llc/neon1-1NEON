// apps/web/src/pages/invoice.tsx - /o/:slug/projects/:key/invoices/:iid: one invoice on neon1's
// sheet, ready to read, print, or save as a PDF. An issued invoice shows exactly what was issued
// (number, lines, due date, and the hash that fixes them), what has been paid, and what is left.


import { refundedCents, refundsOf, refundsOn, sentInStripe, duesOn, firstDueOn, isRefund, phaseFor, hasPayMethod, InvoiceFields, PaymentFields, awaitsAcceptance, chargingNow, figuresOn, failedOn, hoursText, invoiceState, invoiceTotal, money, payableOn, undisputedOn, priceOf, received, bankHeldOn, bankTookCents, handReversal, netCents, reversedCents, todayIn, OFF_WORDS, type Item, type PaymentMethod, type PriceTerms } from "@1neon/domain";
import { Fragment, useEffect } from "react";
import { Link, useParams } from "react-router";
import { lineAmount, usePay } from "../components/billing.tsx";
import { InvoiceComments } from "../components/invoice-comments.tsx";
import { InvoiceDispute } from "../components/dispute.tsx";
import { gate } from "../components/reads.tsx";
import { useBillDetails } from "../components/bill-details.tsx";
import { longDate, Part, Sheet } from "../components/sheet.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { DocTools } from "../components/doc-tools.tsx";
import { Empty, useToast } from "../components/ui.tsx";
import { api, DEMO } from "../lib/api.ts";
import { FICTIONAL } from "../lib/docx.ts";
import { problem, useProject, useProjects, useRefresh } from "../lib/hooks.ts";
import { useOrg, useSession } from "../lib/context.ts";

import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// Payment methods and invoice types in words
const METHOD: Record<PaymentMethod, string> = { ach: "Bank transfer (ACH)", card: "Card", check: "Check", zelle: "Zelle", wire: "Wire", other: "Other" };
const TYPE: Record<string, string> = { deposit: "Deposit", progress: "Progress", final: "Final", reimbursement: "Purchases at cost", retainer: "Care plan", credit: "Credit" };


/** One invoice of one project, by its ID */
export function InvoicePage() {
  const { org, summary } = useOrg();
  // Only the organization's admins and neon1 get an answer, so only their copy shows it
  const taxId = useBillDetails().data?.taxId;
  const { key, iid } = useParams();
  const projects = useProjects(org.id);
  const pid = projects.data?.find((p) => p.key === key)?.id;
  const detail = useProject(org.id, pid);
  const me = useSession();
  const [pay, payPage] = usePay(`/t/${org.id}/projects/${pid}`);
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const base = `/o/${summary.slug}/projects/${key}`;
  useTopBar(<Trail full={<><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / <Link to={base}>{key}</Link> / Invoice</>} up={{ label: key ?? "Project", to: base }} />, [key, summary.slug]);
  const it = detail.data?.items.find((i) => i.id === iid && i.kind === "invoice");
  const f = it && InvoiceFields.parse(it.fields);
  const title = f?.number ?? "Invoice draft";
  // The browser tab and a saved PDF are named for the invoice
  useEffect(() => {
    const was = document.title;
    document.title = `${title} · ${org.name} · 1NEON`;
    return () => { document.title = was; };
  }, [title, org.name]);
  const out = { to: `${base}/execute#billing`, label: "Back to the project" };
  const wait = gate([projects, detail], { out });
  if (wait) return wait;
  if (!it || !f) return <><h1 className="page-title">Not found</h1><Empty text="That invoice isn't here." action={<Link className="btn btn-ghost" to={`${base}/execute#billing`}>Invoices</Link>} /></>;
  const items = detail.data!.items;
  const state = invoiceState(it, items, todayIn(org.timeZone));
  const total = invoiceTotal(f);
  const fig = figuresOn(it, items);
  // Money received reduces the balance; a bank transfer still clearing is shown but not yet counted,
  // and what can be paid now leaves it out, so nobody pays twice
  const on = items.filter((i) => i.kind === "payment" && i.fields.invoiceId === it.id);
  const payments = on.filter(received).map((i) => PaymentFields.parse(i.fields));
  const clearing = on.filter((i) => i.status === "pending").map((i) => PaymentFields.parse(i.fields));
  const payable = payableOn(it, items);
  // Money a bank is deciding about, and money it has taken back for good
  const bankHeld = bankHeldOn(it, items);
  const takenBack = on.reduce((s, i) => s + bankTookCents(i), 0);
  const { waived } = refundsOn(it, items);
  // A disputed part waits for its answer, so Pay asks only for the rest
  const due = undisputedOn(it, items);
  // Payments neon1 reversed, said while that leaves money owing
  const undone = fig.balance > 0 ? payments.flatMap((p) => { const r = handReversal({ fields: p }); return r ? [{ p, r }] : []; }) : [];
  // Its day; what stays owed of an answered dispute, or of a reversed payment, has a day of its own, after the rest
  const [, ...later] = duesOn(it, items), dueDate = firstDueOn(it, items);
  const failed = failedOn(it, items);
  // Before its day, the client chooses to pay it from here instead of the saved method
  const payAnotherWay = async () => {
    try {
      await api(`/t/${org.id}/projects/${pid}/invoices/${it.id}/autopay/off`, { method: "POST" });
      toast("It won't be charged. The invoice shows when it's due.");
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  const credits = items.filter((i) => i.kind === "invoice" && i.status !== "void" && i.status !== "draft" && i.fields.appliesTo === it.id).map((i) => InvoiceFields.parse(i.fields));
  // A credit's money that went back as a Stripe refund is shown once, as the refund
  let shown = credits.reduce((s, c) => s + (c.sent?.cents ?? 0), 0) + on.reduce((s, i) => s + refundedCents(i), 0) - waived - refundsOn(it, items).sent;
  const sentRows = credits.flatMap((c) => {
    const same = c.sent && sentInStripe(c.sent) ? Math.min(shown, c.sent.cents) : 0;
    shown -= same;
    return c.sent && c.sent.cents > same ? [{ ...c.sent, cents: c.sent.cents - same }] : [];
  });
  const reduces = f.appliesTo ? items.find((i) => i.id === f.appliesTo) : undefined;
  // The hours this invoice bills, entry by entry: the ones stamped with it once issued; on a draft
  // for an hourly estimate, the ones not billed yet, which issuing will stamp
  const hourly = priceOf((phaseFor(it, items)?.decision.fields.terms ?? {}) as PriceTerms)?.kind === "estimate";
  const forHours = hourly && (f.type === "final" || f.type === "progress");
  const mine = (i: Item) => (it.status === "draft" ? forHours && !i.fields.invoiceId : i.fields.invoiceId === it.id);
  // Its hours line counts every hour so far and subtracts earlier invoices, so hours those invoices
  // listed are shown again, marked with the invoice they were on, and the total matches the line
  const before = new Map(items.filter((i) => i.kind === "invoice" && i.id !== it.id && i.status !== "draft" && i.status !== "void" && (it.status === "draft" || String(i.fields.issuedAt ?? "") < String(f.issuedAt ?? ""))).map((i) => [i.id, String(i.fields.number ?? "")]));
  const hours = items
    .filter((i) => i.kind === "time" && (mine(i) || (forHours && before.has(String(i.fields.invoiceId)))))
    .sort((a, b) => String(a.fields.date).localeCompare(String(b.fields.date)) || a.createdAt.localeCompare(b.createdAt));
  const carried = hours.some((h) => !mine(h));
  // Its purchase lines: the footnote speaks of a receipt only when every one of them does
  const bought = f.lines.filter((l) => items.find((i) => i.id === l.ref)?.kind === "purchase");
  // The amount due and its date lead, at the title's size. Paid says so, with the day; overdue says so in words; void is plain
  const lastPaid = payments.filter((p) => netCents({ fields: p }) > refundedCents({ fields: p })).map((p) => p.receivedAt).sort().at(-1);
  const amount = state === "void" ? <p className="sh-amount void">Void</p>
    : f.type === "credit" ? <p className="sh-amount">{money(total)}<small>Credit{reduces ? `, reduces ${String(reduces.fields.number)}` : ""}</small></p>
    : it.status === "draft" ? <p className="sh-amount">{money(total)}<small>Draft, not issued</small></p>
    : state === "paid" ? <p className="sh-amount">Paid in full<small>{lastPaid ? longDate(lastPaid) : "Nothing is owed"}</small></p>
    : state === "refunded" ? <p className="sh-amount">Nothing due<small>Refunded, nothing is owed</small></p>
    : state === "credited" ? <p className="sh-amount">Nothing due<small>Credited, nothing is owed</small></p>
    : <p className={`sh-amount${state === "overdue" ? " late" : ""}`}>{fig.balance === 0 && fig.held > 0 ? "Nothing due" : money(fig.balance)}{!(fig.held > 0 && fig.balance === 0) && <small>{state === "overdue" ? `Overdue, was due ${longDate(dueDate ?? "")}` : state === "clearing" ? "Bank transfer clearing" : state === "bank_dispute" ? "Disputed with the bank" : state === "partly_paid" && dueDate ? `Part paid, due ${longDate(dueDate)}` : dueDate ? `Due ${longDate(dueDate)}` : "Due on receipt"}</small>}{later.map((x, i) => <small key={i} className="sh-held">{money(x.cents)} of it is due {longDate(x.due!)}</small>)}{fig.held > 0 && <small className="sh-held">{money(fig.held)} in dispute, held until neon1 answers</small>}</p>;
  return (
    <>
      {/* The client pays what's left right here, as from the project's Invoices: the one filled button */}
      <DocTools label="Invoice actions" back={{ to: `${base}/execute#billing`, label: "Back to invoices" }}>
        {!me.operator && f.type !== "credit" && it.status === "issued" && due > 0 && !chargingNow(it, new Date().toISOString()) && <button type="button" className="btn btn-primary btn-sm" onClick={() => void pay(it)}>{failed ? "Pay again: " : "Pay "}{money(due)}</button>}
      </DocTools>
      {payPage}
      {/* A bank payment on its way, or one the bank refused, is said before anything else */}
      {clearing.map((x, i) => <p key={i} className="pp-state" role="status">A bank payment of {money(x.amountCents)} was started on {longDate(x.receivedAt)}. It takes a few business days to clear, and you'll be told when it does.{payable > 0 ? ` ${money(payable)} more is owed.` : " There's nothing more to pay."}</p>)}
      {bankHeld > 0 && <p className="pp-state warn" role="status">{money(bankHeld)} paid on this invoice is disputed with the bank, which holds it until it decides.{payable > 0 ? ` ${money(payable)} more is owed.` : " There's nothing to pay meanwhile."}</p>}
      {takenBack > 0 && <p className="pp-state warn" role="status">The bank took back {money(takenBack)} paid on this invoice.</p>}
      {undone.map(({ p, r }, i) => <p key={`u${i}`} className="pp-state warn" role="status">The payment of {money(p.amountCents)} received {longDate(p.receivedAt)} was reversed on {longDate(r.at)}: {r.hand?.note.replace(/\.+$/, "")}.</p>)}
      {/* Charged to the saved card or bank account on its day, unless the client pays it another way first */}
      {f.autopay?.status !== "charging" && it.status === "issued" && due > 0 && hasPayMethod(org) && awaitsAcceptance(detail.data!.project, items, f.type, it) && <p className="pp-state" role="status">Not charged automatically: the work isn't accepted. {me.operator ? "The client can pay it from here." : "You can pay it from here."}</p>}
      {f.autopay?.status === "scheduled" && f.autopay.held && it.status === "issued" && due > 0 && <p className="pp-state" role="status">Not charged while 1NEON was paused. {me.operator ? "Charge it from the project's invoices." : "neon1 sets a new day, with notice."}{(!me.operator) && <> <button type="button" className="btn btn-ghost btn-sm" onClick={() => void payAnotherWay()}>Pay another way</button></>}</p>}
      {f.autopay?.status === "scheduled" && !f.autopay.held && it.status === "issued" && due > 0 && !awaitsAcceptance(detail.data!.project, items, f.type, it) && <p className="pp-state" role="status">{f.autopay.method} is charged {money(due)} on {longDate(f.autopay.on)}.{(!me.operator) && <> <button type="button" className="btn btn-ghost btn-sm" onClick={() => void payAnotherWay()}>Pay another way</button></>}</p>}
      {f.autopay?.status === "charging" && it.status === "issued" && due > 0 && !chargingNow(it, new Date().toISOString()) && <p className="pp-state" role="status">The charge to {f.autopay.method} isn't confirmed. It's checked, and tried again if it didn't go through.{!me.operator && <> <button type="button" className="btn btn-ghost btn-sm" onClick={() => void payAnotherWay()}>Pay another way</button></>}</p>}
      {chargingNow(it, new Date().toISOString()) && <p className="pp-state" role="status">{money(due)} is being charged to {f.autopay!.method} now.</p>}
      {failed && !chargingNow(it, new Date().toISOString()) && <p className="pp-state warn" role="status">{failed.method === "card" ? <>The charge of {money(failed.amountCents)} on {longDate(failed.receivedAt)}</> : <>The bank payment of {money(failed.amountCents)} started on {longDate(failed.receivedAt)}</>} didn't go through{f.autopay?.last?.reason ? ` (${f.autopay.last.reason.toLowerCase()})` : ""}, so no money moved and {money(payable)} is still owed. {me.operator ? "The client can pay again, by bank or card, or another way." : "You can pay again, by bank or card, or one of the other ways below."}</p>}
      {it.status === "draft" && <p className="pp-state" role="status">Draft, only neon1 sees it. Issuing numbers it and shows it to the client.</p>}
      {state === "void" && <p className="pp-state warn" role="status">Void{f.voided ? `: ${f.voided.reason.replace(/\.+$/, "")}` : ""}. Nothing is owed on it.</p>}
      <InvoiceDispute invoice={it} items={items} project={detail.data!.project} path={`/t/${org.id}/projects/${pid}`} />
      <Sheet
        className={`proposal invoice${state === "void" ? " pp-faded" : ""}`}
        kind={f.type === "credit" ? "Credit" : "Invoice"} who={`For ${f.billTo?.org ?? org.name}`}
        title={`${f.type === "credit" ? "Credit" : "Invoice"} ${f.number ?? "(draft)"}`}
        amount={amount}
        line={[[f.type === "credit" ? (isRefund(it, items) ? "Refund" : "Discount") : TYPE[f.type], `${detail.data!.project.key} ${detail.data!.project.name}`], [f.issuedAt && `Issued ${longDate(f.issuedAt)}`, f.type === "credit" || (f.dueDate && (state === "open" || state === "overdue" || state === "partly_paid") && !(fig.held > 0 && fig.balance === 0)) ? undefined : f.dueDate && (f.autopay || state === "clearing" || state === "bank_dispute" || (fig.held > 0 && state !== "paid" && state !== "credited" && state !== "void")) ? `Due ${longDate(dueDate ?? "")}` : f.termsDays ? (f.dueDate ? `Payment terms: ${f.termsDays} days` : `Due in ${f.termsDays} days`) : "Due on receipt"]]}
        foot={{ kind: f.type === "credit" ? "Credit" : "Invoice", id: f.number, title: detail.data!.project.name, date: f.issuedAt ? longDate(f.issuedAt) : "Draft", note: DEMO ? "Fictional sample" : undefined }}
        address={false}
      >
        {DEMO && <p className="sh-fict">{FICTIONAL.replace("proposal", "invoice").replace("Not an offer", "Not a bill")}</p>}

        {/* Who it is to and from: a bill needs neon1's address at the top */}
        <div className="sh-parties">
          <div>
            <p className="sh-label">Bill to</p>
            <p>{f.billTo ? <>{f.billTo.name && <>{f.billTo.name}<br /></>}{f.billTo.org}{f.billTo.address && <><br />{f.billTo.address}</>}{f.billTo.email && <><br />{f.billTo.email}</>}{f.billTo.po && <><br />PO number {f.billTo.po}</>}{taxId && <><br />Tax ID {taxId}</>}</> : org.name}</p>
          </div>
          <div>
            <p className="sh-label">From</p>
            <p>neon1 LLC<br />418 Broadway, Ste R, Albany, NY 12207<br />hello@neon1.tech · +1 424-326-3661</p>
          </div>
        </div>
        {reduces && <p className="sh-note">This credit reduces {String(reduces.fields.number)}.</p>}

        {/* The lines, then the total, what has come in, and what is left */}
        <table className="sh-table cards">
          <thead><tr><th>Description</th><th className="sh-num">Qty</th><th className="sh-num">Unit</th><th className="sh-num">Amount</th></tr></thead>
          <tbody>
            {f.lines.map((l, i) => <tr key={i}><td data-label="Description">{l.text}{it.status === "draft" && l.off && <span className="small muted"> ({OFF_WORDS[l.off]})</span>}</td><td className="sh-num" data-label="Qty">{l.qty}</td><td className="sh-num" data-label="Unit">{money(l.unitCents)}</td><td className="sh-num" data-label="Amount">{lineAmount(l)}</td></tr>)}
            {f.taxCents > 0 && <tr><td data-label="Description">Sales tax</td><td className="sh-num" /><td className="sh-num" /><td className="sh-num" data-label="Amount">{money(f.taxCents)}</td></tr>}
          </tbody>
          <tfoot>
            {(credits.length > 0 || payments.length > 0 || clearing.length > 0 || fig.held > 0 || f.type === "credit" || it.status === "draft") && <tr className="sh-strong"><th colSpan={3}>Total</th><td className="sh-num">{money(total)}</td></tr>}
            {credits.map((c, i) => <tr key={`c${i}`}><th colSpan={3}>Credit {c.number}</th><td className="sh-num">{money(invoiceTotal(c))}</td></tr>)}
            {/* Money already sent back for a credit no longer counts as paid, so the rows add up to the balance */}
            {sentRows.map((sent, i) => <tr key={`s${i}`} className="sh-quiet"><th colSpan={3}>Sent back {longDate(sent.on)}, {METHOD[sent.method]}</th><td className="sh-num">{money(sent.cents)}</td></tr>)}
            {payments.map((p, i) => <tr key={`p${i}`}><th colSpan={3}>Paid {longDate(p.receivedAt)}, {METHOD[p.method]}{p.ref ? ` (${p.ref})` : ""}</th><td className="sh-num">-{money(p.amountCents)}</td></tr>)}
            {on.filter(received).map((payment, i) => {
              const held = reversedCents(payment, "held");
              const takenBack = bankTookCents(payment), undone = handReversal(payment);
              return <Fragment key={`r${i}`}>
                {held > 0 && <tr className="sh-quiet"><th colSpan={3}>Bank dispute, held</th><td className="sh-num">{money(held)}</td></tr>}
                {refundsOf(payment).map((r) => <tr key={r.id} className="sh-quiet"><th colSpan={3}>{r.state === "pending" ? "Being refunded since" : "Refunded"} {longDate(r.at)}</th><td className="sh-num">{money(r.cents)}</td></tr>)}
                {takenBack > 0 && <tr className="sh-quiet"><th colSpan={3}>Taken back by the bank</th><td className="sh-num">{money(takenBack)}</td></tr>}
                {undone && <tr className="sh-quiet"><th colSpan={3}>Payment of {longDate(String(payment.fields.receivedAt))} reversed {longDate(undone.at)}: {undone.hand?.note}</th><td className="sh-num">{money(undone.cents)}</td></tr>}
              </Fragment>;
            })}
            {/* With this row the rows add up to the balance */}
            {waived > 0 && <tr className="sh-quiet"><th colSpan={3}>Refunded, so not owed on this invoice</th><td className="sh-num">-{money(waived)}</td></tr>}
            {fig.held > 0 && <tr><th colSpan={3}>In dispute, held</th><td className="sh-num">-{money(fig.held)}</td></tr>}
            {f.type !== "credit" && it.status !== "draft" && <tr className="sh-strong"><th colSpan={3}>{state === "paid" ? "Paid in full" : "Balance due"}</th><td className="sh-num">{money(fig.balance)}</td></tr>}
            {clearing.map((p, i) => <tr key={`w${i}`} className="sh-quiet"><th colSpan={3}>Bank transfer (ACH) started {longDate(p.receivedAt)}, clearing</th><td className="sh-num">{money(p.amountCents)}</td></tr>)}
          </tfoot>
        </table>
        {f.note && <p>{f.note}</p>}

        {/* An invoice for hours lists each one, so the quantity above can be checked line by line */}
        {hours.length > 0 && (
          <Part title={carried ? "Hours through this invoice" : "Hours on this invoice"}>
            <table className="sh-table">
              <thead><tr><th>Date</th><th>Work done</th><th className="sh-num">Hours</th></tr></thead>
              <tbody>
                {hours.map((h) => <tr key={h.id}><td className="sh-nowrap">{longDate(String(h.fields.date))}</td><td>{h.title}{!mine(h) && <small> (listed on {before.get(String(h.fields.invoiceId))})</small>}</td><td className="sh-num">{Number(Number(h.fields.hours).toFixed(2))}</td></tr>)}
                <tr className="sh-total"><td colSpan={2}>Total</td><td className="sh-num">{hoursText(hours.reduce((n, h) => n + Number(h.fields.hours || 0), 0))}</td></tr>
              </tbody>
            </table>
          </Part>
        )}

        {f.type !== "credit" && due > 0 && (
          <Part title="How to pay">
            <dl className="sh-pay">
              <div><dt>Online</dt><dd>Open this invoice or the project's invoices in 1NEON and choose <b>Pay</b>. A bank transfer (ACH) is preferred, and cards are accepted too.</dd></div>
              <div><dt>Check</dt><dd>To neon1 LLC, 418 Broadway, Ste R, Albany, NY 12207.</dd></div>
              <div><dt>Zelle or wire</dt><dd>Ask at hello@neon1.tech for the details.</dd></div>
            </dl>
            <p className="sh-note">Put {f.number} in the memo or the note.</p>
          </Part>
        )}
        <p className="sh-note">Under neon1's service agreement.{bought.length ? ` Purchases are billed at cost,${bought.every((l) => l.text.includes("receipt in Files")) ? " as the receipt shows," : ""} with no markup.` : ""}{f.hash ? ` Record ${f.hash.slice(0, 16)}.` : ""}</p>
      </Sheet>
      <InvoiceComments projectId={pid!} invoiceId={it.id} />
    </>
  );
}
