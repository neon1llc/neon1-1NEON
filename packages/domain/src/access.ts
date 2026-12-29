// packages/domain/src/access.ts - Who may do what: one permission table for the API and the web
// app, tested in domain.test.ts.


import type { AccessLevel } from "./model.ts";


/** Everything a person can try to do. One list, one table, fully tested */
export type Action =
  | "read"
  | "comment"
  | "write" // create and edit projects, items, documents
  | "approve" // approve options, changes, handoffs (also requires being named, see canApprove)
  | "delete" // move projects to trash, delete documents
  | "manage_people" // invite, change access, deactivate
  | "manage_settings" // stages, templates, organization profile
  | "manage_orgs"; // create and archive organizations (operator only)

// Access levels are cumulative: each level adds to the one below
const LEVEL_ACTIONS: Record<AccessLevel, ReadonlySet<Action>> = {
  viewer: new Set(["read", "comment", "approve"]),
  editor: new Set(["read", "comment", "approve", "write"]),
  admin: new Set(["read", "comment", "approve", "write", "delete", "manage_people", "manage_settings"]),
};


/** Admin-only actions also need strong sign-in (passkey or password + authenticator) */
const STRONG_AUTH: ReadonlySet<Action> = new Set(["delete", "manage_people", "manage_settings", "manage_orgs"]);


/** The caller as the API sees them after sign-in */
export interface Actor {
  userId: string;
  operator: boolean;
  // This sign-in session proved a passkey or authenticator recently (session assurance, not enrollment)
  strongSession: boolean;
}


/** A refusal carries its reason so the API can answer 403, 404, or "set up strong sign-in" */
export type Decision = { ok: true } | { ok: false; reason: "not_member" | "forbidden" | "strong_auth_required" | "read_only_view" | "not_decider" | "decider_admin_only" };


/**
 * May `actor` do `action` in a tenant where they hold `access` (undefined = not a member)?
 * `scope` is "tenant" for normal routes and "all" for the read-only All clients view.
 */
export function can(
  actor: Actor,
  action: Action,
  access: AccessLevel | undefined,
  scope: "tenant" | "all" = "tenant",
): Decision {
  // All clients view: operator only, and never a place to change anything
  if (scope === "all") {
    if (!actor.operator) return { ok: false, reason: "forbidden" };
    return action === "read" ? { ok: true } : { ok: false, reason: "read_only_view" };
  }
  // Creating and archiving organizations is neon1's job, not any client admin's
  if (action === "manage_orgs") {
    if (!actor.operator) return { ok: false, reason: "forbidden" };
    return actor.strongSession ? { ok: true } : { ok: false, reason: "strong_auth_required" };
  }
  // The operator acts as an admin inside every organization
  const level: AccessLevel | undefined = actor.operator ? "admin" : access;
  // Not a member: the API answers 404 so outsiders can't tell an organization exists
  if (!level) return { ok: false, reason: "not_member" };
  if (!LEVEL_ACTIONS[level].has(action)) return { ok: false, reason: "forbidden" };
  if (STRONG_AUTH.has(action) && !actor.strongSession) return { ok: false, reason: "strong_auth_required" };
  return { ok: true };
}


/** neon1's own organization (made by bootstrap). There neon1 is also the client, so the rules that keep
 * the proposer from approving don't apply: its operators decide and name deciders like a client admin */
export const NEON1_SLUG = "neon1";
export const isOwnOrg = (slug: string | undefined) => slug === NEON1_SLUG;


/** Who may approve on one project: a named decision maker; with none named, an admin member of the client */
export function canApprove(
  actor: Actor,
  access: AccessLevel | undefined,
  people: readonly { userId: string; role: string; approveUpTo?: number }[],
  ownOrg = false,
  amount?: number,
): Decision {
  const base = can(actor, "approve", access);
  if (!base.ok) return base;
  const main = decider(actor, access, people, ownOrg);
  if (main.ok) return main;
  // A change or purchase with a dollar amount may also be approved by someone the decision maker gave a limit
  // to: a sponsor, stakeholder, or tech contact, up to that amount. Options, the decision, and the handover never are
  return withinLimit(actor, people, amount) ? { ok: true } : main;
}

