// apps/web/src/pages/agreement.tsx - /o/:slug/agreement: neon1's service agreement for this
// organization. Shows the current edition, who signed it and when, and lets a client admin sign it,
// once, against the exact text on screen (its hash goes with the signature).


import { PRIVACY_POLICY } from "../lib/site.ts";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CHOICES_AUTHORITY, UNCHOSEN, choiceLabel, type ChoicePicks, type ChoiceValues, type Signature } from "@1neon/domain";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AgreeFields, ChoiceFields, SignBox, agreeBody, agreeReady, emptyAgree, signReady, type AgreeValue, type SignValue } from "../components/billing.tsx";
import { PageIndex } from "../components/page-index.tsx";
import { PayMethodCard } from "../components/pay-method.tsx";
import { Markdown } from "../components/markdown.tsx";
import { gate } from "../components/reads.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { dateLabel, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// The current agreement, any signature, and earlier signed editions
type AgreementResponse = { edition: string; text: string; hash: string; signed?: Signature; history: (Signature & { text?: string })[]; choices: (ChoiceValues & { name: string; at: string })[]; required: boolean };


/** A signature's exact text as a downloadable file, with who signed, for whom, and when */
function signedCopy(a: AgreementResponse, h: AgreementResponse["history"][number]) {
  const text = h.text ?? (h.ref === a.edition ? a.text : "");
  const head = [`Signed by ${h.typedName} (${h.email}) on ${h.at}`, h.party ? `For ${h.party.legalName}, ${h.party.address.replace(/\s*\n\s*/g, ", ")}` : "", h.authority ?? "", `Edition ${h.ref}, SHA-256 ${h.hash}`].filter(Boolean).join("\n");
  return `data:text/markdown;charset=utf-8,${encodeURIComponent(`${text}\n\n---\n\n${head}\n`)}`;
}


