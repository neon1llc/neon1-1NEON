// apps/web/src/components/dispute.tsx - Disputing part of an issued invoice. The decision maker, an admin, or an editor
// of the client names the amount and why; neon1 answers on the invoice and marks it resolved. The rest
// of the invoice stays due on its date, as the service agreement says.


import { InvoiceFields, canApprove, chargingNow, creditRoomOn, duesOn, isOwnOrg, money, parseMoney, payableOn, type Item, type Project } from "@1neon/domain";
import { useState } from "react";
import { dateLabel, useToast } from "./ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { useOrg, useSession } from "../lib/context.ts";


/** Words as a sentence: ends with a full stop unless it already ends with one */
const sentence = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);


// Always there for a screen reader to hear, and takes no room while empty
const AmountError = ({ text }: { text: string }) => <p className={text ? "small field-error" : "sr"} id="dispute-amount-error" role="status">{text}</p>;


// An invoice dispute: the client raises it, neon1 answers it
export function InvoiceDispute({ invoice, items, project, path }: { invoice: Item; items: Item[]; project: Project; path: string }) {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const f = InvoiceFields.parse(invoice.fields);
  if (invoice.status === "draft" || invoice.status === "void" || f.type === "credit") return null;
  const owed = payableOn(invoice, items);
  // A credit issued against it by any route: then the answer says nothing about what was taken off
  const credited = items.some((i) => i.kind === "invoice" && i.status !== "void" && i.status !== "draft" && i.fields.appliesTo === invoice.id);
  const d = f.dispute;
  const mayDispute = !me.operator && (access === "admin" || access === "editor" || canApprove({ userId: me.user.id, operator: false, strongSession: false }, access, project.people, isOwnOrg(org.slug)).ok);
  const post = async (url: string, body: Record<string, unknown>, done: string) => {
    setBusy(true);
    try {
      await api(`${path}/invoices/${invoice.id}/${url}`, { method: "POST", body: { version: invoice.version, ...body } });
      toast(done);
      setOpen(false);
      setText("");
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    refresh();
  };
  // The answer's own credit can be voided afterward, which puts the amount back on the balance
  const voided = items.some((i) => i.fields.number !== undefined && i.fields.number === d?.resolved?.credit && i.status === "void");
  const typed = amount.trim();
  const cents = typed ? parseMoney(typed.startsWith("$") ? typed : "$" + typed) : undefined;
  // Why the amount can't be sent, said under its box rather than only leaving the button off
  const wrong = (most: number) => (!typed ? "" : !cents ? "Type an amount, such as 45 or 45.50." : cents > most ? `That's more than ${money(most)}.` : "");
  // What stays owed of it after the answer, and the day that is due
  const left = duesOn(invoice, items).find((p) => p.answered);
  // What neon1 can take off in its answer: the disputed part, while it's still owed and creditable
  const room = d ? Math.min(d.cents, owed, creditRoomOn(invoice, items, true)) : 0;
  if (d) {
    return (
      <section className="dispute" aria-label="Dispute">
        <div className="pp-state dispute-notice">
          <p role="status">{d.name} disputed {money(d.cents)} on {dateLabel(d.at)}: {sentence(d.reason)}{d.resolved ? <> Answered by {d.resolved.name} on {dateLabel(d.resolved.at)}: {sentence(d.resolved.note)}{d.resolved.creditCents ? voided ? <> {money(d.resolved.creditCents)} was credited ({d.resolved.credit}), and that credit was later voided.</> : <> {money(d.resolved.creditCents)} is credited{d.resolved.credit ? ` (${d.resolved.credit})` : ""} and already off the balance.</> : credited ? null : <> No credit was given.</>}{left && <> {money(left.cents)} of it stays owed, due {dateLabel(left.due)}.</>}{!me.operator && <> If you don't agree with the answer, write to neon1 in the project's chat or by email.</>}</> : <> The rest stays due on its date. neon1 answers here.</>}</p>
          {me.operator && !d.resolved && !open && <div className="actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>Answer the dispute</button></div>}
        </div>
        {me.operator && !d.resolved && open && (
          <form className="accept-form" onSubmit={(e) => { e.preventDefault(); if (!busy && text.trim().length >= 3 && (!typed || (cents && cents <= room))) void post("dispute/resolve", { note: text.trim(), ...(cents ? { creditCents: cents } : {}) }, cents ? `Answered, and ${money(cents)} is credited. The client is told.` : "Answered. The client is told."); }}>
            <label>Amount to take off (up to {money(room)}; leave empty for none)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={money(room)} autoFocus aria-invalid={Boolean(wrong(room)) || undefined} aria-describedby="dispute-amount-error" /></label>
            <AmountError text={wrong(room)} />
            <label>Your answer<textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} required /></label>
            <div className="line"><button className="btn btn-primary btn-sm" disabled={busy || text.trim().length < 3 || Boolean(typed && (!cents || cents > room))}>Answer and resolve</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button></div>
          </form>
        )}
      </section>
    );
  }
  if (!mayDispute || owed <= 0 || chargingNow(invoice, new Date().toISOString())) return null;
  return (
    <section className="dispute" aria-label="Dispute">
      {open ? (
        <form className="accept-form" onSubmit={(e) => { e.preventDefault(); if (!busy && cents && text.trim().length >= 3) void post("dispute", { cents, reason: text.trim() }, "Sent. The undisputed amount stays due on its date."); }}>
          <label>Amount you dispute (up to {money(owed)})<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={money(owed)} required autoFocus aria-invalid={Boolean(wrong(owed)) || undefined} aria-describedby="dispute-amount-error" /></label>
          <AmountError text={wrong(owed)} />
          <label>Which part, and why<textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} required /></label>
          <p className="small muted">The rest stays due{f.dueDate ? ` on ${dateLabel(f.dueDate)}` : " on its date"}. neon1 answers on this invoice, and you're told by email.</p>
          <div className="line"><button className="btn btn-primary btn-sm" disabled={busy || !cents || cents > owed || text.trim().length < 3}>Send the dispute</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button></div>
        </form>
      ) : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>Dispute part of this invoice</button>}
    </section>
  );
}
