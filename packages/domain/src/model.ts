// packages/domain/src/model.ts - The 1NEON domain: organizations (tenants), people, projects, and
// the four layers. Schemas are shared by the web app and the API, so validation is identical on
// both sides.


import { z } from "zod";
import { betterWhen, KIND_LAYER, LAYERS, stepOf } from "./plain.ts";


// Shared field shapes. IDs are URL-safe because they appear in routes and keys
export const id = z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/);
export const isoDate = z.string().datetime({ offset: true });
export const email = z.string().trim().toLowerCase().email().max(254);


/** Access level inside one organization. Titles and project roles never grant access */
export const AccessLevel = z.enum(["viewer", "editor", "admin"]);
export type AccessLevel = z.infer<typeof AccessLevel>;


/** The four layers of every project: Needs, Execute, Observe, Normalize. Normalize is stored
 * as "next", its earlier name; Execute and Observe keep the keys "execution" and "observation" */
export const Layer = z.enum(LAYERS);
export type Layer = z.infer<typeof Layer>;


/**
 * How a project is going, set by the team and shown on every card. Health is an assessment, separate
 * from activity: work starting or a stage move never changes it. "not_started" is shown as Not
 * assessed (the stored value keeps its earlier name so older records and tabs still read)
 */
export const Health = z.enum(["on_track", "at_risk", "off_track", "not_started"]);
export type Health = z.infer<typeof Health>;


/** Every stored record carries a version for optimistic concurrency */
export const versioned = {
  version: z.number().int().nonnegative(),
  createdAt: isoDate,
  updatedAt: isoDate,
  updatedBy: id,
};


/** A stored signature: what was signed (and its hash), who signed, how, and when */
export const Signature = z.object({
  // The service agreement, an option approval, or a handover acceptance
  doc: z.enum(["agreement", "approval", "acceptance"]),
  // The agreement edition ("1.0"), the option ID ("0039-r2-B"), or the handover step's title
  ref: z.string().max(200),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
  typedName: z.string().max(120),
  // The consent wording exactly as shown
  consent: z.string().max(400),
  by: id,
  name: z.string().max(80),
  email: z.string().max(254),
  at: isoDate,
  // Where it was signed from, for the audit trail; absent when the request didn't say
  ip: z.string().max(64).optional(),
  ua: z.string().max(300).optional(),
  // On the service agreement (2.4 on): the organization's legal name and mailing address as signed, and
  // the signer's confirmation that they may sign for it
  party: z.object({ legalName: z.string().max(120), address: z.string().max(300) }).optional(),
  authority: z.string().max(200).optional(),
});
export type Signature = z.infer<typeof Signature>;


/** The fixed steps the portal acts on (a signed decision moves a project to "decide", an accepted handover
 * to "handover"). A lane of any name can stand for one, so automation follows the step, never the name */
export const Step = z.enum(["intake", "listen", "propose", "decide", "build", "verify", "handover", "care", "closed"]);
export type Step = z.infer<typeof Step>;


/** One lane of a workflow's board; each belongs to one layer (NEON phase) */
export const Stage = z.object({
  id: id,
  name: z.string().trim().min(1).max(40),
  layer: Layer,
  exit: z.string().max(200).default(""),
  wipLimit: z.number().int().positive().max(99).optional(),
  hidden: z.boolean().default(false),
  // The step this lane stands for. Unset: the lane's own ID when that is a step's name (the Established
  // lanes, stored before steps existed), else none
  step: Step.optional(),
});
export type Stage = z.infer<typeof Stage>;


/** The step a lane stands for, if any (plain.ts, so the first download needs no schema) */
export { stepOf } from "./plain.ts";


/** A named set of lanes. Core, Established, and Full come with 1NEON (defaults.ts); an organization can
 * change its copy of one or add its own */
export const Workflow = z.object({
  id: id,
  name: z.string().trim().min(1).max(40),
  stages: z.array(Stage).min(1).max(20),
});
export type Workflow = z.infer<typeof Workflow>;


/** Which workflow applies: the organization's default, then one per project type where set. A project's
 * own choice (Project.flow) comes before both */
export const Scheme = z.object({
  default: id.optional(),
  types: z.record(z.string().max(40), id).default({}),
});
export type Scheme = z.infer<typeof Scheme>;


/** One contract event on a project: when, who recorded it (with their name then), and a note */
export const ContractEvent = z.object({ at: isoDate, by: id, name: z.string().max(80), note: z.string().max(1000).default("") });
export type ContractEvent = z.infer<typeof ContractEvent>;


/** An organization (tenant). Slug and client ID are its public handles; its ID scopes every key */
/** What an organization allows (agreement.ts), who chose it, and when */
export const ChoiceFields = z.object({ caseStudies: z.enum(["yes", "later", "no"]), naming: z.enum(["ask", "yes", "no"]) });
export const AgreementChoice = ChoiceFields.extend({ by: id, name: z.string().max(80), email: z.string().max(200), at: isoDate, edition: z.string().max(16) });


/** Why an organization or one account is suspended: super's own call, or automatic for inactivity or abuse */
export const SuspendWhy = z.enum(["super", "inactive", "abuse"]);
export type SuspendWhy = z.infer<typeof SuspendWhy>;
/** A suspension: its people can sign in and read, but change nothing beyond their profile (suspension.ts) */
export const Suspension = z.object({
  at: isoDate,
  why: SuspendWhy,
  // Who placed it; missing when automatic
  by: id.optional(),
  // super's own words for the banner; missing shows the default for `why`
  note: z.string().trim().max(400).optional(),
  // It lifts on its own then (the daily pass, routes/clients.ts liftDue); missing lasts until super lifts it
  until: isoDate.optional(),
});
export type Suspension = z.infer<typeof Suspension>;
/** Turned off: its people can't open the organization (or this one account can't) at all, until super turns it
 * back on or `until` passes. Nothing is deleted (docs/clients.md) */
export const TurnedOff = z.object({
  at: isoDate,
  by: id,
  note: z.string().trim().max(400).optional(),
  until: isoDate.optional(),
});
export type TurnedOff = z.infer<typeof TurnedOff>;
/** super's own labels for an organization, never shown to its people: lowercase letters, digits, and hyphens */
export const OrgTag = z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?$/);


/**
/** The kinds of item a blueprint can start a project with */
export const StarterKind = z.enum(["discovery", "asset", "requirement", "metric", "check", "handoff"]);
export type StarterKind = z.infer<typeof StarterKind>;

/**
 * A blueprint: what a project of one type starts with in a workflow. Each lane's "Done when" line by lane
 * ID, the starters (questions, systems, requirements, measures, checks, handover steps) under the lane where
 * each is due, who is on the project and as what, and a target date so many days after the start. It is linked while it names one of the
 * organization's own workflows and a type, and otherwise kept unlinked
 */
export const Blueprint = z.object({
  id: z.string().min(1).max(40),
  name: z.string().trim().min(1).max(60),
  lines: z.record(z.string().max(40), z.string().max(200)),
  starters: z.array(z.object({ lane: z.string().max(40), kind: StarterKind, title: z.string().trim().min(1).max(200), fields: z.record(z.string(), z.unknown()).optional() })).max(80).optional(),
  targetDays: z.number().int().min(1).max(1095).optional(),
  // Who is on every project that starts from it, and as what. A decision maker is named on the project itself
  people: z.array(z.object({ userId: z.string().min(1).max(60), role: z.enum(["lead_engineer", "sponsor", "tech_contact", "stakeholder", "observer"]) })).max(20).optional(),
  flow: z.string().max(40).optional(),
  type: z.string().max(40).optional(),
  // The workflow its lines were written against, to name its lanes while it is unlinked
  from: z.string().max(40).optional(),
});
export type Blueprint = z.infer<typeof Blueprint>;


