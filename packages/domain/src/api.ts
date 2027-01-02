// packages/domain/src/api.ts - Request bodies for the API, shared with the web client.


import { NotifyPrefs } from "./notify-prefs.ts";
import { InvoiceLine, InvoiceType, PaymentMethod, ReversalWhy, SignInput } from "./billing.ts";
import { z } from "zod";
import { AccessLevel, CalEventKind, CalRepeat, Health, HomeLayouts, Hours, ItemKind, Layer, Pricing, Priority, ProjectPerson, Scheme, Theme, Tour, TriageState, Workflow, email, id, ChoiceFields, Quote, Blueprint } from "./model.ts";
import { LabelColor, RelationInput, ViewFilter, ViewGroup, ViewSort, ViewVisibility, datesProblem, partDatesProblem } from "./work.ts";
import { QUICK_FIX_MAX_HOURS } from "./defaults.ts";
import { isTimeZone } from "./timing.ts";


// Organizations (operator only)
// The link rules live in forms.ts, which needs no schema library, so the web app can run them without Zod
import { linkedinLink, LINKEDIN_HINT, normalizeLink } from "./forms.ts";
export { linkedinLink, LINKEDIN_HINT, normalizeLink };

// A city and state, as typed
const placeText = z.string().trim().max(80);
const Place = placeText.default("");
// A website or public page; "" for none, otherwise it must make a real address
const linkText = z.string().trim().max(200).refine((v) => v === "" || normalizeLink(v) !== undefined, "Enter a web address, like yourbusiness.com.").transform((v) => (v ? normalizeLink(v)! : ""));
const Link = linkText.default("");

const linkedin = (kind: "person" | "company") => z.string().trim().max(200).refine((v) => v === "" || linkedinLink(v, kind) !== undefined, LINKEDIN_HINT[kind]).transform((v) => (v ? linkedinLink(v, kind)! : ""));

/** Where neon1 can see an organization from outside: a place, a link, both, or neither. Both are
 * optional, so a person who'd rather stay private can still start; Home asks again later */
export const PublicFace = z.object({ place: Place, link: Link });

// A new organization: its name, and optionally its address slug and test flag
/** A client's name for one write, so sending it again doesn't make a second (apps/api lib/once.ts) */
export const RequestId = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);

export const CreateTenantInput = z.object({
  requestId: RequestId.optional(),
  name: z.string().trim().min(1).max(80),
  slug: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/).optional(),
  test: z.boolean().optional(),
  // neon1 usually knows these when it makes a client's organization; the client's admin can add them later
  place: Place,
  link: Link,
});

/** An admin's edit of the organization's place and link (Settings) */
// Left out, the company page stays as it is
export const OrgProfileInput = z.object({ version: z.number().int(), place: Place, link: Link, linkedin: linkedin("company").optional() });


// People
/** A project person as sent: `approveUpTo` of null takes a limit away, and leaving it out keeps the one they have */
export const PersonInput = ProjectPerson.omit({ limitBy: true, approveUpTo: true }).extend({ approveUpTo: z.number().int().min(1).max(10_000_000).nullable().optional() });
export type PersonInput = z.infer<typeof PersonInput>;
export const InviteInput = z.object({
  people: z
    .array(
      z.object({
        email: email,
        name: z.string().trim().max(80).default(""),
        title: z.string().trim().max(80).default(""),
        access: AccessLevel.default("editor"),
      }),
    )
    .min(1)
    .max(50),
});


// Admins change access, title, or status; the version guards against stale edits
export const UpdateMemberInput = z.object({
  version: z.number().int(),
  access: AccessLevel.optional(),
  title: z.string().trim().max(80).optional(),
  status: z.enum(["joined", "deactivated"]).optional(),
});


