// apps/web/src/components/PayMethod.tsx - The organization's saved card or bank account: what is saved,
// and for a client admin, saving one on Stripe's page under the payment authorization (its text is shown
// and its hash sent, like a signature), replacing it, or removing it. Used in Settings, after the
// agreement is signed, and before a quick fix is approved.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { api } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { Markdown } from "./Markdown.tsx";
import { Loading, Problem } from "./Reads.tsx";
import { dateLabel, useToast } from "./ui.tsx";
import { useOrg, useSession } from "../lib/context.ts";


type MethodResponse = {
  method: { label: string; kind: "card" | "ach"; last4: string; expMonth?: number; expYear?: number; name: string; at: string; edition: string } | null;
  authorization: { edition: string; text: string; hash: string };
  online: boolean;
  required: boolean;
  saved?: boolean;
};

/** The saved method as the API gives it, shared by every place that shows it */
export function usePayMethod() {
  const { org } = useOrg();
  return useQuery({ queryKey: ["payMethod", org.id], queryFn: () => read<MethodResponse>(`/t/${org.id}/billing/method`, { authorization: "object" }) });
}

/**
 * Back from Stripe's page (?saved=cs_...): keep what was saved now, then drop the mark from the address.
 * Mounted once per page that opens the save page
 */
function useSavedReturn() {
  const { org } = useOrg();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const qc = useQueryClient();
  const refresh = useRefresh(org.id);
  const done = useRef(false);
  useEffect(() => {
    const saved = params.get("saved");
    if (!saved || done.current) return;
    done.current = true;
    // The return stays in the address until the confirm succeeds, so a reload tries it again
    void confirm(org.id, saved).then((r) => {
      params.delete("saved");
      setParams(params, { replace: true });
      toast(r.method ? `Saved ${r.method.label}.` : "Your bank account is saved once Stripe verifies it, usually within two business days.");
    }, (e) => toast(problem(e))).finally(() => { void qc.invalidateQueries({ queryKey: ["payMethod", org.id] }); void qc.invalidateQueries({ queryKey: ["org", org.id] }); refresh(); });
  }, [params, setParams, org.id, toast, qc, refresh]);
}

const confirm = (tid: string, saved: string) => api<{ method: { label: string } | null }>(`/t/${tid}/billing/method/confirm`, { method: "POST", body: { saved } });


/**
 * What's saved, and Save or Replace and Remove for a client admin. `lead` is the sentence that says
 * why it's asked for where it appears; Settings shows none
 */
export function PayMethodCard({ lead, id = "pay-method" }: { lead?: string; id?: string }) {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const qc = useQueryClient();
  const refresh = useRefresh(org.id);
  const loc = useLocation();
  const q = usePayMethod();
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  useSavedReturn();
  // Back from Stripe can restore this page as it was left, mid-request
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  const admin = access === "admin" && !me.operator;
  // The card is why Approve is disabled, so a wait or a failure says so instead of leaving the button unexplained
  if (q.isError && !q.data) return <section className="card stack-tight pay-method" id={id}><Problem error={q.error} reads={[q]} compact /></section>;
  if (!q.data) return <section className="card stack-tight pay-method" id={id} aria-busy="true"><Loading what="Checking for a saved card…" /></section>;
  const { method, authorization, online, required, saved } = q.data;
  if (!required) return null;

  const save = async () => {
    setBusy(true);
    try {
      const back = `/1NEON${loc.pathname}${loc.search}`.replace(/[?&]saved=[^&]*/, "");
      const r = await api<{ url: string }>(`/t/${org.id}/billing/method/setup`, { method: "POST", body: { hash: authorization.hash, consent: true, back } });
      // The demo saves Stripe's test card at once, without a page
      if (r.url.startsWith("demo:")) {
        const saved = new URLSearchParams(r.url.slice(r.url.indexOf("?") + 1)).get("setup")!;
        const c = await confirm(org.id, saved);
        toast(`Saved ${c.method?.label ?? "the card"}.`);
        setOpen(false);
      } else {
        window.location.assign(r.url);
        return;
      }
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    await Promise.all([qc.invalidateQueries({ queryKey: ["payMethod", org.id] }), qc.invalidateQueries({ queryKey: ["org", org.id] })]);
    refresh();
  };
  const remove = async () => {
    setRemoving(false);
    try {
      await api(`/t/${org.id}/billing/method`, { method: "DELETE", once: true });
      toast("Removed.");
    } catch (e) {
      toast(problem(e));
    }
    await Promise.all([qc.invalidateQueries({ queryKey: ["payMethod", org.id] }), qc.invalidateQueries({ queryKey: ["org", org.id] })]);
    refresh();
  };

  return (
    <section className="card stack-tight pay-method" id={id} aria-labelledby={`${id}-h`}>
      <header className="card-top">
        <h2 className="card-h" id={`${id}-h`}>Card or bank account</h2>
        {lead && <p>{lead}</p>}
      </header>
      {method ? (
        <p className="pay-method-saved"><strong>{method.label}</strong>{method.expMonth && method.expYear ? <span className="muted"> · expires {String(method.expMonth).padStart(2, "0")}/{String(method.expYear).slice(-2)}</span> : null}<br /><span className="small muted">Saved by {method.name}, {dateLabel(method.at)}</span></p>
      ) : (
        <p className="small muted">{saved && !method ? "One is saved." : admin ? "None saved." : `None saved. An admin of ${org.name} saves one.`}</p>
      )}
      {admin && !online && <p className="small muted">Card saving is paused. Try again later.</p>}
      {admin && online && (open ? (
        <form className="stack-tight" onSubmit={(e) => { e.preventDefault(); if (agreed && !busy) void save(); }}>
          <div className="pay-auth small"><Markdown source={authorization.text} /></div>
          <label className="sign-consent"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required /> I agree to this authorization for {org.name}.</label>
          <div className="line">
            <button className="btn btn-primary btn-sm" disabled={!agreed || busy}>Continue to Stripe</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : removing && method ? (
        <div className="stack-tight" role="group" aria-label="Remove the saved method">
          <p className="small">Invoices waiting for a charge are then paid from 1NEON.</p>
          <div className="line">
            <button className="btn btn-danger btn-sm" onClick={() => void remove()}>Remove {method.label}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setRemoving(false)}>Keep it</button>
          </div>
        </div>
      ) : (
        <div className="line">
          <button className={`btn btn-sm ${method ? "btn-ghost" : "btn-primary"}`} onClick={() => setOpen(true)}>{method ? "Replace" : "Save a card or bank account"}</button>
          {method && <button className="btn btn-ghost btn-sm" onClick={() => setRemoving(true)}>Remove</button>}
        </div>
      ))}
    </section>
  );
}