/** A saved way to pay. Only Stripe's references and what identifies it to a person are kept, never a number */
export const PayMethod = z.object({
  // Stripe's customer and payment method IDs, and the bank mandate when there is one
  customer: z.string().max(80),
  id: z.string().max(80),
  mandate: z.string().max(80).optional(),
  kind: z.enum(["card", "ach"]),
  // A card's brand ("visa") or the bank's name
  brand: z.string().max(80).optional(),
  last4: z.string().regex(/^\d{4}$/),
  expMonth: z.number().int().min(1).max(12).optional(),
  expYear: z.number().int().min(2000).max(2200).optional(),
  // Who saved it, under which authorization (hashed like a signature), and when
  by: id,
  name: z.string().max(80),
  email: z.string().max(254),
  at: isoDate,
  edition: z.string().max(16),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
});
export type PayMethod = z.infer<typeof PayMethod>;


// An organization: a client's or a prospect's, with its settings, workflows and access state
export const Tenant = z.object({
  id: id,
  slug: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/),
  // N1-0001 for a client; NP-0001 for a prospect who signed themselves up and isn't a client yet
  clientId: z.string().regex(/^(N1|NP)-\d{4}$/),
  name: z.string().trim().min(1).max(80),
  status: z.enum(["active", "archived"]),
  // The Established workflow's lanes as this organization keeps them (the only workflow before there were several)
  stages: z.array(Stage).min(1).max(20),
  // Its other workflows: its own, and its changed copies of Core and Full. Unset: the built-in ones as issued
  workflows: z.array(Workflow).max(12).optional(),
  scheme: Scheme.optional(),
  // The organization's own blueprints
  blueprints: z.array(Blueprint).max(60).optional(),
  // A client admin removed neon1's access once every project was closed: neon1 can't open the organization
  // until an admin brings it back (Pradeep, 2026-12-18)
  neon1Out: z.object({ at: isoDate, by: id, name: z.string().max(80) }).optional(),
  // IANA time zone for calendar wording such as "this month"; missing means America/New_York
  timeZone: z.string().max(64).optional(),
  // Where neon1 can see the business from outside: a city and state, and its website or a public page
  // (Google, Yelp, LinkedIn). Sign-up needs at least one; an admin can fill them in any time in Settings
  place: z.string().trim().max(80).optional(),
  link: z.string().trim().max(200).optional(),
  // Their LinkedIn company page
  linkedin: z.string().trim().max(200).optional(),
  // Every signature of neon1's service agreement, oldest first; the latest at the current edition counts
  agreements: z.array(Signature).max(50).optional(),
  // Every choice made about case studies and naming, oldest first; the latest is in force
  choices: z.array(AgreementChoice).max(100).optional(),
  // The card or bank account a client admin saved for invoices (autopay.ts); unset charges nothing
  payMethod: PayMethod.optional(),
  // Never stored: what someone who can't pay gets in place of payMethod
  paySaved: z.boolean().optional(),
  // A test organization for neon1's own checks: left out of All clients, the Prospects page, neon1's notices
  // and requests (marked [TEST]), the tip and quiet-prospect emails, and the quiet-prospect deletion
  test: z.boolean().optional(),
  // A test organization made by a machine session is archived after this time, so replays don't pile up
  testUntil: z.string().optional(),
  // A showcase test organization, kept for the replay case it names: it never expires or is purged, and the
  // timed passes leave it alone (scripts/standing-orgs.ts marks it)
  standing: z.string().max(40).optional(),
  // Suspended as a whole: every member but super reads only (suspension.ts)
  suspended: Suspension.optional(),
  // Turned off as a whole: nobody but super opens it (docs/clients.md)
  off: TurnedOff.optional(),
  // super's labels, for the Clients view's filter; the 80 replayed cases carry "test" and "case-<service>"
  tags: z.array(OrgTag).max(20).optional(),
  // A client being deleted on request (routes/prospects.ts startPurge): its people are shut out
  deletingAt: isoDate.optional(),
  // Archived by super ahead of its purge (routes/archive.ts): status is "archived", it is hidden and its
  // people are shut out, and super can restore it until purgeOn
  archive: z.object({ at: isoDate, by: id, stamp: z.string().max(40), purgeOn: isoDate, request: z.string().trim().max(400).optional() }).optional(),
  // A legal hold: nothing of it is purged (archives, deletion, the free-account clock) until super lifts it
  // `kept`: a free account's keep date from before the hold, restored when it's lifted
  hold: z.object({ at: isoDate, by: id, note: z.string().trim().min(1).max(400), kept: z.string().optional() }).optional(),
  // A reset under way (its archive's stamp): nothing is written to the organization until it finishes or is undone
  resetting: z.string().optional(),
  // When it was last turned back on or restored: a charge whose day passed before then waits for neon1
  reopenedAt: isoDate.optional(),
  // super keeps this organization: the inactivity clock skips it (suspension.ts dormantStep)
  keptAt: isoDate.optional(),
  // Inactivity reminders sent since its people last signed in or changed something, and when the last went out
  dormant: z.object({ notices: z.number().int().min(0).max(10), noticeAt: isoDate }).optional(),
  // Set while this organization is a prospect that signed itself up (prospect.ts has its limits).
  // Promotion to a client removes it; suspension keeps it and shuts its members out
  prospect: z
    .object({
      since: isoDate,
      // The portal terms edition accepted at sign-up, and the hashed address it came from
      terms: z.string().max(20),
      from: z.string().max(64).optional(),
      // How they found neon1, if they said (prospect.ts FOUND_VIA)
      found: z.string().max(20).optional(),
      // Their words for "Somewhere else"
      foundOther: z.string().max(80).optional(),
      // "Which describes you best?" (forms.ts DESCRIBES), and their words for "Something else"
      kind: z.string().max(20).optional(),
      kindOther: z.string().max(80).optional(),
      suspendedAt: isoDate.optional(),
      // Quiet-prospect emails (prospect.ts quietStep): check-ins sent since the last real change, and when
      // the final notice went out. A real change by the prospect clears both
      notices: z.number().int().min(0).max(20).optional(),
      noticeAt: isoDate.optional(),
      // neon1 is talking with this prospect elsewhere: no quiet-prospect emails or deletion while set
      heldAt: isoDate.optional(),
      warnedAt: isoDate.optional(),
      // Deletion has begun (routes/prospects.ts purgeProspect): its people are shut out, it can't be
      // promoted, and a pass cut short is finished by the next one
      deletingAt: isoDate.optional(),
      // When its people pressed "Keep it 30 more days" (offered once), and the expiry it gave: 30 days
      // past the date shown when they pressed it (prospect.ts prospectKeepUntil)
      keptAt: isoDate.optional(),
      keptUntil: isoDate.optional(),
      // A client super downgraded: its earlier client ID, given back on promotion. The free-account clock
      // never deletes it; the inactivity clock covers it instead
      fromClient: z.string().max(20).optional(),
    })
    .optional(),
  ...versioned,
});
export type Tenant = z.infer<typeof Tenant>;


/** Display theme. Providence (Sentinel light, the public pages' own look) is the default for new accounts; "device" follows the device's light or dark setting. Matrix has awake/plugged; sentinel has
 * providence/desert-of-the-real. Legacy values stay accepted for older clients */