// Projects. Every update carries the version the client read, for conflict checks
export const CreateProjectInput = z.object({
  // Chosen once per submit by the browser, so a retry after a lost reply returns the same project
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
  name: z.string().trim().min(1).max(120),
  template: z.string().max(40).default("blank"),
  // Every project runs on NEON's phases; the Workbench (one shared page) is retired, so "neon" is the only value
  workflow: z.literal("neon").default("neon"),
  // A workflow for this project alone (Project.flow); unset follows its type's, then the organization's default
  flow: id.optional(),
  start: z.enum(["intake", "proposal"]).default("intake"),
  // The picture the project opens on (Project.lens)
  lens: z.enum(["page", "updates", "board", "timeline", "work", "plan", "steps"]).optional(),
  summary: z.string().max(500).default(""),
  outcome: z.string().max(500).default(""),
  example: z.string().max(2000).default(""),
  targetDate: z.string().date().optional(),
  flags: z.array(z.enum(["pii", "phi", "payment"])).default([]),
  people: z.array(PersonInput).max(50).default([]),
  metrics: z
    .array(z.object({ title: z.string().trim().min(1).max(160), unit: z.string().max(24).default(""), baseline: z.number().optional(), target: z.number().optional() }))
    .max(10)
    .default([]),
});


// Partial project edit; null clears the target date
export const UpdateProjectInput = z.object({
  version: z.number().int(),
  name: z.string().trim().min(1).max(120).optional(),
  summary: z.string().max(500).optional(),
  outcome: z.string().max(500).optional(),
  health: Health.optional(),
  targetDate: z.string().date().nullable().optional(),
  archived: z.boolean().optional(),
  people: z.array(PersonInput).max(50).optional(),
  // A retired Workbench project moves back to NEON's phases; nothing moves to a Workbench any more
  workflow: z.literal("neon").optional(),
  // null goes back to the type's or the organization's workflow
  flow: id.nullable().optional(),
  lens: z.enum(["page", "updates", "board", "timeline", "work", "plan", "steps"]).optional(),
  // Sensitive data found once the work is under way is flagged then, with an activity line
  flags: z.array(z.enum(["pii", "phi", "payment"])).max(3).optional(),
});


// neon1 grows a quick fix into a full project of a type, with a note on why; nothing else changes until the client approves a revised proposal
export const GrowProjectInput = z.object({
  version: z.number().int(),
  // One of pairings.ts SERVICE_TYPES, checked by the route (kept out of here so the schemas stay small)
  type: z.string().trim().min(1).max(40),
  note: z.string().trim().max(1000).default(""),
});
export type GrowProjectInput = z.infer<typeof GrowProjectInput>;

/** Settings saves every workflow and the scheme at once. Established's lanes are stored as the organization's stages */
export const SaveWorkflowsInput = z.object({
  version: z.number().int(),
  workflows: z.array(Workflow).min(1).max(13),
  scheme: Scheme,
  blueprints: z.array(Blueprint).max(60).optional(),
});


// A move names its neighbours; the API computes the new rank between them
export const MoveProjectInput = z.object({
  version: z.number().int(),
  stageId: id,
  before: z.string().max(64).optional(),
  after: z.string().max(64).optional(),
  reason: z.string().max(300).optional(),
});


// Items inside a layer
export const CreateItemInput = z.object({
  kind: ItemKind,
  title: z.string().trim().min(1).max(160),
  body: z.string().max(20_000).default(""),
  status: z.string().max(24).optional(),
  assigneeId: id.optional(),
  dueDate: z.string().date().optional(),
  // Planning fields (work.ts). Hours are neon1's alone, and the route refuses them from anyone else
  priority: Priority.optional(),
  startDate: z.string().date().optional(),
  labelIds: z.array(id).max(20).optional(),
  parentId: id.optional(),
  deliverableId: id.optional(),
  partId: id.optional(),
  estimateHours: Hours.optional(),
  loggedHours: Hours.optional(),
  fields: z.record(z.string(), z.unknown()).default({}),
  // The client's name for this one logical create, kept while its draft exists. Sending it again (a retry
  // after a lost reply, or after part of a batch failed) returns the item already made instead of a
  // second one (EP-04). Scoped to the person and project on the server
  requestId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
  // Who asked, on a request neon1 writes down for them; anyone else's request is their own
  requestedBy: id.optional(),
}).superRefine((i, ctx) => {
  const problem = datesProblem(i.startDate, i.dueDate);
  if (problem) ctx.addIssue({ code: "custom", path: ["startDate"], message: problem });
});


