// apps/web/src/components/BillDetails.tsx - What the organization's payables team needs on its invoices: who is asked to
// pay, a PO number, where invoices go, and its tax ID. Its admins and neon1 see and change them; nobody else is asked for them.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import type { BillingDetails } from "@1neon/domain";
import { api } from "../lib/api.ts";
import { problem, useMembers } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { Loading, Problem } from "./Reads.tsx";
import { useOrg, useSession } from "./Shell.tsx";
import { useToast } from "./ui.tsx";


/** The saved details, for the people allowed them; everyone else never asks */
export function useBillDetails() {
  const { org, access } = useOrg();
  const me = useSession();
  return useQuery({ queryKey: ["billDetails", org.id], enabled: access === "admin" || me.operator, queryFn: () => read<BillingDetails>(`/t/${org.id}/billing/details`, { poNumber: "string" }) });
}

const FIELDS = [
  ["poNumber", "PO number", 60, "text"],
  ["payablesEmail", "Invoices also go to", 254, "email"],
  ["taxId", "Tax ID", 40, "text"],
] as const;

export function BillDetailsCard() {
  const q = useBillDetails();
  if (!q.isEnabled) return null;
  return (
    <div className="card stack-tight" id="billing-details">
      <header className="card-top"><h2 className="card-h">Billing details</h2></header>
      {q.data ? <Form saved={q.data} /> : q.isError ? <Problem error={q.error} reads={[q]} /> : <Loading />}
    </div>
  );
}

function Form({ saved }: { saved: BillingDetails }) {
  const { org } = useOrg();
  const [value, setValue] = useState(saved);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const qc = useQueryClient();
  const members = useMembers(org.id);
  const joined = members.data?.filter((m) => m.status === "joined") ?? [];
  // Someone who has left is no longer asked, so the choice reads as nobody's
  const contact = joined.some((m) => m.userId === value.contactId) ? value.contactId : "";
  // With nobody chosen: the person whose address already gets the invoices, else each project's approver
  const gets = joined.find((m) => m.email.toLowerCase() === value.payablesEmail.trim().toLowerCase());
  // Only what this person changed goes, so a page opened earlier doesn't undo a colleague's change
  const change = Object.fromEntries(Object.entries({ ...value, contactId: value.contactId ?? "" }).filter(([k, v]) => v.trim() !== (saved[k as keyof BillingDetails] ?? "")));
  return (
    <form className="agree-party" onSubmit={(e) => {
      e.preventDefault();
      setBusy(true);
      api<BillingDetails>(`/t/${org.id}/billing/details`, { method: "PUT", body: change })
        .then((r) => { qc.setQueryData(["billDetails", org.id], r); setValue((now) => ({ ...r, ...Object.fromEntries(FIELDS.filter(([k]) => now[k] !== value[k]).map(([k]) => [k, now[k]])) })); toast("Saved."); }, (err) => toast(problem(err)))
        .finally(() => setBusy(false));
    }}>
      <label htmlFor="bill-contactId">Billing contact</label>
      <select id="bill-contactId" value={contact} disabled={!members.data} onChange={(e) => setValue({ ...value, contactId: e.target.value })}>
        <option value="">{gets ? `${gets.name || gets.email}, who gets the invoices` : "Each project's approver"}</option>
        {joined.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}
      </select>
      {FIELDS.map(([k, label, max, type]) => (
        <Fragment key={k}>
          <label htmlFor={`bill-${k}`}>{label}</label>
          <input id={`bill-${k}`} type={type} value={value[k]} maxLength={max} autoComplete="off" onChange={(e) => setValue({ ...value, [k]: e.target.value })} />
        </Fragment>
      ))}
      <button className="btn" disabled={busy || !Object.keys(change).length}>Save</button>
    </form>
  );
}