/** The roles that can hold a dollar limit: the client's sponsor, stakeholder, or tech contact. Never the decision maker
 * (who approves anything), the observer, or neon1's engineer */
export const holdsLimit = (role: string) => role === "sponsor" || role === "stakeholder" || role === "tech_contact";

/** The dollar limit a person holds on this project, if any: only a sponsor, stakeholder, or tech contact can hold one, and never neon1 */
export function limitOf(people: readonly { userId: string; role: string; approveUpTo?: number }[], userId: string): number | undefined {
  const p = people.find((x) => x.userId === userId && holdsLimit(x.role) && x.approveUpTo);
  return p?.approveUpTo;
}

/** Is `amount` (whole dollars) inside the limit this person holds? */
export function withinLimit(actor: Actor, people: readonly { userId: string; role: string; approveUpTo?: number }[], amount?: number): boolean {
  if (actor.operator || !amount) return false;
  const limit = limitOf(people, actor.userId);
  return limit !== undefined && amount <= limit;
}

// Whether this person decides here: a named decision maker, or with none named, an admin of the organization
function decider(
  actor: Actor,
  access: AccessLevel | undefined,
  people: readonly { userId: string; role: string }[],
  ownOrg: boolean,
): Decision {
  const deciders = people.filter((p) => p.role === "decision_maker").map((p) => p.userId);
  if (deciders.length) return deciders.includes(actor.userId) ? { ok: true } : { ok: false, reason: "not_decider" };
  // No one named: the organization's own admins decide; neon1 proposes, so the operator role alone never
  // approves, except in neon1's own organization, where it is the client
  if (actor.operator) return ownOrg ? { ok: true } : { ok: false, reason: "not_decider" };
  return access === "admin" ? { ok: true } : { ok: false, reason: "not_decider" };
}


/** Who may decide a request (accept, decline, snooze, mark a duplicate): neon1, and whoever on the client's
 * side may approve on the project, so the client's own reviewer can turn one down (Jira Service
 * Management's customer approvers) */
export function canTriage(actor: Actor, access: AccessLevel | undefined, people: readonly { userId: string; role: string }[], ownOrg = false): Decision {
  return actor.operator ? can(actor, "write", access) : canApprove(actor, access, people, ownOrg);
}


/**
 * Who may name or change a project's decision maker (owner policy, 2026-11-09): only an admin member
 * of the client, in a confirmed session. Editors still edit the work and its other people, but an
 * approval commits the client to scope and cost, so whoever proposes can't appoint who approves.
 * neon1's operator role proposes and never delegates the client's authority, except in neon1's own
 * organization (ownOrg), where neon1 is the client.
 */
export function canNameDecider(actor: Actor, access: AccessLevel | undefined, ownOrg = false): Decision {
  const admin = actor.operator ? ownOrg : access === "admin";
  if (!admin) return { ok: false, reason: "decider_admin_only" };
  return actor.strongSession ? { ok: true } : { ok: false, reason: "strong_auth_required" };
}

/** The decision makers in a project's people list, sorted, for comparing before and after */
export function deciderIds(people: readonly { userId: string; role: string }[]): string[] {
  return [...new Set(people.filter((p) => p.role === "decision_maker").map((p) => p.userId))].sort();
}


/**
 * What the web app knows about the person looking: enough to decide which controls to show. It never
 * knows session assurance, so strong sign-in is asked for when the action is tried (the step-up
 * prompt), not by hiding the control. The API's `need` and the web's `allowed` share `can`, so a
 * control is shown exactly when the server would not refuse it for the role
 */
