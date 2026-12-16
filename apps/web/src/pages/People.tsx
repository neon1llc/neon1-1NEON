// apps/web/src/pages/People.tsx - People: who belongs to the organization, their access, invitations,
// and suspended accounts (super suspends and recommissions; the person or an admin asks for it back).


import type { AccessLevel } from "@1neon/domain";
import { suspendText } from "@1neon/domain";
import { OwnLinks } from "../components/OrgFace.tsx";
import { AskDialog, useSuperAct } from "../components/Suspend.tsx";
import { Act, Acts } from "../components/Act.tsx";
import { MemberActDialog, type MemberAct } from "../components/MemberActs.tsx";
import { Ban, MailPlus, RotateCcw, ShieldCheck, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { gate, Stale } from "../components/Reads.tsx";
import { useOrg, useSession, Trail, useTopBar } from "../components/Shell.tsx";
import { ago, Avatar, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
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
  // A new account can't invite people or change access; that opens once neon1 and it are working together
  const canAdmin = admin && !prospect;
  const me = useSession();
  const members = useMembers(org.id);
  const refresh = useRefresh(org.id);
  const toast = useToast();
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
      {canAdmin && inviting && <Invite onClose={() => setInviting(false)} />}
      <Stale reads={[members]} />
      {/* Until the list answers, no empty table */}
      {gate([members]) ?? (
        /* One row per person: avatar; name and access on line one; email and when they were last seen on line two, under the name; actions at the end */
        <ul className="rp-list" data-tour="people-list" aria-label="People">
          {list.map((m) => {
            // Admins change others' access; nobody changes their own here, and neon1's access is neon1's to change
            const editable = canAdmin && m.userId !== me.user.id && (!m.neon1 || me.operator);
            const hasLinks = Boolean(m.linkedin || m.businessLinkedin || m.website);
            return (
              <li key={m.userId} id={`member-${m.userId}`} className={`rp rp-wrap rp-person${m.status === "deactivated" ? " gone" : ""}`}>
                <span className="rp-lead"><Avatar id={m.userId} name={m.name || m.email} /></span>
                <div className="rp-body">
                  <div className="rp-line1">
                    <span className="rp-name">
                    <span className="rp-t">{m.name || <span className="muted">{m.status === "invited" ? "Name comes when they join" : "No name yet"}</span>}</span>
                    {/* Who can't sign in, or only reads, is said beside the name */}
                    {m.status === "invited" ? <span className="tag warn">invited {ago(m.invitedAt)}</span> : m.status === "deactivated" && <span className="tag">deactivated</span>}
                    {/* A suspended account reads only. super suspends and lifts; the person, or an admin, asks for it back */}
                    {m.suspended && <span className="tag warn" title={m.suspended.note || (m.userId === me.user.id || access === "admin" ? suspendText(m.suspended) : undefined)}>suspended</span>}
                    </span>
                    <span className="rp-role">
                      {editable && m.status !== "deactivated" ? (
                        <select aria-label={`Access for ${m.email}`} value={m.access} onChange={(e) => void change(m, { access: e.target.value })} className="sel-sm">
                          <option value="viewer">Viewer</option><option value="editor">Editor</option><option value="admin">Admin</option>
                        </select>
                      ) : m.neon1 ? <span className="tag client" title="super reaches every organization, and only super changes its access">super</span> : <span className="tag">{m.access}</span>}
                    </span>
                  </div>
                  {m.title && <div className="rp-s rp-job">{m.title}</div>}
                  <div className="rp-s rp-line2">
                    <span className="mono rp-email">{m.email}</span>
                    {m.status === "joined" && <span>seen {ago(m.lastSeenAt)}</span>}
                    {/* Whether the invitation email actually went out */}
                    {m.status === "invited" && m.invite && <span className={`invite-${m.invite.state}`}>{INVITE_STATE[m.invite.state]}</span>}
                  </div>
                  {hasLinks && <div className="rp-s rp-line3"><OwnLinks linkedin={m.linkedin} businessLinkedin={m.businessLinkedin} website={m.website} /></div>}
                </div>
                {/* The person's actions, each a two-press button that asks before acting */}
                <span className="rp-acts">
                  <Acts>
                      {canAdmin && m.status === "invited" && <Act icon={MailPlus} label="Resend" confirm={{ title: `Resend the invitation to ${m.email}?`, body: "They get the invitation email again.", yes: "Resend" }} run={() => void resend(m)} />}
                      {me.operator && !m.neon1 && m.status !== "deactivated" && (m.suspended
                        ? <Act icon={ShieldCheck} label="Recommission" run={() => setActing({ kind: "recommission", m })} />
                        : <Act icon={Ban} label="Suspend" tone="danger" run={() => setActing({ kind: "suspend", m })} />)}
                      {!me.operator && m.suspended && (m.userId === me.user.id || access === "admin") && <Act icon={RotateCcw} label="Ask to recommission" run={() => setAsking(m)} />}
                      {/* Deactivate keeps the person's history; reactivate restores their access */}
                      {editable && (m.status === "deactivated"
                        ? <Act icon={UserCheck} label="Reactivate" run={() => setActing({ kind: "reactivate", m })} />
                        : <Act icon={UserX} label={m.status === "invited" ? "Cancel invitation" : "Deactivate"} tone="danger" run={() => setActing({ kind: "deactivate", m })} />)}
                    </Acts>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <MemberActDialog kind={acting?.kind} m={acting?.m} org={org.name} admins={list.filter((x) => x.access === "admin" && x.status !== "deactivated").length} onClose={() => setActing(undefined)} go={doAct} />
      {asking && <AskDialog open onClose={() => setAsking(undefined)} tid={org.id} scope="account" userId={asking.userId} whose={asking.userId === me.user.id ? "your account" : `${asking.name || asking.email}'s account`} />}
      {/* Legend for the access levels */}
      <h2 className="section-h">What each access level can do</h2>
      <ul className="small muted">{Object.values(ACCESS).map((a) => <li key={a}>{a}</li>)}</ul>
    </>
  );
}


/** Admins invite one or more people by email with one access level */
function Invite({ onClose }: { onClose: () => void }) {
  const { org } = useOrg();
  const refresh = useRefresh(org.id);
  const toast = useToast();
  const [emails, setEmails] = useState("");
  const [access, setAccess] = useState<AccessLevel>("editor");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Accept commas, semicolons, spaces, or new lines between addresses
  const list = emails.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean);
  // One request for every address; the API emails each person
  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      // Say what actually happened: sent now, or queued to retry (People shows when it goes out)
      const out = await api<MemberRow[]>(`/t/${org.id}/members/invite`, { method: "POST", body: { people: list.map((email) => ({ email, access })) } });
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
        <textarea id="emails" value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="e.g. dana@example.com, lee@example.com" style={{ minHeight: 64 }} autoFocus />
        <p className="muted small" style={{ margin: "var(--sp-1) 0 0" }}>They get an email from neon1 with a link to sign in. Only invited emails can sign in.</p>
      </div>
      <div>
        <label htmlFor="acc">Access</label>
        <select id="acc" value={access} onChange={(e) => setAccess(e.target.value as AccessLevel)} style={{ maxWidth: 360 }}>
          {(Object.keys(ACCESS) as AccessLevel[]).map((a) => <option key={a} value={a}>{ACCESS[a]}</option>)}
        </select>
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      <div className="actions">
        <button className="btn btn-primary" disabled={!list.length || busy}>{busy ? "Sending…" : `Send ${list.length > 1 ? `${list.length} invitations` : "invitation"}`}</button>
        <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
