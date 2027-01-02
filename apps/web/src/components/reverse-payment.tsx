// apps/web/src/components/reverse-payment.tsx - neon1 reverses a payment it recorded by hand: which one, why, and what the
// invoice then asks for. Loaded when it's first opened (billing.tsx).


import { ANSWER_DAYS, InvoiceFields, PaymentFields, awaitsAcceptance, balanceOf, cardExpired, dueUncharged, duesOn, money, plusDays, reversible, todayIn, undisputedOn, type Item, type PayMethod, type Project, type ReversalWhy } from "@1neon/domain";
import { useState } from "react";
import { METHOD_WORDS } from "../lib/invoice-words.ts";
import { useOrg } from "../lib/context.ts";
import { dateLabel } from "./ui.tsx";


/** What follows from reversing this payment today, worked out as the server will */
export function reversalEffect(invoice: Item, payment: Item, items: Item[], today: string, o: { method?: PayMethod; project?: Project; zone?: string; why?: ReversalWhy } = {}): string {
  const cents = Number(payment.fields.amountCents), f = InvoiceFields.parse(invoice.fields);
  const reversals = [{ id: "preview", cents, state: "lost", reason: "", at: today, hand: { by: "preview", name: "", at: `${today}T12:00:00.000Z`, note: "", why: o.why } }];
  const after = items.map((i) => (i.id === payment.id ? { ...i, fields: { ...i.fields, reversals } } : i));
  const again = balanceOf(invoice, after) - balanceOf(invoice, items);
  if (again <= 0) return items.some((i) => i.kind === "invoice" && i.status === "issued" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id) ? "Nothing more is owed for it, because credits cover the invoice." : "Nothing more is owed for it.";
  // A charge still to come takes it, after its usual notice, unless the card or bank account is gone or the work isn't accepted
  const coming = f.autopay?.status === "scheduled" && !f.autopay.held ? f.autopay : undefined, gone = coming && (!o.method || cardExpired(o.method, today));
  if (coming && !gone && undisputedOn(invoice, after) > 0 && !(o.project && awaitsAcceptance(o.project, after, f.type, invoice))) return `${money(again)} is owed again. The charge to ${coming.method} takes it, with the usual notice.`;
  const dues = duesOn({ ...invoice, status: "issued", fields: { ...invoice.fields, autopay: undefined, ...(gone ? { dueDate: dueUncharged(f, o.zone) } : {}) } }, after), due = (dues.find((d) => d.reversed && d.due === plusDays(today, ANSWER_DAYS)) ?? dues[0])?.due;
  return `${money(again)} is owed again${due ? `, due ${dateLabel(due)}` : ""}.`;
}


export function ReversePayment({ invoice, items, project, onReverse, onCancel }: { invoice: Item; project?: Project; items: Item[]; onReverse: (payment: Item, reason: string, why: ReversalWhy) => void; onCancel: () => void }) {
  const { org } = useOrg();
  const [picked, setPicked] = useState("");
  const [reason, setReason] = useState("");
  // Money that came and went back, or that never came: after a refund, what is owed again can differ
  const [why, setWhy] = useState<ReversalWhy>();
  const list = items.filter((i) => i.fields.invoiceId === invoice.id && reversible(i));
  const payment = list.find((i) => i.id === picked) ?? (list.length === 1 && !picked ? list[0] : undefined);
  const named = (i: Item) => { const p = PaymentFields.parse(i.fields); return `${money(p.amountCents)} by ${METHOD_WORDS[p.method]}, ${dateLabel(p.receivedAt)}${p.ref ? ` (${p.ref})` : ""}`; };
  // Reversed in another tab, or by someone else, while this was open
  if (!list.length || (picked && !payment)) return <div className="stack-form"><p role="status">This payment is already reversed.</p><div className="actions"><button type="button" className="btn btn-ghost" onClick={onCancel}>Close</button></div></div>;
  return (
    <form className="stack-form" onSubmit={(e) => { e.preventDefault(); if (payment && why && reason.trim().length >= 3) onReverse(payment, reason.trim(), why); }}>
      {list[0] && list.length === 1 && <p className="small">{named(list[0])}</p>}
      <fieldset><legend>Payment</legend>
        {list.length > 1 && <>
          <label htmlFor="reverse-payment">Which payment</label>
          <select id="reverse-payment" value={picked} onChange={(e) => setPicked(e.target.value)} required>
            <option value="" disabled>Choose one</option>
            {list.map((i) => <option key={i.id} value={i.id}>{named(i)}</option>)}
          </select>
        </>}
        <div className="check-row" role="radiogroup" aria-label="What happened">
          <label className="check"><input type="radio" name="reverse-why" checked={why === "returned"} onChange={() => setWhy("returned")} required /> Returned by the bank</label>
          <label className="check"><input type="radio" name="reverse-why" checked={why === "mistake"} onChange={() => setWhy("mistake")} /> Recorded by mistake</label>
        </div>
        <label htmlFor="reverse-reason">Reason</label>
        <input id="reverse-reason" value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={200} placeholder="e.g. The check was returned unpaid" required />
      </fieldset>
      {payment && why && <p className="small muted">{reversalEffect(invoice, payment, items, todayIn(org.timeZone), { method: org.payMethod, project, zone: org.timeZone, why })} The client is told, with your reason.</p>}
      <div className="actions"><button className="btn btn-primary" disabled={!payment || !why || reason.trim().length < 3}>Reverse it</button><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