export interface Subject {
  userId: string;
  operator: boolean;
  access: AccessLevel | undefined;
  /** Suspended people read only (neon1's operator is never held) */
  held?: boolean;
}

/** May this person do `action` here, ignoring whether their session is confirmed yet? */
export function allowed(s: Subject, action: Action): boolean {
  if (s.held && !s.operator && action !== "read") return false;
  return can({ userId: s.userId, operator: s.operator, strongSession: true }, action, s.access).ok;
}

/**
 * The action a change to someone else's record needs. People may always change their own things
 * (`own`, comment level unless a route says write); changing another person's needs `others`
 */
export const actionOn = (userId: string, ownerId: string | undefined, others: Action, own: Action = "comment"): Action =>
  ownerId === userId ? own : others;

/** A refusal for an item that role alone decides, in the words the API answers with */
export interface ItemRefusal { status: 400 | 403; code: "immutable" | "neon1_only"; message: string }

/**
 * Kinds clients cannot change or remove, whatever their access: records (decisions, revisions,
 * invoices, payments) and neon1's own (options, hours). Undefined means role does not refuse it
 * (the version, archive, and state rules are separate). Shared by the item routes and the
 * controls that call them, so the panel never offers a Delete or Save the API will refuse
 */
export function itemRefusal(item: { kind: string; status: string }, operator: boolean, change: "edit" | "delete"): ItemRefusal | undefined {
  const record = (message: string): ItemRefusal => ({ status: 400, code: "immutable", message });
  const neon1Only = (message: string): ItemRefusal => ({ status: 403, code: "neon1_only", message });
  if (item.kind === "decision") return record(change === "edit" ? "Decisions can't be edited. Approve a new option to change the decision." : "Decisions are kept as a permanent record.");
  if (item.kind === "proposal") return record(change === "edit" ? "An issued revision is a record and stays as issued. Issue the next revision instead." : "Issued revisions are kept as a permanent record.");
  if (change === "edit") {
    if (item.kind === "invoice" || item.kind === "payment") return record("Invoices and payments change only through Billing.");
  } else {
    // Payments and issued invoices are records; only neon1's own unissued draft may go
    if (item.kind === "payment" || (item.kind === "invoice" && item.status !== "draft")) return record("Issued invoices and payments are kept as a permanent record. Void it with a reason, or issue a credit.");
    if (item.kind === "invoice" && !operator) return neon1Only("Invoices are drafted by neon1.");
    if (item.status === "approved") return record("An approved option is part of a decision's record and stays.");
  }
  if (item.kind === "option" && !operator) return neon1Only("Options are proposed by neon1. Comment on the option to ask for a change.");
  if (item.kind === "time" && !operator) return neon1Only("Hours are logged by neon1.");
  return undefined;
}

/** Who may change an item's fields or state: writers, minus what the API refuses by kind, and approved or put-away work. The panel and the palette's actions both ask this */
export function mayEditItem(item: { kind: string; status: string; archivedAt?: string | null }, canWrite: boolean, operator: boolean): boolean {
  return canWrite && !itemRefusal(item, operator, "edit") && item.status !== "approved" && !item.archivedAt;
}

/** A signed acceptance is a record: the step it accepted stays done, so its state is not offered for change */
export function stateRefusal(item: { kind: string; fields: Record<string, unknown> }): ItemRefusal | undefined {
  return item.kind === "handoff" && item.fields.accepted
    ? { status: 400, code: "immutable", message: "This step was accepted and signed, so it stays done. Add a new step if something needs doing again." }
    : undefined;
}

/** May this person name or change a project's decision maker? The controls' view of canNameDecider (confirmation comes on save) */
export function mayNameDecider(s: Subject, ownOrg = false): boolean {
  const d = canNameDecider({ userId: s.userId, operator: s.operator, strongSession: true }, s.access, ownOrg);
  return d.ok && !(s.held && !s.operator);
}