export const Theme = z.enum(["awake", "device", "plugged", "providence", "desert-of-the-real", "matrix", "alert", "lamp"]);
export type Theme = z.infer<typeof Theme>;


/** A stored theme as it reads today. Records from before "device" existed said "system", which now
 * reads as awake, so people land on the default until they choose device matching again */
export function themeOf(stored: unknown): Theme {
  if (stored === "matrix") return "plugged";
  if (stored === "alert") return "providence";
  if (stored === "lamp") return "desert-of-the-real";
  return stored === "device" || stored === "plugged" || stored === "providence" || stored === "desert-of-the-real" ? stored : "awake";
}


export { menuOf } from "./plain.ts";


/** A person, across organizations. Operator and strong sign-in come from sign-in, never from a form */
/** Where someone is with the welcome tour; missing means they haven't seen it */
export const Tour = z.enum(["new", "later", "done"]);


// One card's place on Home's grid, in cells (apps/web/src/lib/homeGrid.ts)
const HomeCell = z.object({ id: z.string().max(32), x: z.number().int().min(0).max(11), y: z.number().int().min(0).max(400), w: z.number().int().min(1).max(12), h: z.number().int().min(1).max(40) });
export const HomeLayout = z.object({ hidden: z.array(z.string().max(32)).max(40).default([]), shown: z.array(z.string().max(32)).max(40).optional(), wide: z.array(HomeCell).max(40).optional(), narrow: z.array(HomeCell).max(40).optional() });
export type HomeLayout = z.infer<typeof HomeLayout>;
// Keyed by organization id; bounded so one profile can't grow without end
export const HomeLayouts = z.record(z.string().max(40), HomeLayout).refine((r) => Object.keys(r).length <= 60, "Too many saved layouts.");

// A person's account and profile, shared across every organization they belong to
export const User = z.object({
  id: id,
  email: email,
  name: z.string().trim().max(80).default(""),
  title: z.string().trim().max(80).default(""),
  phone: z.string().trim().max(32).default(""),
  // Public pages they chose to show the people they work with
  linkedin: z.string().max(200).optional(),
  businessLinkedin: z.string().max(200).optional(),
  website: z.string().max(200).optional(),
  // Home's "Add your links" card: put away from Home, and brought back from the profile
  linksCard: z.enum(["shown", "hidden"]).optional(),
  operator: z.boolean().default(false),
  // Whether a passkey or authenticator is enrolled, as last seen: a display hint only. Nothing is
  // authorized from it; factor changes read the live inventory and admin actions read the session
  strongAuth: z.boolean().default(false),
  theme: Theme.default("providence"),
  // The IANA zone this person reads times in (from their browser, changeable on the profile); email shows
  // times in it. Missing reads as America/New_York
  timeZone: z.string().max(64).optional(),
  // "default" opens the full menu from a button; "mini" keeps a slim icon menu on screen as well.
  // Older records say "rail" or "hidden" (from before 2026-11-09); both read as default (menuOf)
  menu: z.enum(["default", "mini", "rail", "hidden"]).default("default"),
  // The welcome tour: not yet seen, asked to see it at the next sign-in, or finished or skipped
  tour: Tour.optional(),
  // Home's "Get to know 1NEON" card: put away from Home, and brought back from the profile
  guide: z.enum(["shown", "hidden"]).optional(),
  // Home's card layout per organization: which cards are hidden and where each sits, wide and on a phone
  home: HomeLayouts.optional(),
  // Set once a passkey is added through the profile, so the portal can offer it to confirm
  passkey: z.boolean().optional(),
  // Which notifications reach this person by email or text; missing groups use their defaults
  notify: z.record(z.string().max(24), z.object({ email: z.boolean(), sms: z.boolean() })).optional(),
  // When this person agreed to texts, and under which version of the wording; texts are never sent without it
  smsConsentAt: isoDate.optional(),
  smsPolicy: z.string().max(20).optional(),
  // A number waiting for its owner to reply YES to the setup text
  smsPendingPhone: z.string().max(16).optional(),
  // The number a text code proved this person holds (E.164), and when. Texts go only there, and only
  // while it is still the profile's number; changing the number clears all three of these fields
  smsPhone: z.string().max(16).optional(),
  smsVerifiedAt: isoDate.optional(),
  // Set when the carrier reports a STOP from this number; agreeing again clears it
  smsOptedOutAt: isoDate.optional(),
  // When text-message codes were turned on as a way to confirm it's you. They count only while the
  // verified number above is ready for texts (sms.ts smsFactorOn), so a new number switches them off
  smsFactorAt: isoDate.optional(),
  ...versioned,
});
export type User = z.infer<typeof User>;


/** A person's membership in one organization; access lives here, not on the user */
export const MemberStatus = z.enum(["invited", "joined", "deactivated"]);
// Where an invitation email stands: waiting in the outbox, handed to the mail service, or given up on
export const InviteDelivery = z.enum(["queued", "sent", "failed"]);
export const Member = z.object({
  tenantId: id,
  userId: id,
  email: email,
  name: z.string().max(80).default(""),
  title: z.string().max(80).default(""),
  access: AccessLevel,
  status: MemberStatus,
  invitedBy: id,
  invitedAt: isoDate,
  joinedAt: isoDate.optional(),
  lastSeenAt: isoDate.optional(),
  // Where notification reading started before each person had a read record (store BELL#)
  seenAt: isoDate.optional(),
  // The latest invitation email: its state and when it was queued (resends are rate limited by it)
  invite: z.object({ state: InviteDelivery, queuedAt: isoDate, sentAt: isoDate.optional() }).optional(),
  // This one account is suspended in this organization (suspension.ts)
  suspended: Suspension.optional(),
  // This one account is turned off in this organization: it can't open it (docs/clients.md)
  off: TurnedOff.optional(),
  ...versioned,
});
export type Member = z.infer<typeof Member>;


/** What someone does on a project. Roles describe; they never grant access */
export const ProjectRole = z.enum([
  "lead_engineer",
  "sponsor",
  "decision_maker",
  "tech_contact",
  "stakeholder",
  "observer",
]);
export type ProjectRole = z.infer<typeof ProjectRole>;

/** A person on a project. A sponsor, stakeholder, or tech contact may carry `approveUpTo` (whole dollars): the decision
 * maker's own call to let them initial changes and agree purchases up to that amount. `limitBy` is the
 * name of whoever set it, kept so every approval under it shows whose authority it rests on */
// `approves`: may approve like the decision maker while keeping their own role (isApprover)
export const ProjectPerson = z.object({ userId: id, role: ProjectRole, approves: z.boolean().optional(), approveUpTo: z.number().int().min(1).max(10_000_000).optional(), limitBy: z.string().max(80).optional() });
export type ProjectPerson = z.infer<typeof ProjectPerson>;