// Partial item edit; null clears the assignee or due date
export const UpdateItemInput = z.object({
  version: z.number().int(),
  title: z.string().trim().min(1).max(160).optional(),
  body: z.string().max(20_000).optional(),
  status: z.string().max(24).optional(),
  rank: z.string().max(64).optional(),
  assigneeId: id.nullable().optional(),
  dueDate: z.string().date().nullable().optional(),
  priority: Priority.optional(),
  startDate: z.string().date().nullable().optional(),
  labelIds: z.array(id).max(20).optional(),
  parentId: id.nullable().optional(),
  deliverableId: id.nullable().optional(),
  partId: id.nullable().optional(),
  estimateHours: Hours.nullable().optional(),
  loggedHours: Hours.nullable().optional(),
  requestedBy: id.nullable().optional(),
  fields: z.record(z.string(), z.unknown()).optional(),
}).superRefine((i, ctx) => {
  // Both sent in this edit; an edit of one is checked against the other as stored, by the route
  const problem = datesProblem(i.startDate, i.dueDate);
  if (problem) ctx.addIssue({ code: "custom", path: ["startDate"], message: problem });
});


// --- Work planning (work.ts): labels, relations, deliverables, parts, triage, archive, saved views ---

// Labels nest one under another and carry a color
export const CreateLabelInput = z.object({ name: z.string().trim().min(1).max(40), color: LabelColor, parentId: id.optional() });
export const UpdateLabelInput = z.object({ version: z.number().int(), name: z.string().trim().min(1).max(40).optional(), color: LabelColor.optional(), parentId: id.nullable().optional() });

// `from` is `type` `to`: "a blocked_by b" is stored as "b blocks a"
export const CreateRelationInput = z.object({ from: id, to: id, type: RelationInput });

// Deliverables: what a project hands over, with a name and summary
export const CreateDeliverableInput = z.object({ name: z.string().trim().min(1).max(120), summary: z.string().max(500).default(""), dueDate: z.string().date().optional() });
export const UpdateDeliverableInput = z.object({ version: z.number().int(), name: z.string().trim().min(1).max(120).optional(), summary: z.string().max(500).optional(), dueDate: z.string().date().nullable().optional() });

// A part's end never comes before its start; parts may share days
export const CreatePartInput = z.object({ name: z.string().trim().min(1).max(60), summary: z.string().max(500).default(""), startDate: z.string().date(), endDate: z.string().date() }).superRefine((p, ctx) => {
  const problem = partDatesProblem(p.startDate, p.endDate);
  if (problem) ctx.addIssue({ code: "custom", path: ["endDate"], message: problem });
});
// Partial part edit; a date sent alone is checked against the other as stored, by the route
export const UpdatePartInput = z.object({ version: z.number().int(), name: z.string().trim().min(1).max(60).optional(), summary: z.string().max(500).optional(), startDate: z.string().date().optional(), endDate: z.string().date().optional() }).superRefine((p, ctx) => {
  const problem = p.startDate && p.endDate ? partDatesProblem(p.startDate, p.endDate) : undefined;
  if (problem) ctx.addIssue({ code: "custom", path: ["endDate"], message: problem });
});

// The triage of one request; `until` and `duplicateOf` go with their states only (work.ts triageProblem)
export const TriageInput = z.object({ version: z.number().int(), state: TriageState, until: z.string().date().optional(), duplicateOf: id.optional(), note: z.string().trim().max(500).default("") });

