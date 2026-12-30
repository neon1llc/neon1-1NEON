// apps/api/src/lib/claim-signup.ts - Turning a waiting sign-up (routes/signup.ts) into a prospect's organization: at the
// first verified sign-in of a new address (claimSignup), or when someone who has an account but has joined nothing asks
// for it (claimOwnSignup).


import { awaitsYes, DEFAULT_STAGES, DESCRIBES, FOUND_VIA, PORTAL_TERMS_EDITION, describesLabel, foundLabel, formatProspectId, newId, slugify, type Member, type Tenant, type User } from "@1neon/domain";
import { settling } from "../charges.ts";
import { isDev, neon1Only } from "../dev-guard.ts";
import { keys } from "../store/repo.ts";
import { ConflictError, type Row, type WriteOp } from "../store/types.ts";
import type { Kit } from "./kit.ts";
import { offNow } from "./off.ts";
import { testUntilFrom } from "./time.ts";


// How long a sign-up waits for its code: the sweep removes the sign-in account after a day, and a
// confirmation later than this is treated as a fresh visitor
export const PENDING_MS = 24 * 60 * 60 * 1000;
// The pending sign-ups, one small partition the sweep reads whole, keyed by email
export const SIGNUP_PK = "SIGNUP";
// Prospect numbers (NP-0001) have their own counter, so client numbers stay for clients
const PROSPECT_COUNTER = { PK: "COUNTER", SK: "PROSPECTID" } as const;


/** Whether a pending sign-up can still be confirmed */
export const waiting = (r: Row) => Date.now() - Date.parse(String(r.at)) <= PENDING_MS;

export const hasJoined = (memberships: Member[]) => memberships.some((m) => m.status === "joined" && !awaitsYes(m));

type Store = Pick<Kit, "repo" | "cfg"> & Partial<Pick<Kit, "d">>;


/** The fresh answers waiting for an address: the ones sent from this network, or else, with `any`, the newest.
 * None for an address blocked since the form, or on dev for anyone but neon1 */
async function answersFor(k: Store, email: string, from: string | undefined, any: boolean): Promise<{ row: Row; pending: Row } | undefined> {
  const row = await k.repo.table.get(SIGNUP_PK, email);
  const tries = row ? [row, ...((row.others as Row[] | undefined) ?? [])].filter(waiting) : [];
  const pending = tries.find((r) => r.from === from) ?? (any ? tries[0] : undefined);
  if (!row || !pending) return undefined;
  // Blocked between the form and the code
  if ((await k.d?.guard?.check(email)) === "blocked") return undefined;
  if (isDev(k.cfg) && !neon1Only(k.cfg, email)) return undefined;
  return { row, pending };
}


/** What someone typed as their name, and the name their organization gets */
const namesIn = (pending: Row) => {
  const name = String(pending.name ?? "").slice(0, 80);
  return { name, org: String(pending.org ?? "").slice(0, 80) || name || "My organization" };
};


/** What the pending row says about who they are and how they found neon1, kept only when it's one of
 * the known answers */
function prospectAnswers(pending: Record<string, unknown>) {
  const kind = typeof pending.kind === "string" && pending.kind in DESCRIBES ? pending.kind : undefined;
  const found = typeof pending.found === "string" && pending.found in FOUND_VIA ? pending.found : undefined;
  return {
    ...(kind ? { kind } : {}),
    ...(kind === "other" && pending.kindOther ? { kindOther: String(pending.kindOther).slice(0, 80) } : {}),
    ...(found ? { found } : {}),
    ...(found === "other" && pending.foundOther ? { foundOther: String(pending.foundOther).slice(0, 80) } : {}),
  };
}


/**
 * After a verified sign-in for an email with no account: make the prospect, if a sign-up for that email
 * is waiting and fresh. Returns the new user's ID, or undefined (no sign-up, so the person isn't invited).
 * The user and their organization (prospectOps) land here; the pending row goes once they have.
 * Of several sign-ups for one address, the one sent from the network confirming it counts, or else the newest
 */
export async function claimSignup(k: Store, email: string, from?: string): Promise<string | undefined> {
  const { repo } = k;
  const found = await answersFor(k, email, from, true);
  if (!found) return undefined;
  const ts = new Date().toISOString();
  const user: User = { id: newId("u"), email, name: namesIn(found.pending).name, title: "", phone: "", operator: false, strongAuth: false, theme: "providence", menu: "default", tour: "new", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "" };
  user.updatedBy = user.id;
  const { ops } = await prospectOps(k, found.pending, user, ts);
  // The email claim decides a race between two confirmations: the loser reads the winner's user
  try {
    // One write for all of it: an account without its organization couldn't be put right by signing in again
    await repo.table.write([...repo.newUserOps(user), ...ops, { delete: { PK: SIGNUP_PK, SK: email } }]);
  } catch (e) {
    const won = e instanceof ConflictError ? await repo.userIdForEmail(email) : undefined;
    if (won) return won;
    throw e;
  }
  return user.id;
}


/** The sign-up a signed-in person may carry out themselves: they have joined nothing, and it was sent from the network
 * they are on now. Anyone can fill in the form for an address, so another network's answers are never offered */