/** A project. `key` (FLOW-1) is its human handle; `rank` orders it within its stage column */
export const Project = z.object({
  tenantId: id,
  id: id,
  key: z.string().regex(/^[A-Z][A-Z0-9]{1,5}-\d{1,4}$/),
  name: z.string().trim().min(1).max(120),
  summary: z.string().max(500).default(""),
  outcome: z.string().max(500).default(""),
  template: z.string().max(40).default("blank"),
  // How the work runs: NEON's stages and layers (unset), or a Workbench (one shared page, open until done)
  workflow: z.enum(["neon", "bench"]).optional(),
  // The workflow (set of lanes) this project uses, when it differs from its type's and the organization's default
  flow: id.optional(),
  // The picture the project opens on: its shared page, its work, its plan, or NEON's steps (board and timeline are older names for Work's layouts).
  // Unset: steps for NEON, the page for a Workbench. Anyone may look through another lens for themselves
  lens: z.enum(["page", "updates", "board", "timeline", "work", "plan", "steps"]).optional(),
  stageId: id,
  stageEnteredAt: isoDate,
  health: Health,
  // Who last set the health, and when (a status update or the health picker). Missing on projects whose
  // health was set before this was recorded, or that haven't been assessed
  assessedBy: id.optional(),
  assessedAt: isoDate.optional(),
  rank: z.string().min(1).max(64),
  targetDate: z.string().date().optional(),
  people: z.array(ProjectPerson).max(50).default([]),
  // Sensitive data flags: neon1 doesn't touch PII, PHI, or payment data without the right agreements
  flags: z.array(z.enum(["pii", "phi", "payment"])).default([]),
  archived: z.boolean().default(false),
  // Set when moved to Trash; the project then disappears from every view
  deletedAt: isoDate.optional(),
  // The contract states of the service agreement (lifecycle.ts), each recorded by neon1 and kept apart:
  // handover (delivery, which starts the review request and the defect period), waiting on the client
  // (a delay notice), a pause, and an ending. Acceptance is the client's own signature on handover
  // steps, and payment is the invoices; neither is ever inferred from these
  // Fixes are free for 30 days from handover, or through a later day neon1 gave when recording it
  handover: ContractEvent.extend({ fixesThrough: z.string().date().optional() }).optional(),
  waiting: ContractEvent.extend({ need: z.string().trim().min(3).max(500) }).optional(),
  paused: ContractEvent.extend({ reason: z.enum(["waiting", "overdue", "other"]) }).optional(),
  // Written notice to pay (before a pause for an overdue amount) and of an intended ending for a delay
  payNotice: ContractEvent.extend({ invoices: z.array(id).max(100) }).optional(),
  endNotice: ContractEvent.optional(),
  ended: ContractEvent.extend({ reason: z.enum(["notice", "waiting", "other"]) }).optional(),
  // A quick fix that grew into a full project: who grew it, when, and the template it was. Its key, items,
  // quote, signature, hours, and history stay; only its type and screens change
  grew: ContractEvent.extend({ from: z.string().max(40) }).optional(),
  ...versioned,
});
export type Project = z.infer<typeof Project>;


/** Items inside a project's layers share one shape with a kind discriminator */
export const ItemKind = z.enum([
  "request", // Needs: intake from anyone in the org
  "discovery", // Needs: guided question and answer
  "asset", // Needs: systems, accounts, vendors, data (never secrets)
  "requirement", // Needs: must / should / could
  "option", // Needs: a proposal option scored on cost, quality, effort
  "decision", // Needs: immutable record of the approved option
  "file_request", // Needs: "please upload X"
  "constraint", // Needs: a constraint or assumption the work depends on (printed in the proposal)
  "proposal", // Needs: one issued, frozen revision of the project's proposal (made only by the issue route)
  "task", // Execute
  "milestone", // Execute
  "change", // Execute: change request against the decision
  "risk", // Execute: work that could prevent the agreed outcome
  "update", // Execute: health update
  "purchase", // Execute: something to buy for the agreed option, with its receipt
  "invoice", // Execute: a bill for the work or purchases (made and issued only by the invoice routes)
  "payment", // Execute: money received against one invoice (Stripe or recorded by hand)
  "time", // Execute: hours neon1 worked on the agreed option, with the date and what was done
  "signoff", // Execute: an approval needed from outside (landlord, building, a licensed trade)
  "metric", // Observe
  "check", // Observe
  "incident", // Observe
  "handoff", // Normalize: checklist item
  "runbook", // Normalize
  "training", // Normalize
  "care", // Normalize: care plan
  "retro", // Normalize
]);
export type ItemKind = z.infer<typeof ItemKind>;


/** Is this the closing stage? The lane that stands for the "closed" step under any name or place in Settings,
 * or else the last one. A closed project is finished: it reopens by moving back a stage */
export function isClosed(stages: readonly { id: string; step?: Step }[], stageId: string) {
  const end = stages.find((s) => stepOf(s) === "closed") ?? stages.at(-1);
  return stages.length > 1 && end?.id === stageId;
}

/** May a client reopen a closed project themselves? Only one of their own that neon1 never worked on (a free account's).
 * Work neon1 delivered is reopened by neon1, and a client reports a problem on it instead (Zendesk's closed ticket, which
 * takes a follow-up) */
export const clientMayReopen = (t: { slug: string; prospect?: unknown }) => Boolean(t.prospect) || t.slug === "neon1";

/** Is this entry under Systems and accounts a vendor? Vendors are kept there to know who holds what, but there is no access to give to one */
export const isVendor = (i: { kind: string; fields: Record<string, unknown> }) => i.kind === "asset" && i.fields.vendor === true;

/** May a client archive this project? Only before the work starts or after it closes: work under way runs
 * under an agreement, so neon1 shelves it */
export function clientMayArchive(stages: readonly { id: string; step?: Step; layer?: string }[], stageId: string) {
  return isClosed(stages, stageId) || (stages.find((s) => s.id === stageId)?.layer ?? "needs") === "needs";
}


/** Which layer tab each kind of item lives under (plain.ts, so Home needs no schema) */
export { KIND_LAYER } from "./plain.ts";


export { RECORD_KINDS } from "./plain.ts";


/** Statuses a person may set on each kind; "approved" comes only from the approve route */
export const STATUSES: Partial<Record<ItemKind, readonly string[]>> = {
  option: ["draft", "proposed", "declined"],
  decision: [],
  // Revisions are issued and replaced only by the proposal routes
  proposal: [],
  // To buy (open), bought, installed (done), returned, or no longer needed (cancelled)
  purchase: ["open", "bought", "done", "returned", "cancelled"],
  // Invoices and payments change only through the billing routes
  invoice: [],
  payment: [],
  // Logged hours are a record of work done: there or not, with no status to move
  time: [],
};
// Every other kind is a simple work item. Backlog is work not yet planned, and cancelled is work dropped
// on purpose: neither done nor open, so it never counts as late. Earlier items keep their status
export const WORK_STATUSES = ["backlog", "open", "doing", "blocked", "done", "cancelled"] as const;


export { isFinished } from "./plain.ts";


/** May a person set `status` on an item of `kind`? */
export function settableStatus(kind: ItemKind, status: string) {
  return (STATUSES[kind] ?? WORK_STATUSES).includes(status);
}


/** A 1 to 5 score used to compare options */
export const Score = z.number().int().min(1).max(5);


/** How soon a work item needs attention, most urgent first. "none" is unset, and what earlier items read as */
export const Priority = z.enum(["urgent", "high", "medium", "low", "none"]);
export type Priority = z.infer<typeof Priority>;


/** Hours on one item, in quarter hours like logged time; set by neon1 only */
export const Hours = z.number().min(0).max(1000).refine((h) => Number.isInteger(h * 4), "Use quarter hours, such as 1.25 or 2.5.");


/** Where an intake request stands: waiting for neon1, accepted, declined, snoozed until a date, or a
 * duplicate of another request. Set by neon1 or the client's approver (canTriage); no triage reads as pending */
