// apps/web/src/pages/People.tsx - People: who belongs to the organization, their access, invitations,
// and suspended accounts (super suspends and recommissions; the person or an admin asks for it back).


import type { AccessLevel } from "@1neon/domain";
import { suspendText } from "@1neon/domain";
import { OwnLinks } from "../components/OrgFace.tsx";
import { AskDialog, useSuperAct } from "../components/Suspend.tsx";
import { RowMenu, type RowAction } from "../components/RowMenu.tsx";
import { MemberActDialog, type MemberAct } from "../components/MemberActs.tsx";
import { useState } from "react";
import { gate, Stale } from "../components/Reads.tsx";
import { useOrg, useSession, Trail, useTopBar } from "../components/Shell.tsx";
import { ago, Avatar, useAsk, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { dots } from "../lib/dots.ts";
import { problem, useMembers, useRefresh } from "../lib/hooks.ts";
import type { MemberRow } from "../lib/types.ts";


// Plain descriptions of each access level, used in the invite form and the legend
const ACCESS: Record<AccessLevel, string> = {
  viewer: "Viewer: reads and comments, and approves when named decision maker",
  editor: "Editor: also adds and changes work",
  admin: "Admin: also manages people and settings",
};


// How an invited person's email is doing, in plain words
const INVITE_STATE = { queued: "email on its way", sent: "email sent", failed: "email didn't go out" } as const;


// The member table for everyone; invites and access changes for admins
export function People() {
  const { org, canAdmin: admin, prospect, access } = useOrg();
  const act = useSuperAct();
  // The major action open in its dialog, and the account someone is asking back for
  const [acting, setActing] = useState<{ kind: MemberAct; m: MemberRow }>();
  // The invite form opens from the button beside the title
  const [inviting, setInviting] = useState(false);
  const [asking, setAsking] = useState<MemberRow>();
  // A free account's admin invites up to two more people, as editors or viewers (the API holds the limits)
  const canAdmin = admin;
  const me = useSession();
  const members = useMembers(org.id);
  const refresh = useRefresh(org.id);
  const toast = useToast();
  const ask = useAsk();
  useTopBar(<Trail full={<>{org.name} · People</>} short={org.name} />, [org.name]);

  // Change one member's access or status; the API keeps at least one admin
  const change = async (m: MemberRow, patch: Record<string, unknown>) => {
    try {
      await api(`/t/${org.id}/members/${m.userId}`, { method: "PATCH", body: { version: m.version, ...patch } });
      toast("Saved");
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };

  // A major action, from its dialog: deactivate or reactivate (with the access chosen), suspend (with super's note),
  // or recommission. A failure toasts and rethrows, so the dialog stays open with its choices
  const doAct = async (kind: MemberAct, m: MemberRow, o: { access?: AccessLevel; note?: string }) => {
    const who = m.name || m.email;
    if (kind === "suspend") return act(`/orgs/${org.id}/members/${m.userId}/suspend`, `${who} is suspended`, o.note ? { note: o.note } : {});
    if (kind === "recommission") return act(`/orgs/${org.id}/members/${m.userId}/recommission`, `${who} is recommissioned`);
    try {
      await api(`/t/${org.id}/members/${m.userId}`, { method: "PATCH", body: { version: m.version, ...(kind === "deactivate" ? { status: "deactivated" } : { status: "joined", access: o.access }) } });
      toast(kind === "deactivate" ? `${who} is deactivated` : `${who} is back, as ${o.access}`);
    } catch (e) {
      toast(problem(e));
      throw e;
    } finally {
      refresh();
    }
  };

  // neon1's access: removed by a client admin once every project is closed, and given back the same way
  const neon1Access = async (out: boolean) => {
    if (out && !(await ask({ title: "Remove neon1's access?", body: "neon1 can't open this organization until an admin gives access back.", yes: "Remove access" }))) return;
    try {
      await api(`/t/${org.id}/neon1/${out ? "remove" : "restore"}`, { method: "POST" });
      toast(out ? "neon1's access is removed" : "neon1 has access again");
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };

  // Send someone's invitation again; the API limits how often, and the row shows how it went
  const resend = async (m: MemberRow) => {
    try {
      const r = await api<MemberRow>(`/t/${org.id}/members/${m.userId}/resend`, { method: "POST" });
      toast(r.invite?.state === "sent" ? `Invitation sent again to ${m.email}` : `Invitation queued for ${m.email}`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };

  // Active people first, alphabetically; deactivated people at the end
  const list = (members.data ?? []).slice().sort((a, b) => Number(a.status === "deactivated") - Number(b.status === "deactivated") || (a.name || a.email).localeCompare(b.name || b.email));
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">People</h1>
        {canAdmin && !inviting && <button type="button" className="btn btn-primary" data-tour="invite" onClick={() => setInviting(true)}>Invite people</button>}
      </div>
      <p className="lead">Everyone here sees the same projects.</p>
      {canAdmin && inviting && <Invite onClose={() => setInviting(false)} free={prospect} />}
      <Stale reads={[members]} />
      {/* Until the list answers, no empty table */}
      {gate([members]) ?? (
        /* One row per person, as a table like Projects: person with title; email and links; seen; access; and the row's "..." */
        <div className="ptable people" role="table" aria-label="People" data-tour="people-list">
          <div className="ptr head" role="row">
            <span role="columnheader">Person</span><span role="columnheader">Email and links</span><span role="columnheader">Seen</span><span role="columnheader">Access</span><span role="columnheader"><span className="sr-only">Actions</span></span>
          </div>
          {list.map((m) => {
            // Admins change others' access; nobody changes their own here, and neon1's access is neon1's to change
            const editable = canAdmin && m.userId !== me.user.id && (!m.neon1 || me.operator);
            const hasLinks = Boolean(m.linkedin || m.businessLinkedin || m.website);
            const sub = dots(m.title, m.status === "joined" ? `seen ${ago(m.lastSeenAt)}` : m.status === "invited" && m.invite ? INVITE_STATE[m.invite.state] : "");
            // The row's actions, each opening its own dialog or asking first
            const actions: RowAction[] = [
              ...(canAdmin && m.status === "invited" ? [{ label: "Resend", run: () => void ask({ title: `Resend the invitation to ${m.email}?`, body: "They get the invitation email again.", yes: "Resend" }).then((yes) => { if (yes) void resend(m); }) }] : []),
              ...(me.operator && !m.neon1 && m.status !== "deactivated" ? [m.suspended ? { label: "Recommission", run: () => setActing({ kind: "recommission", m }) } : { label: "Suspend", run: () => setActing({ kind: "suspend", m }) }] : []),
              ...(!me.operator && m.suspended && (m.userId === me.user.id || access === "admin") ? [{ label: "Ask to recommission", run: () => setAsking(m) }] : []),
              // A client admin removes neon1's access once the work is done, or gives it back
              ...(admin && !prospect && !me.operator && m.neon1 ? [m.status === "deactivated" ? { label: "Give neon1 access again", run: () => void neon1Access(false) } : { label: "Remove neon1's access", run: () => void neon1Access(true) }] : []),
              // Deactivate keeps the person's history; reactivate restores their access
              ...(editable ? [m.status === "deactivated" ? { label: "Reactivate", run: () => setActing({ kind: "reactivate", m }) } : { label: m.status === "invited" ? "Cancel invitation" : "Deactivate", run: () => setActing({ kind: "deactivate", m }) }] : []),
            ];
            return (
              <div key={m.userId} id={`member-${m.userId}`} className={`ptr${m.status === "deactivated" ? " gone" : ""}`} role="row">
                <span role="cell" className="pp-who">
                  <Avatar id={m.userId} name={m.name || m.email} />
                  <span className="pp-id">
                    <span className="pp-name">
                      <span className="t">{m.name || <span className="muted">{m.status === "invited" ? "Name comes when they join" : "No name yet"}</span>}</span>
                      {/* Who can't sign in, or only reads, is said beside the name; a suspended account reads only (super lifts it, the person or an admin asks) */}
                      {m.status === "invited" ? <span className="tag warn">invited {ago(m.invitedAt)}</span> : m.status === "deactivated" && <span className="tag">deactivated</span>}
                      {m.suspended && <span className="tag warn" title={m.suspended.note || (m.userId === me.user.id || access === "admin" ? suspendText(m.suspended) : undefined)}>suspended</span>}
                    </span>
                    {m.title && <span className="s off-phone">{m.title}</span>}
                    {/* A phone says title and last seen on one line */}
                    {sub && <span className="s on-phone">{sub}</span>}
                  </span>
                </span>
                <span role="cell" className="pp-contact">
                  <span className="s mono">{m.email}</span>
                  {hasLinks && <span className="s"><OwnLinks linkedin={m.linkedin} businessLinkedin={m.businessLinkedin} website={m.website} /></span>}
                </span>
                {/* When they were last here; for someone invited, whether the email went out */}
                <span role="cell" className="pp-seen small off-phone">
                  {m.status === "joined" ? <span>{ago(m.lastSeenAt)}</span> : m.status === "invited" && m.invite ? <span className={`invite-${m.invite.state}`}>{INVITE_STATE[m.invite.state]}</span> : <span className="muted">–</span>}
                </span>
                <span role="cell" className="pp-role">
                  {editable && m.status !== "deactivated" ? (
                    <select aria-label={`Access for ${m.email}`} value={m.access} onChange={(e) => void change(m, { access: e.target.value })} className="sel-sm">
                      <option value="viewer">Viewer</option><option value="editor">Editor</option>{(!prospect || m.access === "admin") && <option value="admin">Admin</option>}
                    </select>
                  ) : m.neon1 ? <span className="tag client" title="neon1 keeps access while work is under way. Once every project is closed, an admin can remove it.">super</span> : <span className="tag">{m.access}</span>}
                </span>
                <span role="cell" className="ptr-more">{actions.length > 0 && <RowMenu label={`More for ${m.name || m.email}`} actions={actions} />}</span>
              </div>
            );
          })}
        </div>
      )}
      <MemberActDialog kind={acting?.kind} m={acting?.m} org={org.name} admins={list.filter((x) => x.access === "admin" && x.status !== "deactivated").length} onClose={() => setActing(undefined)} go={doAct} />
      {asking && <AskDialog open onClose={() => setAsking(undefined)} tid={org.id} scope="account" userId={asking.userId} whose={asking.userId === me.user.id ? "your account" : `${asking.name || asking.email}'s account`} />}
      {/* Legend for the access levels */}
      <h2 className="section-h">What each access level can do</h2>
      <ul className="small muted">{Object.values(ACCESS).map((a) => <li key={a}>{a}</li>)}</ul>
    </>
  );
}


/** Admins can paste addresses and customize individual invitations before sending */
function Invite({ onClose, free }: { onClose: () => void; free?: boolean }) {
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
  const list = [...new Set(emails.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
  const levels = (Object.keys(ACCESS) as AccessLevel[]).filter((a) => !free || a !== "admin");
  // Keep each person's details with their address when the pasted list changes
  const customize = (email: string, patch: typeof details[string]) => setDetails((current) => ({ ...current, [email]: { ...current[email], ...patch } }));
  // One request for every address; the API emails each person
  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      // Say what actually happened: sent now, or queued to retry (People shows when it goes out)
      const out = await api<MemberRow[]>(`/t/${org.id}/members/invite`, { method: "POST", body: { people: list.map((email) => ({ email, ...details[email], access: details[email]?.access ?? access })) } });
      const sent = out.filter((m) => m.invite?.state === "sent").length;
      toast(sent === out.length ? (out.length === 1 ? `Invitation sent to ${list[0]}` : `${out.length} invitations sent`) : `${out.length === 1 ? "Invitation" : "Invitations"} queued. People shows when ${out.length === 1 ? "it goes" : "they go"} out.`);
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
        <select id="acc" value={access} onChange={(e) => setAccess(e.target.value as AccessLevel)} style={{ maxWidth: 360 }} disabled={busy}>
          {levels.map((a) => <option key={a} value={a}>{ACCESS[a]}</option>)}
        </select>
        {free && <p className="muted small" style={{ margin: "var(--sp-1) 0 0" }}>A free account has you and up to two more people.</p>}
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
              <option value="">Default ({access})</option>
              {levels.map((a) => <option key={a} value={a}>{ACCESS[a]}</option>)}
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