async function ownAnswers(k: Store, user: User, memberships: Member[], from: string | undefined) {
  if (!from || k.cfg.operatorEmails.includes(user.email) || hasJoined(memberships)) return undefined;
  // An account turned off or suspended where it's invited makes nothing new
  if (memberships.some((m) => offNow(m.off) || m.suspended)) return undefined;
  const found = await answersFor(k, user.email, from, false);
  // A row from before versions were kept couldn't stop two presses at once, and lasts three days at most
  // Answers whose network the sender could have written themselves are never offered either
  return found && found.pending.seen === true && typeof found.row.version === "number" ? { ...found, version: found.row.version } : undefined;
}

/** The organization name in that sign-up, for the button that carries it out */
export async function ownSignup(k: Store, user: User, memberships: Member[], from: string | undefined): Promise<{ name: string } | undefined> {
  const found = await ownAnswers(k, user, memberships, from);
  return found && { name: namesIn(found.pending).org };
}


/**
 * Someone who has an account but has joined nothing asked for the organization they signed up for: it's made for the
 * user they already are, and any invitation stands. Undefined when there is nothing to make
 */
export async function claimOwnSignup(k: Store, uid: string, from: string | undefined): Promise<Tenant | undefined> {
  const { repo } = k;
  return settling(async () => {
    const [user, memberships] = await Promise.all([repo.getUser(uid), repo.membershipsOf(uid)]);
    const found = user && (await ownAnswers(k, user, memberships, from));
    if (!found) return undefined;
    const ts = new Date().toISOString();
    // Someone who joined an organization before keeps the name they go by there
    const typed = memberships.some((m) => m.joinedAt) ? "" : namesIn(found.pending).name;
    const next: User = typed && typed !== user.name ? { ...user, name: typed, version: user.version + 1, updatedAt: ts, updatedBy: uid } : user;
    const { tenant, ops } = await prospectOps(k, found.pending, next, ts);
    await repo.table.write([
      ...(next === user ? [] : [repo.userOp(next, user.version)]),
      ...ops,
      // The row goes once, so two presses make one organization, and a membership that changes meanwhile (an invitation
      // accepted, someone brought back) makes none
      { delete: { PK: SIGNUP_PK, SK: user.email }, guard: { version: found.version } },
      ...memberships.map((m): WriteOp => ({ check: keys.member(m.tenantId, m.userId), version: m.version })),
    ]);
    return tenant;
  });
}


/** A prospect's organization from their sign-up answers, as writes: the organization, both memberships (theirs and
 * neon1's, so Pradeep hears about it), and the audit event that emails Pradeep */
async function prospectOps(k: Store, pending: Row, user: User, ts: string): Promise<{ tenant: Tenant; ops: WriteOp[] }> {
  const { repo, cfg } = k;
  const { id: uid, email, name } = user;
  const orgName = namesIn(pending).org;
  // The address gets a random ending, so a prospect can't take a name a client might need
  const suffix = [...crypto.getRandomValues(new Uint8Array(3))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const tenant: Tenant = {
    id: newId("t"),
    slug: `${slugify(orgName).slice(0, 32).replace(/-+$/, "")}-${suffix}`,
    clientId: formatProspectId(await repo.table.increment(PROSPECT_COUNTER.PK, PROSPECT_COUNTER.SK)),
    name: orgName,
    // Where the business is based and its link, as given at sign-up (the form checked them)
    ...(pending.place ? { place: String(pending.place).slice(0, 80) } : {}),
    ...(pending.link ? { link: String(pending.link).slice(0, 200) } : {}),
    status: "active",
    ...(pending.test === true ? { test: true, testUntil: testUntilFrom(ts) } : {}),
    stages: DEFAULT_STAGES,
    prospect: { since: ts, terms: String(pending.terms ?? PORTAL_TERMS_EDITION).slice(0, 20), from: pending.from ? String(pending.from).slice(0, 64) : undefined, ...prospectAnswers(pending) },
    version: 1,
    createdAt: ts,
    updatedAt: ts,
    updatedBy: uid,
  };

  const member = (userId: string, mail: string, memberName: string): Member => ({
    tenantId: tenant.id, userId, email: mail, name: memberName, title: "", access: "admin", status: "joined",
    invitedBy: uid, invitedAt: ts, joinedAt: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: uid,
  });
  const ops = [...repo.newTenantOps(tenant), repo.memberOp(member(uid, email, name), { create: true })];
  // neon1's operator joins, so the new prospect, their projects, and their files reach Pradeep's inbox
  const opEmail = cfg.operatorEmails[0];
  const opId = opEmail ? await repo.userIdForEmail(opEmail) : undefined;
  if (opId && opEmail) ops.push(repo.memberOp(member(opId, opEmail, (await repo.getUser(opId))?.name ?? "neon1"), { create: true }));
  ops.push(
    repo.membershipRevOp(tenant.id, 0),
    repo.auditOp({ tenantId: tenant.id, actorId: uid, action: "prospect.signedup", target: tenant.id, summary: `${name || email} (${email}) signed up as ${orgName} (${tenant.clientId})${[tenant.prospect?.kind && describesLabel(tenant.prospect), tenant.place, tenant.link, tenant.prospect?.found && `found via ${foundLabel(tenant.prospect)}`].filter(Boolean).map((x) => `, ${x}`).join("")}` }),
  );
  return { tenant, ops };
}
