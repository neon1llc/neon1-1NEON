// apps/api/src/lib/payablesmail.ts - The copy of an invoice, its charge being set or failing, a payment taken back or refunded, or its voiding, sent to the address an
// organization gave for its accounts-payable team. That team usually has no 1NEON account, so the mail
// carries what it needs to enter the bill, and asks for no sign-in.


import { invoiceTotal, longDay, money, type InvoiceFields } from "@1neon/domain";
import type { refundFacts, reversalFacts } from "../emails.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";


export function payablesMail(f: InvoiceFields, o: { org: string; voided: boolean; failed?: boolean; due?: string | undefined; undone?: ReturnType<typeof reversalFacts>; back?: ReturnType<typeof refundFacts>; url: string }) {
  const what = f.type === "credit" ? "Credit" : "Invoice";
  // A charge to the organization's saved card or bank account: the team has nothing to send
  const charge = !o.voided && !o.failed && !o.undone && !o.back && f.autopay && f.type !== "credit" ? f.autopay : undefined;
  // A failed charge that is still to be tried again, or is being tried now: paying by hand too would pay twice
  const again = o.failed && !o.voided && (f.autopay?.status === "scheduled" || f.autopay?.status === "started") ? f.autopay : undefined;
  const retry = !again ? undefined : again.status === "started" ? `Another try with ${again.method} is under way, so send nothing unless that fails too`
    : `It's tried again on ${longDay(again.on)} with ${again.method}, so don't send a payment as well. To pay another way, an admin of ${o.org} chooses Pay another way on the invoice before then`;
  // `due` is what the invoice asks for first, when that is no longer the day it was issued with (duesOn)
  const due = o.due ?? f.dueDate;
  const u = o.undone, r = o.back;
  const title = r ? (r.on ? `${r.amount} paid on ${r.number} ${r.pending ? "is being" : "was"} refunded` : `The refund of ${r.amount} on ${r.number} ${r.canceled ? "was canceled" : "didn't go through"}`) : u ? `The payment of ${u.amount} on ${u.number} was ${u.bank ? "taken back by the bank" : "reversed"}` : o.voided ? `${what} ${f.number} was voided` : o.failed ? `Payment on ${f.number} didn't go through` : `${what} ${f.number} for ${money(Math.abs(invoiceTotal(f)))}`;
  return { subject: subjectOf(r ? (r.on ? "Payment refunded" : "Refund not sent") : u ? (u.bank ? "Payment taken back" : "Payment reversed") : o.voided ? "Voided" : o.failed ? "Payment failed" : what, `${f.number} · ${o.org}`), ...factMail({
    kicker: "invoice",
    title,
    sub: o.org,
    preheader: r ? (r.on ? (r.again ? `${r.again} is owed again${r.charge ? `, and ${r.all ? `${r.all} in all ` : ""}is ${r.charge}` : r.due ? `, due ${r.due}` : ""}.` : r.deposit ? "It isn't owed on this invoice. The final invoice doesn't take it off." : r.here ? "It isn't owed on this invoice." : "It isn't owed again.") : "That money hasn't been sent back.") : u ? (u.again ? `${u.again} is owed again${u.charge ? `, and ${u.all ? `${u.all} in all ` : ""}is ${u.charge}` : u.due ? `, due ${u.due}` : ""}.` : "Nothing more is owed for it.") : o.voided ? "Nothing is due on it." : o.failed ? (!again ? "It is still to be paid." : again.status === "started" ? "It is being charged again." : `It is charged again ${longDay(again.on)}.`) : charge ? `${charge.method} is charged ${longDay(charge.on)}` : due && f.type !== "credit" ? `Due ${longDay(due)}` : title,
    figure: r ? (r.due || r.chargedOn ? { kind: "date", value: r.due ?? r.chargedOn ?? "", note: r.chargedOn ? "Charged" : "Due" } : undefined) : u ? (u.due || u.on ? { kind: "date", value: u.due ?? u.on ?? "", note: u.on ? "Charged" : "Due" } : undefined) : o.voided || f.type === "credit" || !due ? undefined : { kind: "date", value: longDay(due), note: charge ? "Charged" : "Due" },
    facts: [
      ...(r ? [{ k: "Refund", v: r.on ? `${r.amount} ${r.pending ? "started" : "on"} ${r.pending ? `on ${r.on}` : r.on}, to ${r.to} it came from. It can take 5 to 10 business days to show there` : `${r.amount} ${r.canceled ? "was to go back, and the refund was canceled" : "didn't go through"}. Nothing was sent back` }, { k: "Owed again", v: r.again ? (r.charge ? `${r.again}${r.all ? `, and ${r.all} in all is` : ","} ${r.charge}. There's nothing to send unless the charge fails or your organization pays another way` : r.again) : r.deposit ? "Nothing on this invoice. The final invoice doesn't take the deposit off" : r.here ? "Nothing on this invoice" : "Nothing" }] : []),
      ...(u ? [{ k: "Payment", v: u.bank ? `The bank took back ${u.amount}` : `Recorded as received ${u.received}, then reversed: ${u.reason}` }, { k: "Owed again", v: !u.again ? "Nothing" : u.charge ? `${u.again}${u.all ? `, and ${u.all} in all is` : ","} ${u.charge}. There's nothing to send unless the charge fails or your organization pays another way` : u.again }] : []),
      ...(o.failed ? [{ k: "Payment", v: retry ? `It didn't go through. ${retry}` : "It didn't go through, so the invoice is still to be paid" }] : []),
      ...(charge ? [{ k: "Payment", v: `${charge.method} is charged ${longDay(charge.on)}, so there's nothing to send unless the charge fails or your organization pays another way` }] : []),
      ...(f.billTo?.po ? [{ k: "PO number", v: f.billTo.po, mono: true }] : []),
      { k: "Bill to", v: f.billTo?.org ?? o.org },
      { k: "From", v: "neon1 LLC, 418 Broadway, Ste R, Albany, NY 12207" },
      ...(o.voided ? [] : f.lines.slice(0, 20).map((l) => ({ k: "Line", v: l.text }))),
    ],
    action: { label: "Open it in 1NEON", url: o.url },
    why: `${o.org} gave this address for its invoices. An admin of the organization can change it in 1NEON under Settings.`,
  }) };
}