export const TriageState = z.enum(["pending", "accepted", "declined", "snoozed", "duplicate"]);
export type TriageState = z.infer<typeof TriageState>;
export const Triage = z.object({
  state: TriageState,
  // Snoozed: the first day it comes back to pending
  until: z.string().date().optional(),
  // Duplicate: the request it repeats
  duplicateOf: id.optional(),
  note: z.string().max(500).default(""),
  by: id,
  at: isoDate,
});
export type Triage = z.infer<typeof Triage>;


/** One item in a project layer: a question, task, option, measure, and so on */
export const Item = z.object({
  tenantId: id,
  projectId: id,
  id: id,
  kind: ItemKind,
  title: z.string().trim().min(1).max(160),
  body: z.string().max(20_000).default(""),
  status: z.string().max(24).default("open"),
  rank: z.string().max(64).default("m"),
  assigneeId: id.optional(),
  dueDate: z.string().date().optional(),
  // Options only: when neon1 first shared it. What was said on it before then stays neon1's
  sharedAt: isoDate.optional(),
  // Options only: declined while a draft, so the client gets none of it unless it's shared again
  neverShared: z.boolean().optional(),
  // Options only: the stretches it was taken back to draft after being shared. What was tried in them stays neon1's
  withheld: z.array(z.object({ from: isoDate, to: isoDate.optional() })).max(50).optional(),
  // Planning fields (work.ts). All optional, so items stored before they existed read as they did
  // Parsing fills the default; readers of a raw stored row use priorityOf
  priority: Priority.default("none").optional(),
  // First day of work, never after dueDate
  startDate: z.string().date().optional(),
  // Project labels on it (work.ts Label)
  labelIds: z.array(id).max(20).default([]).optional(),
  // The item it is part of: a sub-item of a task, milestone, or proposal option
  parentId: id.optional(),
  // The deliverable it counts toward (work.ts Deliverable)
  deliverableId: id.optional(),
  // The part (time-boxed slice of the project) it is planned into (work.ts Part)
  partId: id.optional(),
  // Parts it was moved out of while still open, so an earlier part keeps the slip on record (work.ts partProgress)
  carriedFrom: z.array(id).max(20).optional(),
  // neon1's estimate and the hours logged against this item alone; work.ts rolls them up to its parents
  estimateHours: Hours.optional(),
  loggedHours: Hours.optional(),
  // Requests only: the triage decision
  triage: Triage.optional(),
  // Put away, never deleted: done or cancelled work that neon1 hid from lists. Restoring clears it
  archivedAt: isoDate.optional(),
  // When the item last moved to done. Set by the server on the transition, kept through later edits,
  // cleared by reopening; completing again sets a new time, so it is the latest completion. Items done
  // before this field existed have none, and Insights counts them as "completion date unknown"
  completedAt: isoDate.optional(),
  // The timing the person asked for in their own words ("this month"), kept apart from dueDate, which
  // holds the absolute date it was resolved to when the request was made
  requestedTiming: z.string().max(80).optional(),
  // Requests only: the client's person who asked, set when it's made (neon1 names them on one it writes down for them)
  requestedBy: id.optional(),
  // Set when neon1 named who asked; unset, they wrote the request themselves and it stays theirs
  requestNamedBy: id.optional(),
  /** Kind-specific fields, validated by `itemFields` below */
  fields: z.record(z.string(), z.unknown()).default({}),
  ...versioned,
});
export type Item = z.infer<typeof Item>;


// Kind-specific fields. Unknown kinds store free-form fields
/** One expected purchase on an option: what, why, an example, an estimated price, and who buys it */
export const PurchaseLine = z.object({
  name: z.string().trim().min(1).max(120),
  why: z.string().max(300).default(""),
  example: z.string().max(300).default(""),
  estimate: z.string().max(80).default(""),
  buyer: z.enum(["client", "neon1"]).default("client"),
});
export type PurchaseLine = z.infer<typeof PurchaseLine>;


/** One line of where an option's hours go: a piece of the work and the hours it should take */
export const BasisLine = z.object({ work: z.string().trim().min(1).max(160), hours: z.number().min(0).max(1000) });
export type BasisLine = z.infer<typeof BasisLine>;

/**
 * How an option's price works. "fixed": one price, which changes only with an approved change.
 * "estimate": billed for the hours worked at the stated rate, expected to land between a low and a
 * high number of hours, and never above the high end unless a change is approved first
 */
export const Pricing = z.enum(["fixed", "estimate"]);
export type Pricing = z.infer<typeof Pricing>;

// The numbers behind a price, shared by an option and the terms copied into its decision
const priceFields = {
  pricing: Pricing.optional(),
  // The hourly rate in cents, and the expected hours from low to high (an estimate needs all three)
  rateCents: z.number().int().min(0).max(10_000_00).optional(),
  hoursLow: z.number().min(0).max(10_000).optional(),
  hoursHigh: z.number().min(0).max(10_000).optional(),
  // The share asked up front, as a percent: of a fixed price, or of an estimate's low end. Unset means
  // 50 on options stored before options stated it; new options state 30 unless the proposal agrees another share
  depositPercent: z.number().int().min(0).max(100).optional(),
  // Where the hours go, piece by piece, so the price can be checked against the work
  basis: z.array(BasisLine).max(40).optional(),
  // A fixed price's milestone or partial-work values, used if it ends before it's finished
  ifEndedEarly: z.string().max(600).optional(),
};

// An option in a proposal: its cost, scores, terms and how its price was reached
export const OptionFields = z.object({
  cost: z.string().max(80).default(""),
  costScore: Score.default(3),
  qualityScore: Score.default(3),
  effortScore: Score.default(3),
  timeline: z.string().max(80).default(""),
  recommended: z.boolean().default(false),
  // neon1's estimate of its own working time ("about 10 hours"), what the client pays vendors
  // directly, and the one result the client will be able to check. All optional, as written
  hours: z.string().max(80).default(""),
  outsideCosts: z.string().max(160).default(""),
  result: z.string().max(300).default(""),
  // What the option expects to be bought, each with who buys it (the client, unless agreed otherwise)
  purchases: z.array(PurchaseLine).max(30).default([]),
  ...priceFields,
  // Why neon1 recommends this option, or when it's the right one to pick, in a sentence or two
  why: z.string().max(400).default(""),
  // A revised copy of an approved option (its terms changed after approval, such as a smaller
  // deposit): the option it revises, which stays approved until the client approves this one instead
  revises: id.optional(),
  // The next phase of the work: the decision in force it adds to, which stays in force when this is approved
  adds: id.optional(),
  // A marked-up copy of the proposal this revision answers, when it came from one
  fromMarkup: id.optional(),
});

/** Are the scores worth showing? An unrated option is stored as 3, 3, 3, the same as a rated one, and neither sets it apart */
export const isRated = (f: { costScore: number; qualityScore: number; effortScore: number }) => [f.costScore, f.qualityScore, f.effortScore].some((n) => n !== 3);




// The material terms of an option exactly as approved, copied into the decision at approval time
export const DecisionTerms = z.object({
  title: z.string().max(160),
  // As long as an option's own text can be, or a long one couldn't be approved
  body: z.string().max(20_000).default(""),
  cost: z.string().max(80).default(""),
  timeline: z.string().max(80).default(""),
  hours: z.string().max(80).optional(),
  outsideCosts: z.string().max(160).optional(),
  result: z.string().max(300).optional(),
  costScore: Score.optional(),
  qualityScore: Score.optional(),
  effortScore: Score.optional(),
  recommended: z.boolean().optional(),
  purchases: z.array(PurchaseLine).max(30).optional(),
  ...priceFields,
});
export type DecisionTerms = z.infer<typeof DecisionTerms>;