/** The agreement, its signature, and Sign for a client admin */
export function AgreementPage() {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const qc = useQueryClient();
  useTopBar(<Trail full={<>{org.name} · Service agreement</>} short={org.name} />, [org.name]);
  const q = useQuery({ queryKey: ["agreement", org.id], queryFn: () => api<AgreementResponse>(`/t/${org.id}/agreement`) });
  const [sign, setSign] = useState<SignValue>({ typedName: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState<AgreeValue>(() => emptyAgree(org.name));
  // After signing, an admin's edit waits here until it's saved
  const [edit, setEdit] = useState<ChoicePicks>();
  const [confirmed, setConfirmed] = useState(false);
  // Where the reader came from (an approval waiting on this signature), so the page can lead back
  // there. Only a path inside this organization counts; anything else is ignored
  const [params] = useSearchParams();
  const asked = params.get("back") ?? "";
  const back = asked.startsWith(`/o/${org.slug}/`) && !asked.includes("//") ? asked : undefined;
  const backLabel = back?.includes("#options") ? "Back to your options" : "Back to where you were";
  const wait = gate([q]);
  if (wait || !q.data) return wait;
  const a = q.data;
  const maySign = access === "admin" && !me.operator && a.required && !a.signed;
  const submit = async () => {
    setBusy(true);
    try {
      await api(`/t/${org.id}/agreement/sign`, { method: "POST", body: { edition: a.edition, hash: a.hash, typedName: sign.typedName.trim(), consent: sign.consent, ...agreeBody(agree) } });
      toast("Signed. A copy is kept with your organization's records, and you can download it below.");
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    // The organization's record carries the signature, which unlocks approvals everywhere
    await Promise.all([q.refetch(), qc.invalidateQueries({ queryKey: ["org", org.id] })]);
    refresh();
  };
  const last = a.choices.at(-1);
  const inForce: ChoiceValues = last ? { caseStudies: last.caseStudies, naming: last.naming } : UNCHOSEN;
  const mayChoose = access === "admin" && !me.operator && a.required && a.history.length > 0;
  const changed = edit && Boolean(edit.caseStudies && edit.naming) && (edit.caseStudies !== inForce.caseStudies || edit.naming !== inForce.naming);
  const save = async () => {
    setBusy(true);
    try {
      await api(`/t/${org.id}/agreement/choices`, { method: "PUT", body: { ...edit, authorized: confirmed } });
      toast("Saved");
      await Promise.all([q.refetch(), qc.invalidateQueries({ queryKey: ["org", org.id] })]);
      setEdit(undefined);
      // Each later change is confirmed again
      setConfirmed(false);
    } catch (e) {
      toast(problem(e));
    }
    setBusy(false);
    refresh();
  };
  return (
    <div className="content agreement" style={{ maxWidth: "47.5rem" }}>
      {/* Where it stands: signed (by whom, when), waiting on an admin, or not needed */}
      {a.signed ? (
        <p className="notice ok small" role="status">Signed for {org.name} by {a.signed.typedName} ({a.signed.email.split("@")[0]}<wbr />@{a.signed.email.split("@")[1]}) on {dateLabel(a.signed.at)}, edition {a.signed.ref}.{back && <> You can approve an option now. <Link className="btn btn-primary btn-sm agreement-back" to={back}>{backLabel}</Link></>}</p>
      ) : !a.required ? (
        <p className="notice small" role="status">neon1's own organization doesn't sign its own agreement.</p>
      ) : maySign ? (
        <p className="notice small" role="status">{a.history.length ? <>Edition {a.edition} changes how payment, review, and delays work, so it's signed before your next approval. Work you already approved keeps the edition it was approved under.</> : <>Read the agreement, then sign at the bottom. You sign once for {org.name}, and it covers every project.</>}</p>
      ) : (
        <p className="notice small" role="status">Waiting for an admin of {org.name} to sign.</p>
      )}
      {/* Signed, by an admin, with nothing saved yet: the way to pay comes next, as it does in Settings */}
      {a.signed && a.required && access === "admin" && !me.operator && !org.payMethod && <PayMethodCard id="agreement-pay" lead="A quick fix is held on it when you accept the fix and charged once neon1 issues the final invoice. Other invoices are charged a few days after they're issued, unless you pay another way." />}
      <Markdown source={a.text} />
      <PageIndex key={a.edition} within=".content.agreement" />
      {maySign && (
        <form className="card sign-card" onSubmit={(e) => { e.preventDefault(); if (signReady(sign) && agreeReady(agree)) void submit(); }}>
          <AgreeFields id="agreement" value={agree} onChange={setAgree} />
          <SignBox id="agreement-sign" value={sign} onChange={setSign} />
          <p className="small muted">Signing records your typed name, the time, the details above, and a fingerprint of this exact text (edition {a.edition}). It can't be edited afterwards.</p>
          <button className="btn btn-primary" disabled={busy || !signReady(sign) || !agreeReady(agree)}>Sign for {org.name}</button>
        </form>
      )}
      {/* The choices in force: an admin changes them here; everyone else reads them */}
      {a.history.length > 0 && (mayChoose ? (
        <form className="card sign-card" id="choices" aria-labelledby="choices-h" onSubmit={(e) => { e.preventDefault(); if (changed && !busy) void save(); }}>
          <h2 id="choices-h" className="section-h">Your choices</h2>
          <ChoiceFields id="agreement-choice" value={edit ?? inForce} onChange={(v) => setEdit({ ...inForce, ...v })} />
          {changed ? <><label className="sign-consent"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} required /> {CHOICES_AUTHORITY}</label><button className="btn btn-primary" disabled={busy}>Save choices</button></> : last && <p className="small muted">Chosen by {last.name}, {dateLabel(last.at)}</p>}
        </form>
      ) : (
        <section className="kind-group" id="choices">
          <h2 className="section-h">Choices</h2>
          <ul className="small">
            <li>Anonymized case studies: {choiceLabel("caseStudies", inForce.caseStudies)}</li>
            <li>Client list: {choiceLabel("naming", inForce.naming)}</li>
          </ul>
        </section>
      ))}
      {a.history.length > 0 && (
        <section className="kind-group">
          <h2 className="section-h">Signatures</h2>
          <ul className="small">{a.history.map((h, i) => <li key={i}>Edition {h.ref}: {h.typedName} ({h.email}){h.party && <> for {h.party.legalName}</>}, {dateLabel(h.at)} <span className="opt-code">{h.hash.slice(0, 12)}</span> <a href={signedCopy(a, h)} download={`neon1-service-agreement-${h.ref}-${h.at.slice(0, 10)}.md`}>Download</a></li>)}</ul>
        </section>
      )}
      {/* Signed with somewhere to return to: the way back is at the bottom too, where the signing happened */}
      {a.signed && back && <p><Link className="btn btn-primary agreement-back" to={back}>{backLabel}</Link></p>}
      <p className="small muted"><Link to="/terms">Portal terms</Link> · <a href={PRIVACY_POLICY}>Privacy</a></p>
    </div>
  );
}