// Archiving and restoring name the version they act on
export const ArchiveItemInput = z.object({ version: z.number().int() });

// Moving an item names the version it was read at and the project it goes to
export const MoveItemInput = z.object({ version: z.number().int(), toProjectId: id });

// Duplicating an item names the version it was read at and the project the copy goes to (its own, or another)
export const DuplicateItemInput = MoveItemInput;

// A saved view: its name, optional project, who sees it, and its filter, grouping and sort
export const CreateViewInput = z.object({
  name: z.string().trim().min(1).max(60),
  projectId: id.optional(),
  visibility: ViewVisibility.default("personal"),
  filter: ViewFilter.default({ archived: "hide" }),
  group: ViewGroup.default("none"),
  sort: z.array(ViewSort).max(3).default([]),
});
export const UpdateViewInput = z.object({
  version: z.number().int(),
  name: z.string().trim().min(1).max(60).optional(),
  projectId: id.nullable().optional(),
  visibility: ViewVisibility.optional(),
  filter: ViewFilter.optional(),
  group: ViewGroup.optional(),
  sort: z.array(ViewSort).max(3).optional(),
});


// Approval pins the option version shown to the approver. Initials agree that neon1 buys the items the
// option lists for neon1 to buy, paid back at cost; they're required only when it lists any
// The decision maker signs the approval: typed name and consent. Initials are kept for older callers;
// when neon1 buys items, initials come from the signed name. Changing an earlier decision needs a reason
// `proposal`: the revision the approver read, so a signature never lands on one issued since
export const ApproveInput = z.object({ version: z.number().int(), proposal: z.string().max(64).optional(), conditions: z.string().max(2000).default(""), reason: z.string().trim().max(1000).default(""), initials: z.string().trim().max(8).optional(), signature: SignInput });

// neon1 issues the next revision of a project's proposal, saying what changed
// `goodUntil`: the last day its prices can be approved; left out, PRICE_CHECK_DAYS from today
export const IssueInput = z.object({ note: z.string().trim().max(1000).default(""), goodUntil: z.string().date().optional() });

// A quick fix's quote, written and issued in one step by neon1: what the fix is, and its price, either
// fixed or hours at a rate (never billed past the high end). Nothing is asked up front. The option it
// writes is the project's one open option unless `optionId` names another; `version` guards an edit
export const QuoteInput = z
  .object({
    optionId: id.optional(),
    version: z.number().int().optional(),
    title: z.string().trim().min(1).max(160).default("The fix"),
    body: z.string().max(8000).default(""),
    pricing: Pricing,
    priceCents: z.number().int().positive().max(1_000_000_00).optional(),
    rateCents: z.number().int().positive().max(10_000_00).optional(),
    hoursLow: z.number().positive().max(QUICK_FIX_MAX_HOURS).optional(),
    hoursHigh: z.number().positive().max(QUICK_FIX_MAX_HOURS).optional(),
    timeline: z.string().trim().max(80).default(""),
    note: z.string().trim().max(1000).default(""),
  })
  .superRefine((q, ctx) => {
    // A fixed price needs its amount; an estimate needs a rate and its high end, with the low end under it
    if (q.pricing === "fixed" && !q.priceCents) ctx.addIssue({ code: "custom", path: ["priceCents"], message: "Give the fixed price." });
    if (q.pricing === "estimate" && !q.rateCents) ctx.addIssue({ code: "custom", path: ["rateCents"], message: "Give the hourly rate." });
    if (q.pricing === "estimate" && !q.hoursHigh) ctx.addIssue({ code: "custom", path: ["hoursHigh"], message: "Give the most hours it can take." });
    if (q.pricing === "estimate" && q.hoursLow && q.hoursHigh && q.hoursLow > q.hoursHigh) ctx.addIssue({ code: "custom", path: ["hoursLow"], message: "The fewest hours can't be more than the most." });
  });
