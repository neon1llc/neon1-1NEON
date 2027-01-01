// apps/api/src/lib/payablesmail.ts - The copy of an invoice, its charge being set or failing, or its voiding, sent to the address an
// organization gave for its accounts-payable team. That team usually has no 1NEON account, so the mail
// carries what it needs to enter the bill, and asks for no sign-in.


import { invoiceTotal, longDay, money, type InvoiceFields } from "@1neon/domain";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";


export function payablesMail(f: InvoiceFields, o: { org: string; voided: boolean; failed?: boolean; due?: string | undefined; url: string }) {
  const what = f.type === "credit" ? "Credit" : "Invoice";
  // A charge to the organization's saved card or bank account: the team has nothing to send
  const charge = !o.voided && !o.failed && f.autopay && f.type !== "credit" ? f.autopay : undefined;
  // A failed charge that is still to be tried again, or is being tried now: paying by hand too would pay twice
  const again = o.failed && !o.voided && (f.autopay?.status === "scheduled" || f.autopay?.status === "started") ? f.autopay : undefined;
  const retry = !again ? undefined : again.status === "started" ? `Another try with ${again.method} is under way, so send nothing unless that fails too`
    : `It's tried again on ${longDay(again.on)} with ${again.method}, so don't send a payment as well. To pay another way, an admin of ${o.org} chooses Pay another way on the invoice before then`;
  // `due` is what the invoice asks for first, when that is no longer the day it was issued with (duesOn)
  const due = o.due ?? f.dueDate;
  const title = o.voided ? `${what} ${f.number} was voided` : o.failed ? `Payment on ${f.number} didn't go through` : `${what} ${f.number} for ${money(Math.abs(invoiceTotal(f)))}`;
  return { subject: subjectOf(o.voided ? "Voided" : o.failed ? "Payment failed" : what, `${f.number} · ${o.org}`), ...factMail({
    kicker: "invoice",
    title,
    sub: o.org,
    preheader: o.voided ? "Nothing is due on it." : o.failed ? (!again ? "It is still to be paid." : again.status === "started" ? "It is being charged again." : `It is charged again ${longDay(again.on)}.`) : charge ? `${charge.method} is charged ${longDay(charge.on)}` : due && f.type !== "credit" ? `Due ${longDay(due)}` : title,
    figure: o.voided || f.type === "credit" || !due ? undefined : { kind: "date", value: longDay(due), note: charge ? "Charged" : "Due" },
    facts: [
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
