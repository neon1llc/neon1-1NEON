// apps/web/src/pages/invite-people.tsx - Batch invitation form with optional details for each new person.


import type { AccessLevel } from "@1neon/domain";
import { useState } from "react";
import { useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import type { MemberRow } from "../lib/types.ts";
import { useOrg } from "../lib/context.ts";
import "../styles/split/settings.css";


/** The addresses in what was pasted, once each. A mail program copies "Dana Lee <dana@example.com>": the one in the brackets is meant */
export const addresses = (typed: string): string[] =>
  [...new Set(typed.replace(/(^|[,;\n])\s*(?:"[^"\n]*"\s*|[^,;\n<>"@]*)<([^<>]*)>/g, "$1 $2 ").replace(/[<>]/g, " ").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];


/** Admins can paste addresses and customize individual invitations before sending */
export function InvitePeople({ onClose, free, accessLabels }: { onClose: () => void; free?: boolean; accessLabels: Record<AccessLevel, string> }) {
  const { org } = useOrg();
  const refresh = useRefresh(org.id);
  const toast = useToast();
  const [emails, setEmails] = useState("");
  const [access, setAccess] = useState<AccessLevel>("editor");
  const [customizing, setCustomizing] = useState(false);
  const [details, setDetails] = useState<Record<string, { name?: string; title?: string; access?: AccessLevel }>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Accept commas, semicolons, spaces, or new lines between addresses
  const list = addresses(emails);
  const levels = (Object.keys(accessLabels) as AccessLevel[]).filter((a) => !free || a !== "admin");
  // Keep each person's details with their address when the pasted list changes
  const customize = (email: string, patch: typeof details[string]) => setDetails((current) => ({ ...current, [email]: { ...current[email], ...patch } }));
  // One request for every address; the API emails each person
  const submit = async () => {
    // Name the address itself: in a pasted list, "person 7" is a count nobody makes
    const bad = list.filter((email) => !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email));
    if (bad.length) return setError(bad.length === 1 ? `${bad[0]} isn't an email address.` : `These aren't email addresses: ${bad.join(", ")}.`);
    setBusy(true);
    setError("");
    try {
      // Say what actually happened: sent now, queued to retry (People shows when it goes out), or already in the organization
      const out = await api<MemberRow[]>(`/t/${org.id}/members/invite`, { method: "POST", body: { people: list.map((email) => ({ email, ...details[email], access: details[email]?.access ?? access })) } });
      const there = out.filter((m) => m.status === "joined");
      const fresh = out.filter((m) => m.status !== "joined");
      const sent = fresh.filter((m) => m.invite?.state === "sent").length;
      const failed = fresh.filter((m) => m.invite?.state === "failed");
      const said = [
        fresh.length === 0 ? "" : failed.length ? `The invitation to ${failed.map((m) => m.email).join(", ")} didn't send. Resend it from People` : sent === fresh.length ? (fresh.length === 1 ? `Invitation sent to ${fresh[0]!.email}` : `${fresh.length} invitations sent`) : `${fresh.length === 1 ? "Invitation" : "Invitations"} queued. People shows when ${fresh.length === 1 ? "it goes" : "they go"} out`,
        there.length === 0 ? "" : `Already in ${org.name}: ${there.map((m) => m.email).join(", ")}`,
      ].filter(Boolean);
      toast(`${said.join(". ")}.`);
      setEmails("");
      onClose();
    } catch (e) {
      setError(problem(e));
    }
    setBusy(false);
    refresh();
  };
  return (
    <form className="card form" style={{ marginBottom: "var(--sp-5)" }} onSubmit={(e) => { e.preventDefault(); if (list.length) void submit(); }}>
      {/* Addresses, then the access level they all get */}
      <div>
        <label htmlFor="emails">Email addresses</label>
        <textarea id="emails" value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="e.g. dana@example.com, lee@example.com" style={{ minHeight: 64 }} autoFocus disabled={busy} />
        <p className="muted small" style={{ margin: "var(--sp-1) 0 0" }}>They get an email from neon1 with a link to sign in. Only invited emails can sign in.</p>
      </div>
      <div>
        <label htmlFor="acc">Access</label>
        <select id="acc" value={access} onChange={(e) => setAccess(e.target.value as AccessLevel)} disabled={busy}>
          {levels.map((a) => <option key={a} value={a}>{accessLabels[a]}</option>)}
        </select>
        {free && <p className="muted small" style={{ margin: "var(--sp-1) 0 0" }}>A free account has you and up to two more editors, plus up to five viewers.</p>}
      </div>
      {list.length > 0 && <div className="form">
        <button type="button" className="btn btn-ghost" aria-expanded={customizing} onClick={() => setCustomizing(!customizing)} disabled={busy}>
          {customizing ? "Hide individual details" : "Add names, titles, and individual access"}
        </button>
        {customizing && list.map((email, index) => (
          <fieldset key={email} className="need" disabled={busy}>
            <legend className="small">{email}</legend>
            <div><label htmlFor={`invite-name-${index}`}>Name (optional)</label><input id={`invite-name-${index}`} value={details[email]?.name ?? ""} maxLength={80} onChange={(e) => customize(email, { name: e.target.value })} /></div>
            <div><label htmlFor={`invite-title-${index}`}>Title (optional)</label><input id={`invite-title-${index}`} value={details[email]?.title ?? ""} maxLength={80} onChange={(e) => customize(email, { title: e.target.value })} /></div>
            <div><label htmlFor={`invite-access-${index}`}>Access</label><select id={`invite-access-${index}`} value={details[email]?.access ?? ""} onChange={(e) => customize(email, { access: (e.target.value || undefined) as AccessLevel | undefined })}>
              <option value="">Default ({accessLabels[access]})</option>
              {levels.map((a) => <option key={a} value={a}>{accessLabels[a]}</option>)}
            </select></div>
          </fieldset>
        ))}
      </div>}
      {error && <p className="notice" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn btn-primary" disabled={!list.length || busy}>{busy ? "Sending…" : `Send ${list.length > 1 ? `${list.length} invitations` : "invitation"}`}</button>
        <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