export type QuoteInput = z.infer<typeof QuoteInput>;

// A decision maker agrees, by initials, that neon1 buys one item to be paid back at cost
export const AgreeInput = z.object({ version: z.number().int(), initials: z.string().trim().min(1).max(8) });

// The client accepts a handover step, with an optional note
export const AcceptInput = z.object({ version: z.number().int(), note: z.string().trim().max(500).default(""), quote: Quote.optional(), signature: SignInput });
// The whole handover, with one signature. `steps`: the steps the signer was shown, so a signature never lands on
// one added or changed since. Older pages don't send it
export const AcceptHandoverInput = AcceptInput.omit({ version: true }).extend({ steps: z.array(z.object({ id: z.string().max(64), version: z.number().int() })).max(10_000).optional() });


// --- Billing: the service agreement, invoices, and payments ---------------------------

// Signing the service agreement names the edition and hash the signer was shown, so a newer text can't be signed blind
// Choices left out are recorded as not allowed without asking, never as yes
// Signing records the organization's legal name and mailing address, the signer's authority, and both
// choices, each picked by the signer (nothing is preselected)
export const SignAgreementInput = SignInput.extend({
  edition: z.string().max(16),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
  choices: ChoiceFields,
  legalName: z.string().trim().min(2).max(120),
  address: z.string().trim().min(10).max(300),
  authority: z.literal(true),
});
// An admin changes the choices any time after signing
export const AgreementChoicesInput = ChoiceFields;
// A later change also records that the admin may make these choices for the organization
export const ChangeChoicesInput = ChoiceFields.extend({ authorized: z.literal(true) });

// neon1 drafts an invoice; without lines, 1NEON suggests them from the decision or the purchases
export const CreateInvoiceInput = z.object({
  type: InvoiceType,
  lines: z.array(InvoiceLine).min(1).max(100).optional(),
  decisionId: z.string().max(64).optional(),
  appliesTo: z.string().max(64).optional(),
  goodwill: z.boolean().optional(),
  // Money owed back, not a discount
  refund: z.boolean().optional(),
  termsDays: z.number().int().min(0).max(90).optional(),
  note: z.string().trim().max(1000).default(""),
  // The invoices the screen read as issued when it filled the lines in: one voided before Save was still taken off
  sawIssued: z.array(z.string().max(64)).max(10_000).optional(),
});

// A draft's lines, tax, terms, or note
export const UpdateInvoiceInput = z.object({
  version: z.number().int(),
  lines: z.array(InvoiceLine).min(1).max(100).optional(),
  taxCents: z.number().int().min(0).max(100_000_000).optional(),
  termsDays: z.number().int().min(0).max(90).optional(),
  note: z.string().trim().max(1000).optional(),
});

// Issue a draft, or void an issued invoice with a reason
// What a client's payables team needs on an invoice. The tax ID is theirs and neon1's alone to see
export const BillingDetailsInput = z.object({
  poNumber: z.string().trim().max(60).default(""),
  payablesEmail: z.union([z.literal(""), z.string().trim().max(254).email()]).default(""),
  taxId: z.string().trim().max(40).default(""),
  // The member asked to pay invoices and named on them. Empty: the project's decision maker, else the first admin; left out: unchanged
  contactId: z.string().max(64).optional(),
});
export type BillingDetails = z.infer<typeof BillingDetailsInput>;
// A change names only what the person changed
export const BillingDetailsChange = z.object({
  poNumber: BillingDetailsInput.shape.poNumber.removeDefault().optional(),
  payablesEmail: BillingDetailsInput.shape.payablesEmail.removeDefault().optional(),
  taxId: BillingDetailsInput.shape.taxId.removeDefault().optional(),
  contactId: BillingDetailsInput.shape.contactId,
});
export const IssueInvoiceInput = z.object({ version: z.number().int() });
export const VoidInvoiceInput = z.object({ version: z.number().int(), reason: z.string().trim().min(3).max(500) });