// A decision is its own record of what was agreed: the option and version it came from, who approved
// and when (with their name and email as they were then), and a copy of the terms. Decisions made
// before terms were copied have no `terms`; their exact wording wasn't kept and is never backfilled
export const DecisionFields = z.object({
  optionId: id,
  optionVersion: z.number().int(),
  approvedBy: id,
  approvedAt: isoDate,
  conditions: z.string().max(2000).default(""),
  terms: DecisionTerms.optional(),
  approverName: z.string().max(80).optional(),
  approverEmail: z.string().max(254).optional(),
  // Earlier decisions on the same project that this one replaces; they stay readable as they were
  supersedes: z.array(id).max(50).optional(),
  // The decision this one was added to, when it's a further phase and not a replacement. Both are in force
  adds: id.optional(),
  // When it replaces an earlier decision: why, in the decision maker's words, as they signed it
  reason: z.string().max(1000).optional(),
  // The issued revision the option was approved from, and its ID there (0039-r2-B)
  proposalId: id.optional(),
  code: z.string().max(24).optional(),
  // The approver's initials agreeing that neon1 buys the listed items, to be paid back at cost
  initials: z.string().max(8).optional(),
  // The approver's electronic signature on this option ID, over a hash of the terms as approved
  signature: Signature.optional(),
});


// A measure: unit, which direction is better, baseline, target, and dated readings
export const MetricFields = z.object({
  category: z
    .enum(["performance", "reliability", "cost", "security", "adoption", "sla", "delivery"])
    .default("performance"),
  unit: z.string().max(24).default(""),
  direction: z.enum(["up", "down"]).default("up"),
  baseline: z.number().optional(),
  baselineDate: z.string().date().optional(),
  target: z.number().optional(),
  targetDate: z.string().date().optional(),
  readings: z.array(z.object({ at: z.string().date(), value: z.number(), note: z.string().max(200).default("") })).max(500).default([]),
  // A target that is a limit to stay within (a ceiling or a floor) rather than a goal to reach: it is never
  // "progress", and a reading past it is a breach
  limit: z.enum(["max", "min"]).optional(),
});


// Requirement priority (MoSCoW) and the health a status update reports
export const RequirementFields = z.object({ priority: z.enum(["must", "should", "could"]).default("should") });
export const UpdateFields = z.object({ health: Health });




// Who agreed, by initials, that neon1 buys an item for the client and is paid back at cost
// `limit` is set when the approval rests on a dollar limit the decision maker gave: the amount, and who gave it
export const Agreement = z.object({ by: id, name: z.string().max(80), initials: z.string().trim().min(1).max(8), at: isoDate, limit: z.object({ upTo: z.number().int(), setBy: z.string().max(80) }).optional(),
  // The wording and numbers the initials were given for, so an edit since then can always be read against them
  covers: z.object({
    title: z.string().max(200), body: z.string().max(20_000).optional(), time: z.string().max(120).optional(), cost: z.string().max(120).optional(), amount: z.number().int().optional(), phase: id.optional(),
    estimate: z.string().max(80).optional(), buyer: z.enum(["client", "neon1"]).optional(),
  }).optional() });
export type Agreement = z.infer<typeof Agreement>;

/** Approvals an edit ended: each stays on record with what it covered, when it ended, and who made the edit */
export const PastAgreement = Agreement.extend({ endedAt: isoDate, endedBy: z.string().max(80) });
export type PastAgreement = z.infer<typeof PastAgreement>;


/** A purchase in Execute: estimated and actual cost, where it was bought, who buys it, and the agreement
 * when neon1 buys it. The receipt is a file whose itemId is the purchase */
export const PurchaseFields = z.object({
  estimate: z.string().max(80).default(""),
  actual: z.string().max(80).default(""),
  // The estimate in whole dollars, so a limit can be checked against it. Unset: only the decision maker agrees
  amount: z.number().int().min(1).max(10_000_000).optional(),
  // Who last set `amount`, stamped by the API: an approval never rests on a limit when the approver set the amount
  amountBy: id.optional(),
  vendor: z.string().max(120).default(""),
  why: z.string().max(300).default(""),
  example: z.string().max(300).default(""),
  buyer: z.enum(["client", "neon1"]).default("client"),
  // The option it came from (0039-r2-B), when it came from an approval
  from: z.string().max(24).optional(),
  agreed: Agreement.optional(),
  past: z.array(PastAgreement).optional(),
});


/** Hours neon1 worked on one day; the item's title says what was done. `invoiceId` is set when an
 * issued invoice bills them, after which the entry is a record and no longer changes */
export const TimeFields = z.object({
  date: z.string().date(),
  // Quarter hours, up to a full day
  hours: z.number().positive().max(24).refine((h) => Number.isInteger(h * 4), "Use quarter hours, such as 1.25 or 2.5."),
  invoiceId: id.optional(),
  // The decision these hours are for, when more than one phase is in force; unset, the latest approved when logged
  phase: id.optional(),
  // Hours that are never billed, and why: a defect fix the agreement makes free, warranty work, or goodwill.
  // They're on record but count toward neither the bill nor the estimate's cap
  noCharge: z.enum(["defect", "warranty", "goodwill"]).optional(),
});
export type TimeFields = z.infer<typeof TimeFields>;


/** A work risk: likelihood and impact, the mitigation, and what it became if it occurred */
export const RiskFields = z.object({
  likelihood: z.enum(["low", "medium", "high"]),
  impact: z.enum(["low", "medium", "high"]),
  mitigation: z.string().trim().min(1).max(2000),
  became: id.optional(),
});
export type RiskFields = z.infer<typeof RiskFields>;


/** A change to the agreed work: what it does to the time and the cost, and the decision maker's
 * initials once they agree. A change with neither is ordinary work and needs no one's approval */
export const ChangeFields = z.object({
  time: z.string().trim().max(120).default(""),
  cost: z.string().trim().max(120).default(""),
  // The added cost in whole dollars, so a limit can be checked against it. Unset: only the decision maker initials
  amount: z.number().int().min(1).max(10_000_000).optional(),
  // Who last set `amount`, stamped by the API: an approval never rests on a limit when the approver set the amount
  amountBy: id.optional(),
  // The decision this change is to, when more than one phase is in force; unset, the latest approved when it was written
  phase: id.optional(),
  agreed: Agreement.optional(),
  past: z.array(PastAgreement).optional(),
});
export type ChangeFields = z.infer<typeof ChangeFields>;

/** The dollar amount a change or purchase carries for an approval limit to be checked against, if it has one */
export function approvalAmount(item: { kind: string; fields: Record<string, unknown> }): number | undefined {
  if (item.kind === "change") return ChangeFields.safeParse(item.fields).data?.amount;
  if (item.kind === "purchase") return PurchaseFields.safeParse(item.fields).data?.amount;
  return undefined;
}

// The fields an approval covers by kind: a new value in any of them needs new initials
const COVERED: Record<string, readonly string[]> = { change: ["time", "cost", "amount", "phase"], purchase: ["buyer", "amount", "estimate"] };

/** What initials given to this change or purchase now would cover */
export function coveredNow(item: { kind: string; title: string; body?: string; fields: Record<string, unknown> }): NonNullable<Agreement["covers"]> {
  return { title: item.title, ...(item.body ? { body: item.body } : {}), ...Object.fromEntries((COVERED[item.kind] ?? []).filter((k) => item.fields[k] !== undefined && item.fields[k] !== "").map((k) => [k, item.fields[k]])) };
}

