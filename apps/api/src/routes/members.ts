// apps/api/src/routes/members.ts - People in one organization: the member list, invitations (queued
// through the outbox with the membership), resends, and access changes.


import { MESSAGES, SECURITY_EMAIL } from "@neon1llc/signup-guard";
import { emailProblem } from "../lib/vet.ts";
import { awaitsYes, clientOrg, memberView, InviteInput, UpdateMemberInput, changeRecord, isClosed, isProspect, prospectSeatsRefusal, stagesFor, cleanName, nameProblem, withOwnName, sharesProfile, newId, type Member, type Project, type Tenant, type User, isApprover } from "@1neon/domain";
import { actorId, body, defined, fail, need, now, who } from "../lib/http.ts";
import { endFeed } from "../lib/calfeed.ts";
import type { App, Kit } from "../lib/kit.ts";
import type { Context } from "hono";
import type { Env } from "../lib/http.ts";
import { outboxOp } from "../outbox.ts";
import { ConflictError, type WriteOp } from "../store/types.ts";
import { settling } from "../charges.ts";


// A person's access, title, or status change, in words ("access Member → Admin")
function memberRecord(m: Member, next: Member) {
  const who = m.name || m.email;
  const status: Record<string, string> = { invited: "Invited", joined: "Active", deactivated: "Deactivated" };
  const changes: string[] = [];
  if (m.access !== next.access) changes.push(`access ${cap(m.access)} → ${cap(next.access)}`);
  if ((m.title ?? "") !== (next.title ?? "")) changes.push(next.title ? `title "${m.title || "none"}" → "${next.title}"` : "title cleared");
  if (m.status !== next.status) changes.push(next.status === "deactivated" ? "deactivated" : m.status === "deactivated" ? "reactivated" : `status ${status[m.status] ?? m.status} → ${status[next.status] ?? next.status}`);
  return changeRecord(`Updated ${who}`, changes);
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Invitation emails one free account may send, resends included. Its seats hold seven people, so this leaves room for
// changes of mind
const FREE_INVITES = { daily: 10, monthly: 30 } as const;


// Member routes: list, invite, change, resend, and neon1's own place in an organization
export function memberRoutes(app: App, k: Kit) {
  const { d, repo, cfg, drainNow, approving } = k;

  // Members, with their current profile details once they've joined; anyone else shows as this organization has them
  app.get("/t/:tid/members", async (c) => {
    need(c, "read");
    const members = await repo.listMembers(c.get("tenant").id);
    const users = await Promise.all(members.map((m) => (sharesProfile(m) ? repo.getUser(m.userId) : undefined)));
    const { user, actor } = who(c);
    const viewer = { operator: actor.operator, admin: c.get("access") === "admin", userId: user.id };
    // Phone numbers stay on the person's own profile; organizations they share don't see them
    // neon1's own people are marked, so the page can show their access as neon1's to change
    return c.json(members.map((m, i) => withOwnName({ ...memberView(waits(m) ? { ...m, status: "invited" as const } : m, viewer), name: users[i]?.name || m.name, title: users[i]?.title || m.title, neon1: cfg.operatorEmails.includes(m.email.toLowerCase()), linkedin: users[i]?.linkedin, businessLinkedin: users[i]?.businessLinkedin, website: users[i]?.website })));
  });

  /** Whether this person still has to accept (routes/me.ts). neon1's own people never do */
  const waits = (m: Member) => awaitsYes(m) && !cfg.operatorEmails.includes(m.email.toLowerCase());

  /**
   * Managing people: a confirmed admin, as admin actions are. A free account's admin, who often has no passkey
   * or app yet, may instead confirm with an emailed code, since it can add only two editors or viewers
   */
  async function mayManage(c: Context<Env>) {
    if (!isProspect(c.get("tenant"))) return need(c, "manage_people");
    if (!who(c).actor.operator && c.get("access") !== "admin") fail(403, "forbidden", "Your access level doesn't allow that.");
    await approving(c);
  }

  // A free account's active people, neon1 aside: the ones its seats count
  const RANK = { viewer: 0, editor: 1, admin: 2 } as const;
  const activePeople = async (tid: string) => (await repo.listMembers(tid)).filter((m) => m.status !== "deactivated" && !cfg.operatorEmails.includes(m.email.toLowerCase()));

  /**
   * Count `n` invitation emails about to go out, and refuse them once a free account has sent its share. Call what it
   * returns with how many were queued: only those stay counted
   */
  async function countInvites(c: Context<Env>, n: number): Promise<(queued: number) => Promise<void>> {
    const t = c.get("tenant");
    if (n === 0 || !isProspect(t) || who(c).actor.operator) return async () => {};
    const day = now().slice(0, 10), month = day.slice(0, 7), at = Math.floor(Date.now() / 1000);
    const [today, lately] = await Promise.all([
      repo.table.increment("COUNTER", `INVITE#${t.id}#${day}`, n, at + 2 * 86_400),
      repo.table.increment("COUNTER", `INVITE#${t.id}#${month}`, n, at + 32 * 86_400),
    ]);
    const queued = async (sent: number) => {
      if (sent < n) await Promise.all([day, month].map((span) => repo.table.increment("COUNTER", `INVITE#${t.id}#${span}`, sent - n)));
    };
    if (today <= FREE_INVITES.daily && lately <= FREE_INVITES.monthly) return queued;
    await queued(0);
    fail(429, "too_many_invites", `A free account sends up to ${FREE_INVITES.daily} invitations a day and ${FREE_INVITES.monthly} a month. Try again ${today > FREE_INVITES.daily ? "tomorrow" : "next month"}, or email hello@neon1.tech.`);
  }

  // Invite: create the person if new, add the membership, create the Cognito user, and email the link
  app.post("/t/:tid/members/invite", async (c) => {
    await mayManage(c);
    const t = c.get("tenant");
    const { people } = await body(c, InviteInput);
    // Once a client admin removes neon1, only the restore route (which asks them to confirm it's them) brings it back
    if (t.neon1Out && people.some((p) => cfg.operatorEmails.includes(p.email.toLowerCase()))) fail(409, "neon1_out", "neon1's access was removed. Give it back from Settings, which asks you to confirm it's you.");
    // neon1's access stays neon1's to change, as in PATCH below: inviting it again neither raises it nor brings it back
    if (!who(c).actor.operator) for (const p of people.filter((x) => cfg.operatorEmails.includes(x.email.toLowerCase()))) {
      const uid = await repo.userIdForEmail(p.email);
      const m = uid ? await repo.getMember(t.id, uid) : undefined;
      if (m && (m.status === "deactivated" || RANK[p.access] > RANK[m.access])) fail(403, "neon1_only", "neon1's access is managed by neon1. Write to hello@neon1.tech to change it.");
    }
    // A free account's seats are counted against this revision, so two invitations at once can't both pass
    let seats = isProspect(t) ? await repo.membershipRev(t.id) : undefined;
    // A free account invites two more editors and up to five viewers, never admins
    if (isProspect(t)) {
      if (people.some((p) => p.access === "admin")) fail(403, "free_access", "A free account invites people as editors or viewers.");
      const now_ = await activePeople(t.id);
      const adding = people.filter((p, i) => !now_.some((m) => m.email.toLowerCase() === p.email.toLowerCase()) && people.findIndex((q) => q.email.toLowerCase() === p.email.toLowerCase()) === i);
      // Someone invited again with more access takes the seat that access needs
      const raised = now_.map((m) => { const p = people.find((q) => q.email.toLowerCase() === m.email.toLowerCase()); return p && RANK[p.access] > RANK[m.access] ? { ...m, access: p.access } : m; });
      const full = prospectSeatsRefusal(now_, [...raised, ...adding]);
      if (full) fail(403, "free_people", full);
    }
    const inviter = who(c).user;
    // Every new address gets the sign-up form's email check first (a real mail domain, not a throwaway),
    // so no invite goes to a mailbox that can't get it; nobody is invited until all pass
    const problems = await Promise.all(people.map(async (p) => {
      if (await repo.userIdForEmail(p.email)) return undefined;
      const refused = await d.guard?.check(p.email);
      if (refused) return `${p.email}: ${MESSAGES[refused]} If this is wrong, email ${SECURITY_EMAIL}.`;
      const x = await emailProblem(d.vetting, p.email);
      return x ? `${p.email}: ${x}` : undefined;
    }));
    // A name typed for someone else meets the same rule as their own; only neon1 may use neon1's names
    const named = people.map((p) => {
      const x = p.name ? nameProblem(p.name, { neon1: who(c).actor.operator || cfg.operatorEmails.includes(p.email.toLowerCase()) }) : undefined;
      return x ? `${p.email}: ${x}` : undefined;
    });
    const first = [...problems, ...named].find(Boolean);
    if (first) fail(400, "check_fields", first);
    // Someone already here gets no email
    const here = isProspect(t) ? new Set((await activePeople(t.id)).map((m) => m.email.toLowerCase())) : undefined;
    const counted = await countInvites(c, here ? new Set(people.map((p) => p.email.toLowerCase()).filter((x) => !here.has(x))).size : 0);
    const out: Member[] = [];
    let queued = 0;
    try {
      for (const p of people.map((x) => ({ ...x, name: cleanName(x.name) }))) {
        let uid = await repo.userIdForEmail(p.email);
        const ts = now();
        // Someone new is saved with their membership below, so an invitation that fails leaves nobody behind
        let person: WriteOp[] = [];
        if (!uid) {
          uid = newId("u");
          person = repo.newUserOps({ id: uid, email: p.email, name: p.name, title: p.title, phone: "", operator: false, strongAuth: false, theme: "providence", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: inviter.id });
        }
        const existing = await repo.getMember(t.id, uid);
        // Already a member: invited again with more access, they get it (as Google Drive does when you share again
        // with a higher role); never less, which stays a change on People. A deactivated member is re-invited
        // Invited back: any calendar address from before is gone for good
        if (existing?.status === "deactivated") await endFeed(repo, uid, t.id);
        if (existing && existing.status !== "deactivated") {
          if (RANK[p.access] <= RANK[existing.access]) { out.push(existing); continue; }
          const next: Member = { ...existing, access: p.access, version: existing.version + 1, updatedAt: ts, updatedBy: inviter.id };
          await repo.table.write([repo.memberOp(next, { version: existing.version }), repo.membershipRevOp(t.id, seats ?? await repo.membershipRev(t.id)), repo.auditOp({ tenantId: t.id, actorId: inviter.id, action: "member.updated", target: uid, ...(memberRecord(existing, next) ?? { summary: `${p.email} is now ${p.access}` }) })]);
          if (seats !== undefined) seats++;
          out.push(next);
          continue;
        }
        const m: Member = {
          tenantId: t.id,
          userId: uid,
          email: p.email,
          // Invited back without one, they keep the name and title they had here
          name: p.name || (existing?.name ?? ""),
          title: p.title || (existing?.title ?? ""),
          access: p.access,
          status: "invited",
          invitedBy: inviter.id,
          invitedAt: ts,
          // Leaving and coming back never lifts what super placed on the account
          ...(existing?.suspended ? { suspended: existing.suspended } : {}),
          ...(existing?.off ? { off: existing.off } : {}),
          version: (existing?.version ?? 0) + 1,
          createdAt: existing?.createdAt ?? ts,
          updatedAt: ts,
          updatedBy: inviter.id,
        };
        // The Cognito user exists before the email goes out, so the link works on first click
        await d.directory.ensureUser(p.email);
        const rev = seats ?? await repo.membershipRev(t.id);
        // The membership and its invitation email are queued together; the email's state shows on People
        const invite = inviteOutbox(t, m, inviter);
        m.invite = { state: "queued", queuedAt: invite.at };
        // One transaction: the person if new, membership, membership revision, invitation outbox row, and audit event
        await repo.table.write([...person, repo.memberOp(m, existing ? { version: existing.version } : { create: true }), repo.membershipRevOp(t.id, rev), invite.op, repo.auditOp({ tenantId: t.id, actorId: inviter.id, action: "member.invited", target: uid, summary: `Invited ${p.email} as ${p.access}` })]);
        queued++;
        if (seats !== undefined) seats++;
        // Again now that the invitation is saved: bright may have ended this sign-in in between (lib/bright-erased.ts)
        await d.directory.ensureUser(p.email).catch((e) => console.error(JSON.stringify({ level: "error", message: "invited sign-in not checked", member: uid, error: (e as Error).name || "Error" })));
        if ((d.outbox ?? "inline") === "inline") await drainNow([invite.op]);
        out.push((await repo.getMember(t.id, uid)) ?? m);
      }
    } finally {
      await counted(queued);
    }
    return c.json(out, 201);
  });

  /** An invitation email's outbox row; its createdAt doubles as the membership's invite.queuedAt. Its link opens the
   * organization itself, so someone already in another one is still asked (web lib/invitations.ts) */
  function inviteOutbox(t: Tenant, m: Member, inviter: User) {
    const op = outboxOp(`I#${newId()}`, { kind: "invite", tenantId: t.id, userId: m.userId, email: m.email, orgName: t.name, inviter: inviter.name || "neon1", url: `${cfg.publicUrl}/1NEON/o/${t.slug}/workspace?email=${encodeURIComponent(m.email)}` });
    return { op, at: String(("put" in op && op.put.createdAt) || now()) };
  }

  // Send the invitation again, for someone who hasn't joined. At most once every ten minutes per person,
  // unless the last one has already given up
  app.post("/t/:tid/members/:uid/resend", async (c) => {
    await mayManage(c);
    const t = c.get("tenant");
    const m = await repo.getMember(t.id, c.req.param("uid"));
    if (!m || !waits(m)) fail(400, "not_invited", "Only someone who hasn't joined yet can get the invitation again.");
    if (m.invite && m.invite.state !== "failed" && Date.now() - Date.parse(m.invite.queuedAt) < 10 * 60 * 1000) fail(429, "resend_soon", "The invitation was sent in the last ten minutes. Give it a little longer.");
    const counted = await countInvites(c, 1);
    const invite = inviteOutbox(t, m, who(c).user);
    const next: Member = { ...m, status: "invited", invite: { state: "queued", queuedAt: invite.at }, version: m.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    // One transaction: the membership's invite state and the new outbox row
    await repo.table.write([repo.memberOp(next, { version: m.version }), invite.op]).catch(async (e) => { await counted(0); throw e; });
    if ((d.outbox ?? "inline") === "inline") await drainNow([invite.op]);
    return c.json((await repo.getMember(t.id, m.userId)) ?? next);
  });

  // Change access or deactivate (never neon1's own membership, unless neon1 does it). An organization always keeps at least one active admin: the check
  // reads the membership revision first and the write bumps it, so a concurrent change to anyone
  // else's membership makes this write fail instead of both passing the count
  app.patch("/t/:tid/members/:uid", async (c) => {
    await mayManage(c);
    const t = c.get("tenant");
    const rev = await repo.membershipRev(t.id);
    const m = await repo.getMember(t.id, c.req.param("uid"));
    if (!m) fail(404, "not_found", "That person isn't in this organization.");
    // Client admins manage their own people; neon1's access stays neon1's to change (Pradeep, 2026-11-09)
    if (cfg.operatorEmails.includes(m.email.toLowerCase()) && !who(c).actor.operator) fail(403, "neon1_only", "neon1's access is managed by neon1. Write to hello@neon1.tech to change it.");
    const input = await body(c, UpdateMemberInput);
    if (isProspect(t) && input.access === "admin" && m.access !== "admin") fail(403, "free_access", "A free account has one admin; others are editors or viewers.");
    const next: Member = { ...m, ...defined({ access: input.access, title: input.title, status: input.status }), version: m.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    // Only the person can join: someone who never did stays invited, or is invited again, until they accept (routes/me.ts)
    if (next.status === "joined" && m.status !== "joined" && !m.joinedAt && !cfg.operatorEmails.includes(m.email.toLowerCase())) next.status = "invited";
    // A viewer made an editor, or someone brought back, takes a free seat that has to be there
    if (isProspect(t) && !cfg.operatorEmails.includes(m.email.toLowerCase())) {
      const before = await activePeople(t.id);
      const after = [...before.filter((x) => x.userId !== m.userId), ...(next.status === "deactivated" ? [] : [next])];
      const full = prospectSeatsRefusal(before, after);
      if (full) fail(403, "free_people", full);
    }
    // The admin an organization must keep is one who can act: an invitation nobody took up yet isn't one
    const isAdmin = (x: Member) => x.access === "admin" && x.status === "joined" && !waits(x);
    if (isAdmin(m) && !isAdmin(next)) {
      const admins = (await repo.listMembers(t.id)).filter(isAdmin);
      if (admins.length <= 1) fail(400, "last_admin", "An organization needs at least one admin.");
    }
    try {
      await repo.table.write([repo.memberOp(next, { version: input.version }), repo.membershipRevOp(t.id, rev), repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "member.updated", target: m.userId, ...(memberRecord(m, next) ?? { summary: `Updated ${m.email}` }) })]);
    } catch (e) {
      // Someone changed this organization's people at the same moment; nothing was saved
      if (e instanceof ConflictError) fail(409, "conflict", "Someone changed this organization's people at the same time. Reload and try again.");
      throw e;
    }
    // A decision maker who leaves is no longer named on their projects, so approvals and their reminders fall
    // back to the organization's admins at once instead of waiting on someone who can't sign in (canApprove)
    // A private calendar address ends with its person's place here, and is ended again when they come back in case
    // the first try failed: returning never brings an old address back. A failure here must not stop what follows
    if ((next.status === "deactivated") !== (m.status === "deactivated")) await endFeed(repo, m.userId, t.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "calendar address not ended", name: (e as Error).name })));
    if (next.status === "deactivated" && m.status !== "deactivated") {
      const named = (p: Project) => p.people.some((x) => x.userId === m.userId && isApprover(x));
      // A project someone saved at the same moment is read again
      for (const { id } of (await repo.listProjects(t.id)).filter(named)) await settling(async () => {
        const p = await repo.getProject(t.id, id);
        if (!p || !named(p)) return;
        // Someone who approved beside their own role keeps the role on record
        const people = p.people.filter((x) => !(x.userId === m.userId && x.role === "decision_maker")).map((x) => (x.userId === m.userId && x.approves ? (({ approves: _approves, ...rest }) => rest)(x) : x));
        const others = people.some(isApprover);
        await repo.table.write([
          repo.projectOp({ ...p, people, version: p.version + 1, updatedAt: now(), updatedBy: actorId(c) }, { version: p.version }),
          repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "project.updated", target: p.id, summary: `${p.key}: ${m.name || m.email} left${others ? ". The others named to approve still can" : ", so the organization's admins decide until a new decision maker is named"}` }),
        ]);
      });
    }
    return c.json(next);
  });

  // neon1's access (decision 2, Pradeep, 2026-12-18): it stays while any project is under way, so the work can
  // finish. Once every project is closed, archived, or deleted, a client admin can remove it, after confirming
  // it's them, and bring it back the same way. Both are recorded in the organization's activity
  const neon1Access = async (c: Context<Env>, out: boolean) => {
    const t = c.get("tenant");
    const { user, actor } = who(c);
    if (actor.operator || c.get("access") !== "admin") fail(403, "admin_only", "An admin of your organization decides neon1's access.");
    if (isProspect(t)) fail(409, "not_client", "neon1 has no access to change in a free account.");
    await approving(c);
    if (out) {
      const open = (await repo.listProjects(t.id)).filter((p) => !p.deletedAt && !p.archived && !isClosed(stagesFor(t, p), p.stageId));
      if (open.length) fail(409, "work_open", `neon1 keeps access while work is under way. Close or archive ${open.length === 1 ? `${open[0]!.key} first` : `these ${open.length} projects first: ${open.map((p) => p.key).join(", ")}`}.`);
    }
    if (Boolean(t.neon1Out) === out) return c.json(clientOrg(t, actor.operator, c.get("access") === "admin"));
    const ts = now();
    const next: Tenant = { ...t, neon1Out: out ? { at: ts, by: user.id, name: user.name || user.email } : undefined, version: t.version + 1, updatedAt: ts, updatedBy: user.id };
    // neon1's own memberships follow, so People shows it as it stands
    const ours = (await repo.listMembers(t.id)).filter((m) => cfg.operatorEmails.includes(m.email.toLowerCase()) && (out ? m.status !== "deactivated" : m.status === "deactivated"));
    const rev = await repo.membershipRev(t.id);
    try {
      await repo.table.write([
        repo.tenantOp(next, { version: t.version }),
        ...ours.map((m) => repo.memberOp({ ...m, status: out ? "deactivated" : "joined", version: m.version + 1, updatedAt: ts, updatedBy: user.id }, { version: m.version })),
        repo.membershipRevOp(t.id, rev),
        repo.auditOp({ tenantId: t.id, actorId: user.id, action: out ? "org.neon1_removed" : "org.neon1_restored", target: t.id, summary: out ? `${user.name || user.email} removed neon1's access` : `${user.name || user.email} gave neon1 access again` }),
      ]);
    } catch (e) {
      if (e instanceof ConflictError) fail(409, "conflict", "Someone changed this organization at the same time. Reload and try again.");
      throw e;
    }
    return c.json(clientOrg(next, actor.operator, c.get("access") === "admin"));
  };
  app.post("/t/:tid/neon1/remove", (c) => neon1Access(c, true));
  app.post("/t/:tid/neon1/restore", (c) => neon1Access(c, false));
}