// A payment neon1 received outside Stripe (check, Zelle, wire), or a bank or card payment Stripe didn't report
export const RecordPaymentInput = z.object({
  amountCents: z.number().int().positive().max(1_000_000_000),
  method: PaymentMethod,
  ref: z.string().trim().max(120).default(""),
  receivedAt: z.string().date(),
});
// Taking back a payment recorded by hand, whole: a check that bounced, or one on the wrong invoice. `version` is the payment's
// `why` says whether the money came back or never came (ReversalWhy). Left out, it reads as it did before it was asked
export const ReversePaymentInput = z.object({ version: z.number().int().positive(), reason: z.string().trim().min(3).max(200), why: ReversalWhy.optional() });


// The signed-in person's own profile
export const UpdateMeInput = z.object({
  version: z.number().int(),
  name: z.string().trim().max(80).optional(),
  title: z.string().trim().max(80).optional(),
  // The person's own public pages, both optional; "" removes one
  linkedin: linkedin("person").optional(),
  // Their own business's page, for someone who works on their own account
  businessLinkedin: linkedin("company").optional(),
  // No default here: left out means unchanged
  website: linkText.optional(),
  linksCard: z.enum(["shown", "hidden"]).optional(),
  phone: z.string().trim().max(32).optional(),
  theme: Theme.optional(),
  // An IANA zone name; anything the engine does not know is refused
  timeZone: z.string().max(64).refine(isTimeZone, "Pick a time zone from the list.").optional(),
  menu: z.enum(["default", "mini"]).optional(),
  tour: Tour.optional(),
  guide: z.enum(["shown", "hidden"]).optional(),
  // Home's layout for every organization, sent whole
  home: HomeLayouts.optional(),
  notify: NotifyPrefs.optional(),
  // Yes or no to texts; the API records when
  smsConsent: z.boolean().optional(),
});


/** Every error the API returns has this shape */
export interface ApiError {
  error: string;
  message: string;
  current?: unknown;
  // What a refusal names, for the screen to act on
  detail?: unknown;
}


/** The largest file anyone can add (a free account takes less: PROSPECT_LIMITS) */
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

/** Start an upload: the record is made first, then the browser sends the bytes straight to storage */
export const CreateDocInput = z.object({
  name: z.string().trim().min(1).max(200),
  contentType: z.string().max(120).default("application/octet-stream"),
  size: z.number().int().positive("That file is empty. Add something to it, then upload it again.").max(MAX_FILE_BYTES, "One file can be up to 100 MB."),
  // Left out: organization level (no project) or project level (a project, no layer)
  layer: Layer.optional(),
  projectId: id.optional(),
  itemId: id.optional(),
  // Saved from this page: the page's file is made once and then updated in place
  pageId: id.optional(),
});

// Move a file between levels. Both fields are the new placement as a whole: null clears one
export const MoveDocInput = z.object({
  projectId: id.nullable(),
  layer: Layer.nullable(),
});


// A calendar event of the organization's own (model.ts CalEvent); clearing an optional field sends null
export const CreateCalEventInput = z.object({
  title: z.string().trim().min(1).max(120),
  kind: CalEventKind,
  date: z.string().date(),
  endDate: z.string().date().optional(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  repeat: CalRepeat.default("none"),
  until: z.string().date().optional(),
  personId: id.optional(),
  projectId: id.optional(),
  notes: z.string().max(500).default(""),
});
export const UpdateCalEventInput = z.object({
  version: z.number().int(),
  title: z.string().trim().min(1).max(120).optional(),
  kind: CalEventKind.optional(),
  date: z.string().date().optional(),
  endDate: z.string().date().nullable().optional(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable().optional(),
  repeat: CalRepeat.optional(),
  until: z.string().date().nullable().optional(),
  personId: id.nullable().optional(),
  projectId: id.nullable().optional(),
  notes: z.string().max(500).optional(),
});