/** The approval on record that saving `fields` would end, if it would: its time, cost, amount, or buyer changes */
export function endsApproval(item: { kind: string; fields: Record<string, unknown> }, fields: Record<string, unknown>): Agreement | undefined {
  const agreed = Agreement.safeParse(item.fields.agreed);
  const next = { ...item.fields, ...fields };
  return agreed.success && (COVERED[item.kind] ?? []).some((k) => (item.fields[k] ?? "") !== (next[k] ?? "")) ? agreed.data : undefined;
}

/** The words an approval was given for, when the title or description was edited since. Undefined when they still match */
export function approvedWords(item: { title: string; body?: string; fields: Record<string, unknown> }): { title: string; body?: string } | undefined {
  const c = Agreement.safeParse(item.fields.agreed).data?.covers;
  return c && (c.title !== item.title || (c.body ?? "") !== (item.body ?? "")) ? { title: c.title, body: c.body } : undefined;
}

/** Whether a change states an effect on the agreed time or cost, in words or as a dollar amount alone */
export const changesTheDeal = (f: Pick<ChangeFields, "time" | "cost" | "amount">) => Boolean(f.time || f.cost || f.amount);

/** Whether a change touches the agreed time or cost, and so waits on the decision maker */
export const changeNeedsApproval = (fields: Record<string, unknown>) => {
  const f = ChangeFields.parse(fields);
  return changesTheDeal(f) && !f.agreed;
};


/** Care that includes hours: how many each month, and the day the current month of care ends */
export const CareFields = z.object({
  hours: z.number().positive().max(1000).optional(),
  renews: z.string().date().optional(),
});
export type CareFields = z.infer<typeof CareFields>;


/** A client's own words about the work, given with a handover acceptance */
export const Quote = z.object({ text: z.string().trim().min(1).max(500), mayQuote: z.boolean() });


// A handover step the client accepted, with who, when, and a note
export const HandoffFields = z.object({
  // quote: words the client chose to leave, and whether neon1 may publish them (no names)
  accepted: z.object({ by: id, name: z.string().max(80), at: isoDate, note: z.string().max(500).default(""), quote: Quote.optional(), signature: Signature.optional() }).optional(),
});



// Which kinds validate their fields, and with which schema
export const itemFields: Partial<Record<ItemKind, z.ZodType>> = {
  purchase: PurchaseFields,
  risk: RiskFields,
  change: ChangeFields,
  care: CareFields,
  time: TimeFields,
  handoff: HandoffFields,
  option: OptionFields,
  decision: DecisionFields,
  metric: MetricFields,
  requirement: RequirementFields,
  update: UpdateFields,
};


/**
 * Where a file stands: receiving (link issued, bytes not confirmed), checking (bytes arrived, waiting
 * for the malware scan and a size check), ready (clean, the right size, downloadable), rejected (the
 * scan found a threat), or failed (bytes missing, the wrong size, or a scan that couldn't finish)
 */
export const FileState = z.enum(["receiving", "checking", "ready", "rejected", "failed"]);
export type FileState = z.infer<typeof FileState>;
/** Why a file failed, as a safe code the page turns into words */
export const FileProblem = z.enum(["missing", "size_mismatch", "scan_failed", "scan_unsupported", "timeout"]);
export type FileProblem = z.infer<typeof FileProblem>;


/**
 * File types a browser may show in a tab ("open" on a file). Only inert formats: never HTML, SVG, or
 * anything that runs script, so an uploaded file can't act as a page. Everything else downloads
 */
export const VIEWABLE = new Set(["application/pdf", "image/png", "image/jpeg", "image/gif", "image/webp", "text/plain"]);


/** A file's record. Bytes live in S3 under the organization's folder; `scan` gates downloads.
 * Placement has three levels: no project is organization level; a project with no layer is project
 * level; a project with a layer is filed in that layer. Older organization-level records carry a
 * layer that is ignored. With `itemId` it answers a "file needed" item */
export const DocumentRecord = z.object({
  tenantId: id,
  projectId: id.optional(),
  itemId: id.optional(),
  id: id,
  name: z.string().trim().min(1).max(200),
  layer: Layer.optional(),
  contentType: z.string().max(120),
  size: z.number().int().nonnegative(),
  key: z.string().max(512),
  // "skipped" is written only where the environment runs no scan (dev); production never produces it
  scan: z.enum(["pending", "clean", "infected", "skipped"]),
  needsApproval: z.boolean().default(false),
  // True once the file is ready; kept for older records and callers that only ask "is it there"
  uploaded: z.boolean().default(false),
  // Missing on records from before states existed: those read as ready if uploaded, else receiving
  state: FileState.optional(),
  problem: FileProblem.optional(),
  // The page this file is the saved copy of: one page keeps one file, updated in place
  pageId: id.optional(),
  // While a page's file is being replaced: the key of the last ready copy, kept until the new one is ready
  replaces: z.string().max(512).optional(),
  // Uploads let go before they were ready. Their links can still take the file for a while, so they're removed again with it
  dropped: z.array(z.string().max(512)).max(20).optional(),
  ...versioned,
});
export type DocumentRecord = z.infer<typeof DocumentRecord>;


/**
 * A page: a document people write together, kept with the files. Its content is a Yjs document (a
 * CRDT, so edits made at the same time merge instead of overwriting), stored whole as base64. `text`
 * is a plain copy for previews, search, download, and the assistants. No project: an organization
 * page. The project's own page has the ID "main" and is made the first time anyone opens it
 */
export const Page = z.object({
  tenantId: id,
  projectId: id.optional(),
  id: id,
  title: z.string().trim().min(1).max(120),
  // Encoded Yjs update; DynamoDB rows stop at 400 KB, so the API refuses growth past this
  state: z.string().max(300_000).default(""),
  text: z.string().max(40_000).default(""),
  // Who had it open in the last few seconds, by user ID
  seen: z.record(z.string(), z.object({ name: z.string().max(80), at: isoDate })).default({}),
  // Each writer's open history entry: its ID, when it began and last grew, and the blocks it covers.
  // Kept by the API, never sent to a browser
  log: z.record(z.string(), z.object({ id: z.string(), since: isoDate, at: isoDate, added: z.array(z.string()).max(100), changed: z.array(z.string()).max(100), removed: z.number().int().min(0), full: z.boolean().optional() })).optional(),
  ...versioned,
});
export type Page = z.infer<typeof Page>;
/** The ID of a project's own page */
export const MAIN_PAGE = "main";


/** A file's state, reading older records by their `uploaded` flag */
export function fileState(x: Pick<DocumentRecord, "state" | "uploaded">): FileState {
  return x.state ?? (x.uploaded ? "ready" : "receiving");
}


/** Who did what, when. Written in the same transaction as the change it describes */
export const AuditEvent = z.object({
  tenantId: id,
  at: isoDate,
  id: id,
  actorId: id,
  action: z.string().max(40),
  target: z.string().max(160),
  summary: z.string().max(300),
  // Each change an edit made, in words ("health At risk → On track"); missing on events from before
  // changes were recorded, and on events that are one thing (a comment, an approval)
  details: z.array(z.string().max(200)).max(12).optional(),
  // A notice for one person only (work assigned to them): it reaches their bell and inbox, and stays out of activity
  to: id.optional(),
  // Access-tier rows live in the separate access partition; older rows are audit tier.
  tier: z.enum(["audit", "access"]).optional(),
  // Short hash that groups events from one signed-in session.
  session: z.string().max(64).optional(),
  // A page edit's blocks, by ID; the page's history quotes what they read now
  lines: z.object({ added: z.array(z.string()).max(100), changed: z.array(z.string()).max(100) }).optional(),
});
export type AuditEvent = z.infer<typeof AuditEvent>;


/** Metric progress: (latest - baseline) / (target - baseline), clamped to 0..1 */
/** Which way is better (plain.ts) */
export { betterWhen } from "./plain.ts";


export function metricProgress(m: z.infer<typeof MetricFields>): number | undefined {
  const latest = m.readings.at(-1)?.value;
  if (m.limit || latest === undefined || m.baseline === undefined || m.target === undefined) return undefined;
  // Baseline already at target: reached while the latest reading is at the target or past it in the
  // better direction (the stored direction, since there is no baseline-to-target slope to read it from)
  if (m.target === m.baseline) return (m.direction === "down" ? latest <= m.target : latest >= m.target) ? 1 : 0;
  const p = (latest - m.baseline) / (m.target - m.baseline);
  return Math.max(0, Math.min(1, p));
}



// Decisions no later one replaced, oldest approval first
function unreplaced<T extends { id: string; kind: string; fields: Record<string, unknown> }>(items: T[]): T[] {
  const decisions = items.filter((i) => i.kind === "decision");
  const replaced = new Set(decisions.flatMap((d) => (Array.isArray(d.fields.supersedes) ? (d.fields.supersedes as string[]) : [])));
  return decisions.filter((d) => !replaced.has(d.id)).sort((a, b) => String(a.fields.approvedAt ?? "").localeCompare(String(b.fields.approvedAt ?? "")));
}

/**
 * Every decision in force, oldest approval first: the project's own, and each further phase added to it. Two that
 * neither replace nor add to each other are an old ambiguity, where only the latest counts, as currentDecision says
 */
export function decisionsInForce<T extends { id: string; kind: string; fields: Record<string, unknown> }>(items: T[]): T[] {
  const live = unreplaced(items);
  const base = live.filter((d) => !d.fields.adds).at(-1);
  return live.filter((d) => d === base || d.fields.adds);
}

/**
 * The project's current agreement (AUTH-P06): the decision no later decision supersedes. Approved
 * options and their decisions stay as history; this picks which one is in force, the same way for the
 * Overview, Next step, and anything else that names it. `ambiguous` is true when more than one decision
 * is unsuperseded (the latest approval is shown, and callers may say so); `legacy` when a project has an
 * approved option but no decision record, so the option is named without decision terms
 */
export function currentDecision<T extends { id: string; kind: string; status: string; fields: Record<string, unknown>; updatedAt?: string }>(items: T[]):
  { decision?: T; option?: T; ambiguous: boolean; legacy: boolean } {
  const live = unreplaced(items);
  const decision = live.at(-1);
  if (decision) return { decision, option: items.find((i) => i.id === decision.fields.optionId), ambiguous: live.filter((d) => !d.fields.adds).length > 1, legacy: false };
  const approved = items.filter((i) => i.kind === "option" && i.status === "approved").sort((a, b) => String(a.updatedAt ?? "").localeCompare(String(b.updatedAt ?? "")));
  return { option: approved.at(-1), ambiguous: approved.length > 1, legacy: approved.length > 0 };
}


/**
 * Whether a measure has reached its target: one rule for project cards, Insights, and anything else
 * (AUTH-P03). undefined when it can't be judged yet (no baseline, target, or reading)
 */
/** A limit's latest reading past it: over a ceiling or under a floor */
export function limitBreached(m: z.infer<typeof MetricFields>): boolean {
  const latest = m.readings.at(-1)?.value;
  if (!m.limit || latest === undefined || m.target === undefined) return false;
  return m.limit === "max" ? latest > m.target : latest < m.target;
}

// Whether a metric has reached its target; undefined without a target or a reading
export function metricReached(fields: unknown): boolean | undefined {
  const m = MetricFields.safeParse(fields);
  if (!m.success) return undefined;
  const p = metricProgress(m.data);
  return p === undefined ? undefined : p >= 1;
}


/**
 * The completion time an item should carry after a save (see Item.completedAt). Moving to done stamps
 * `at`; staying done keeps whatever it had (a legacy item stays unknown rather than getting an
 * invented date); anything else clears it
 */
export function completionAfter(prev: Pick<Item, "status" | "completedAt"> | undefined, nextStatus: string, at: string): string | undefined {
  if (nextStatus !== "done") return undefined;
  return prev?.status === "done" ? prev.completedAt : at;
}


/**
 * The assessment fields that go with setting a project's health: who and when, or none when it is set
 * back to not assessed
 */
export function assessed(health: Health, by: string, at: string): { assessedBy?: string; assessedAt?: string } {
  return health === "not_started" ? { assessedBy: undefined, assessedAt: undefined } : { assessedBy: by, assessedAt: at };
}


/**
 * A calendar event of the organization's own, beside the dates its projects carry: someone's leave, an
 * office closure or event, a meeting, a care plan's monthly call or re-check. Anything that can move
 * when work gets done. A repeat makes it recur weekly or monthly from its first date (until a last one)
 */
export const CalEventKind = z.enum(["leave", "office", "meeting", "care", "other"]);
export type CalEventKind = z.infer<typeof CalEventKind>;
export const CalRepeat = z.enum(["none", "weekly", "monthly"]);
export const CalEvent = z.object({
  tenantId: id,
  id: id,
  title: z.string().trim().min(1).max(120),
  kind: CalEventKind,
  // First (or only) day; endDate makes it span days (leave, a conference)
  date: z.string().date(),
  endDate: z.string().date().optional(),
  // A time of day (24-hour HH:MM, the organization's time zone); none means all day
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  repeat: CalRepeat.default("none"),
  // The last day a repeat runs; none means it keeps going
  until: z.string().date().optional(),
  // Who it's about (someone's leave), and the project it touches, both optional
  personId: id.optional(),
  projectId: id.optional(),
  notes: z.string().max(500).default(""),
  ...versioned,
});
export type CalEvent = z.infer<typeof CalEvent>;


/** The days in [from, to] an event falls on (its first day for a span); a repeat recurs on the same
 * weekday (weekly) or day of the month (monthly, the month's last day when it's shorter) */
export function occurrences(e: Pick<CalEvent, "date" | "repeat" | "until">, from: string, to: string): string[] {
  const last = e.until && e.until < to ? e.until : to;
  if (e.repeat === "none" || !e.repeat) return e.date >= from && e.date <= to ? [e.date] : [];
  const out: string[] = [];
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  if (e.repeat === "weekly") {
    let d = new Date(e.date + "T00:00:00Z");
    // Jump close to the range, then step a week at a time
    const gap = Math.floor((Date.parse(from + "T00:00:00Z") - d.getTime()) / (7 * 864e5));
    if (gap > 0) d = new Date(d.getTime() + gap * 7 * 864e5);
    for (; iso(d) <= last; d = new Date(d.getTime() + 7 * 864e5)) if (iso(d) >= from && iso(d) >= e.date) out.push(iso(d));
    return out;
  }
  const day = Number(e.date.slice(8, 10));
  let y = Number(from.slice(0, 4)), m = Number(from.slice(5, 7)) - 1;
  for (let k = 0; k < 400; k++) {
    const len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const d = iso(new Date(Date.UTC(y, m, Math.min(day, len))));
    if (d > last) break;
    if (d >= from && d >= e.date) out.push(d);
    m++;
    if (m > 11) { m = 0; y++; }
  }
  return out;
}
