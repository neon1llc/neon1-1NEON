// apps/api/src/seed.ts - Demo data for local development and screenshots: neon1 itself, two sample
// clients, and one prospect that signed itself up.


import * as Y from "yjs";
import { getSchema, Node } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { prosemirrorJSONToYDoc } from "@tiptap/y-tiptap";
import { AGREEMENT_EDITION, AGREEMENT_TEXT, SIGN_AUTHORITY, CalEvent, Deliverable, InvoiceFields, Label, Part, Relation, SavedView, alignPrice, assessed, canonical, depositLines, finalLines, invoiceNumber, invoiceTotal, DEFAULT_STAGES, Item, formatClientId, formatProspectId, PORTAL_TERMS_EDITION, newId, normalizeRelation, Page, rankBetween, sha256Hex, signature, type Member, type Project, type Tenant, type User } from "@1neon/domain";
import type { Repo } from "./store/repo.ts";
import { issueProposal } from "./proposals.ts";


// A made-up hourly rate for the demo's estimates. It is not neon1's rate, and the pages never print it
const RATE_CENTS = 12_000;

// ISO timestamp `offset` days from now, so demo data always looks recent
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString();


/** Fill an empty store with demo people, organizations, and projects. Returns them for tests */
export async function seed(repo: Repo, operatorEmail = "pradeep@neon1.tech") {
  const t0 = day(-30);
  // A demo person; `strong` stands in for a passkey or authenticator app
  const user = (email: string, name: string, title: string, strong = false): User => ({
    id: newId("u"), email, name, title, phone: "", operator: false, strongAuth: strong, theme: "providence", menu: "default", version: 1, createdAt: t0, updatedAt: t0, updatedBy: "seed",
  });
  // People: the operator, an Harborline admin and editor, and a Ridgeview contact who hasn't joined yet
  const pradeep = user(operatorEmail, "Pradeep", "Engineer", true);
  const dana = user("tomas@harborlineoutfitters.example", "Tomas Greer", "Inventory lead");
  const raj = user("priya@harborlineoutfitters.example", "Priya Raman", "Operations director", true);
  const lee = user("lee@ridgeviewauto.example", "Lee Moreno", "Operations lead");
  for (const u of [pradeep, dana, raj, lee]) await repo.createUser(u);

  // Organizations: neon1 itself (N1-0001) and two sample clients
  // Each with where it's based (and neon1 with its real site), as sign-up and Settings ask for
  const org = async (name: string, slug: string, face: Pick<Tenant, "place" | "link">): Promise<Tenant> => {
    const n = await repo.nextClientNumber();
    const t: Tenant = { id: newId("t"), slug, clientId: formatClientId(n), name, ...face, status: "active", stages: DEFAULT_STAGES, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id };
    await repo.createTenant(t);
    return t;
  };
  const neon1 = await org("neon1", "neon1", { place: "Albany, NY", link: "https://neon1.tech/" });
  const acme = await org("Harborline Outfitters", "harborline-outfitters", { place: "Kingston, NY" });
  const harbor = await org("Ridgeview Auto Group", "ridgeview-auto", { place: "Long Beach, NY" });

  // Memberships, including one still invited
  const member = async (t: Tenant, u: User, access: Member["access"], status: Member["status"] = "joined") => {
    const m: Member = { tenantId: t.id, userId: u.id, email: u.email, name: u.name, title: u.title, access, status, invitedBy: pradeep.id, invitedAt: t0, joinedAt: status === "joined" ? day(-20) : undefined, lastSeenAt: status === "joined" ? day(-1) : undefined, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id };
    await repo.saveMember(m, { create: true });
  };
  await member(neon1, pradeep, "admin");
  await member(acme, pradeep, "admin");
  await member(acme, raj, "admin");
  await member(acme, dana, "editor");
  await member(harbor, pradeep, "admin");
  await member(harbor, lee, "admin", "invited");

  // Harborline signed neon1's service agreement when it became a client; Ridgeview hasn't yet
  const signedAcme: Tenant = { ...acme, agreements: [{ ...signature("agreement", AGREEMENT_EDITION, await sha256Hex(AGREEMENT_TEXT), { typedName: raj.name, consent: true }, { id: raj.id, name: raj.name, email: raj.email }, day(-21)), party: { legalName: `${acme.name} LLC`, address: "12 Harbor Road, Portland, ME 04101" }, authority: SIGN_AUTHORITY }], choices: [{ caseStudies: "later", naming: "ask", by: raj.id, name: raj.name, email: raj.email, at: day(-21), edition: AGREEMENT_EDITION }], version: acme.version + 1 };
  await repo.saveTenant(signedAcme, acme.version);
  Object.assign(acme, signedAcme);

  let rank = "";
  // Project and item helpers with ranks appended in creation order
  const project = async (t: Tenant, key: string, name: string, stageId: string, health: Project["health"], summary: string, people: Project["people"], daysInStage: number, assessedDaysAgo = daysInStage, outcome = "", extra: Partial<Project> = {}) => {
    rank = rankBetween(rank, "");
    // Made about four days before each stage it has passed, so the activity record reads in order
    const made = day(-Math.min(30, daysInStage + 4 * Math.max(0, DEFAULT_STAGES.findIndex((g) => g.id === stageId))));
    const p: Project = { tenantId: t.id, id: newId("p"), key, name, summary, outcome, template: "blank", stageId, stageEnteredAt: day(-daysInStage), health, rank, people, flags: [], archived: false, version: 1, createdAt: made, updatedAt: day(-daysInStage), updatedBy: pradeep.id, targetDate: day(30).slice(0, 10), ...assessed(health, pradeep.id, day(-assessedDaysAgo)), ...extra };
    await repo.saveProject(p, { create: true });
    await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: pradeep.id, action: "project.created", target: p.id, summary: `Created ${key} ${name}` }, made)]);
    return p;
  };
  let irank = "";
  // A layer item ranked after the last one, so items appear in creation order
  const item = async (p: Project, kind: Item["kind"], title: string, extra: Partial<Item> = {}) => {
    irank = rankBetween(irank, "");
    const i = Item.parse({ tenantId: p.tenantId, projectId: p.id, id: newId("i"), kind, title, body: "", status: "open", rank: irank, fields: {}, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id, ...extra });
    // Seeded work that starts done was completed when it was made
    if (i.status === "done") i.completedAt = t0;
    await repo.saveItem(i, { create: true });
    return i;
  };

  // A shared page in the editor's own format (web PageEditor: StarterKit, task lists, item chips, field "page")
  const ItemRef = Node.create({ name: "itemRef", group: "inline", inline: true, atom: true, addAttributes: () => ({ id: { default: "" }, title: { default: "" } }) });
  const schema = getSchema([StarterKit, TaskList, TaskItem, ItemRef]);
  const base64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
  const page = async (p: Project, blocks: unknown[], by: User, ago: number, text: string) => {
    const ydoc = prosemirrorJSONToYDoc(schema, { type: "doc", content: blocks }, "page");
    const x = Page.parse({ tenantId: p.tenantId, projectId: p.id, id: "main", title: p.name, state: base64(Y.encodeStateAsUpdate(ydoc)), text, seen: {}, version: 1, createdAt: day(ago - 5), updatedAt: day(ago), updatedBy: by.id });
    await repo.table.write([repo.pageOp(x, { create: true })]);
  };
  const h2 = (text: string) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
  const para = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
  const bullets = (xs: string[]) => ({ type: "bulletList", content: xs.map((x) => ({ type: "listItem", content: [para(x)] })) });
  const todo = (xs: [string, boolean][]) => ({ type: "taskList", content: xs.map(([x, checked]) => ({ type: "taskItem", attrs: { checked }, content: [para(x)] })) });
  const chips = (xs: Item[]) => ({ type: "bulletList", content: xs.map((i) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "itemRef", attrs: { id: i.id, title: i.title } }] }] })) });

  // A project already approved: one option and the decision that signed it, so it reads as past Ready for Execute
  const approve = async (p: Project, title: string, body: string, by: User, ago: number) => {
    const o = await item(p, "option", title, { status: "approved", body, fields: { pricing: "fixed", cost: "Agreed", timeline: "4 weeks" }, createdAt: day(-ago - 2), updatedAt: day(-ago) });
    await item(p, "decision", `Approved: ${o.title}`, { status: "approved", fields: { optionId: o.id, optionVersion: o.version, approvedBy: by.id, approvedAt: day(-ago), conditions: "", terms: { title: o.title, body: o.body }, approverName: by.name, approverEmail: by.email }, createdAt: day(-ago), updatedAt: day(-ago) });
  };

  // Harborline: a project at Decide with three options to approve, and measures with baselines
  const intake = await project(acme, "FLOW-1", "Stock reconciliation and exception monitoring", "decide", "on_track", "Each store's POS, the web store, and the warehouse keep their own count, and they drift. Tomas reconciles them by hand every Monday.", [{ userId: pradeep.id, role: "lead_engineer" }, { userId: raj.id, role: "decision_maker" }, { userId: dana.id, role: "tech_contact" }], 4, 4, "Every morning by 7 am, one short list shows which counts disagree and why, without replacing a system.");
  await item(intake, "discovery", "One real example of how it works today", { status: "done", body: "Last Saturday the web store sold four Ridgeline shells in large that the Kingston POS had already sold. Tomas found out Monday, from the customers." });
  await item(intake, "discovery", "Who does this work, and which tools does it touch?", { status: "done", body: "Tomas reconciles the counts by hand. They live in each store's POS, the web store, and the warehouse partner's portal." });
  await item(intake, "requirement", "A list of differences every morning by 7 am. Nothing is retyped", { fields: { priority: "must" } });
  await item(intake, "requirement", "Store leads need no new tool for daily work", { fields: { priority: "should" } });
  // Illustrative figures. A is an hourly estimate and B a fixed price, so the demo shows both kinds,
  // each with the hours behind it
  await item(intake, "option", "A. Tidy the Monday count: a checklist and a shared sheet", { status: "proposed", body: "Fastest, cheapest. Keeps the hand count as the system.", fields: alignPrice({ pricing: "estimate" as const, rateCents: RATE_CENTS, hoursLow: 5, hoursHigh: 7, basis: [{ work: "A shared sheet with one row per item and one column per system", hours: 2 }, { work: "A checklist for the usual causes: returns, transfers, late receiving", hours: 1.5 }, { work: "A one-page Monday routine for the store leads", hours: 1 }, { work: "Walkthrough with Tomas, and a week of adjustments", hours: 1.5 }], why: "Pick this for relief this week. The count is still done by hand, so it doesn't meet the first requirement.", costScore: 5, qualityScore: 2, effortScore: 5, timeline: "1 week", recommended: false }) });
  await item(intake, "option", "B. Morning exception report on AWS", { status: "proposed", body: "Compares the counts every night and emails a short list by 7 am, each with a likely reason. Runs in your AWS account.", fields: { cost: "$4,500 fixed", hours: "about 36 hours", pricing: "fixed", basis: [{ work: "Item matching across the POS, web store, and warehouse file", hours: 9 }, { work: "Nightly comparison and the exceptions sheet", hours: 7 }, { work: "Your AWS account set up: sign-in, encryption, and backups", hours: 6 }, { work: "Reasons for differences and the 7 am email", hours: 7 }, { work: "A dry run on a week of real exports, beside Tomas's Monday count", hours: 4 }, { work: "Runbook and a walkthrough for the store leads", hours: 3 }], why: "It's the only option that meets both requirements, and the scope is clear enough for a fixed price: the price changes only if you approve a change to the work.", outsideCosts: "About $15/mo to AWS, billed to you", result: "Counts are compared every morning, and unexplained differences fall from about 38 a week to 5 or fewer.", costScore: 3, qualityScore: 5, effortScore: 3, timeline: "4 weeks", recommended: true, purchases: [{ name: "Handheld scanner for the stock room", why: "Items with no UPC on file get one scanned in", example: "Zebra TC22 or similar", estimate: "$400-$500", buyer: "client" }] } });
  await item(intake, "option", "C. The web store's own stock-sync add-on", { status: "proposed", body: "Vendor module. Less control, monthly fee.", fields: { cost: "$750 fixed", hours: "about 6 hours", why: "Pick this if you'd rather have the vendor run it. You pay them each month, and the module decides what you can change.", outsideCosts: "$240/mo to the vendor", costScore: 3, qualityScore: 3, effortScore: 4, timeline: "2 weeks", recommended: false } });
  await item(intake, "metric", "Items whose counts disagree, each week", { fields: { category: "performance", unit: "items", direction: "down", baseline: 38, baselineDate: day(-25).slice(0, 10), target: 5, readings: [] } });
  await item(intake, "metric", "Oversold web orders each month", { fields: { category: "performance", unit: "orders", direction: "down", baseline: 11, baselineDate: day(-25).slice(0, 10), target: 1, readings: [] } });
  await item(intake, "file_request", "A week of stock exports from each system, item names only", { assigneeId: dana.id, dueDate: day(-2).slice(0, 10) });
  await item(intake, "handoff", "Accounts are in the client's name", { dueDate: day(20).slice(0, 10) });
  await item(intake, "constraint", "No changes to checkout in the holiday weeks", { body: "Anything that touches the web store's checkout waits until the holiday weeks are over." });
  // The proposal as neon1 issued it, so its options can be approved (Proposal 0039 r1)
  await issueProposal(repo, acme, intake, { id: pradeep.id, name: pradeep.name }, "", new Date(intake.stageEnteredAt));

  // Harborline: work in progress, at risk
  const backup = await project(acme, "SEC-1", "Backups that restore", "build", "at_risk", "Nightly backups exist but have never been restored.", [{ userId: pradeep.id, role: "lead_engineer" }, { userId: dana.id, role: "tech_contact" }], 9, 0, "Last night's backup restores to a test machine every week, without anyone starting it, and Tomas hears when one fails.");
  const planAt = day(0);
  const planDate = (offset: number) => day(offset).slice(0, 10);
  const deliverable = async (name: string, due: number) => {
    const d = Deliverable.parse({ tenantId: backup.tenantId, projectId: backup.id, id: newId("d"), name, summary: "", dueDate: planDate(due), version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id });
    await repo.table.write([repo.deliverableOp(d, { create: true })]);
    return d;
  };
  const fileDeliverable = await deliverable("Restorable backup files", 8);
  const exportDeliverable = await deliverable("Database export restore", 19);
  const part = async (name: string, from: number, to: number) => {
    const s = Part.parse({ tenantId: backup.tenantId, projectId: backup.id, id: newId("s"), name, summary: "", startDate: planDate(from), endDate: planDate(to), version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id });
    await repo.table.write([repo.partOp(s, { create: true })]);
    return s;
  };
  const pastPart = await part("Restore the files", -9, -3);
  const currentPart = await part("Get the database export", -2, 3);
  const nextPart = await part("Automate the weekly test", 4, 10);
  await item(backup, "discovery", "One real example of how it works today", { status: "done", body: "Last spring a drive failed. The nightly backup had been running for years, but nobody could say whether it would restore, so the stores rebuilt from paper and email for two days." });
  await item(backup, "discovery", "Who does this work, and which tools does it touch?", { status: "done", body: "Tomas checks the backup report each Monday. It touches the back-office server, the database export, and the vendor's backup service." });
  await item(backup, "task", "Inventory what's backed up today", { status: "done", deliverableId: fileDeliverable.id, partId: pastPart.id, assigneeId: pradeep.id, startDate: planDate(-9), dueDate: planDate(-5), labelIds: [] });
  await item(backup, "task", "Verify the restored files on a test machine", { status: "doing", assigneeId: pradeep.id, startDate: planDate(-1), dueDate: planDate(1), deliverableId: fileDeliverable.id, partId: currentPart.id });
  const vendorLogin = await item(backup, "task", "Get the database export login from the vendor", { status: "open", assigneeId: dana.id, startDate: planDate(-2), dueDate: planDate(2), fields: { page: "main" }, deliverableId: exportDeliverable.id, partId: currentPart.id, labelIds: [] });
  const databaseRestore = await item(backup, "task", "Restore the database export to a test machine", { status: "blocked", assigneeId: pradeep.id, startDate: planDate(1), dueDate: planDate(3), deliverableId: exportDeliverable.id, partId: currentPart.id, fields: { waitingOn: vendorLogin.title } });
  await item(backup, "task", "Schedule the weekly restore test", { status: "open", assigneeId: pradeep.id, startDate: planDate(4), dueDate: planDate(8), deliverableId: fileDeliverable.id, partId: nextPart.id });
  await item(backup, "milestone", "Weekly restore test running on its own", { dueDate: day(10).slice(0, 10), deliverableId: fileDeliverable.id, partId: nextPart.id });
  // A change that adds time and cost, waiting on Priya's initials before it can be marked done
  const change = await item(backup, "change", "Add the web store's database to the weekly test", { body: "Tomas asked to include the web store's database. It needs Priya's approval before the work starts.", fields: { time: "About 2 more days", cost: "About 3 more hours" }, deliverableId: exportDeliverable.id, partId: nextPart.id });
  // An open risk under Execute, so the demo shows the risk log beside the blocked restore test
  await item(backup, "risk", "The vendor may not issue the database login this week", { status: "open", assigneeId: pradeep.id, dueDate: day(4).slice(0, 10), fields: { likelihood: "medium", impact: "high", mitigation: "Call their support again in two days, and restore from the last manual export if the login hasn't come." } });
  const update = await item(backup, "update", "Restore test blocked on vendor login", { body: "The files restored. The database export needs a login only the vendor can issue. I called their support today and expect it this week.", fields: { health: "at_risk" }, createdAt: day(0), updatedAt: day(0) });
  await item(backup, "metric", "Days since last successful restore test", { fields: { category: "reliability", unit: "days", direction: "down", baseline: 900, target: 30, readings: [{ at: day(-2).slice(0, 10), value: 900, note: "" }] } });

  const labels = [
    Label.parse({ tenantId: backup.tenantId, projectId: backup.id, id: newId("l"), name: "Backup", color: "info", version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id }),
    Label.parse({ tenantId: backup.tenantId, projectId: backup.id, id: newId("l"), name: "Vendor", color: "amber", version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id }),
  ];
  for (const l of labels) await repo.table.write([repo.labelOp(l, { create: true })]);
  for (const [source, label] of [[vendorLogin, labels[1]!], [databaseRestore, labels[0]!]] as const) {
    await repo.saveItem({ ...source, labelIds: [label.id], version: source.version + 1, updatedAt: planAt, updatedBy: pradeep.id }, { version: source.version });
  }
  await item(backup, "task", "Confirm the export includes the latest transactions", { status: "open", assigneeId: dana.id, dueDate: planDate(2), parentId: databaseRestore.id, deliverableId: exportDeliverable.id, partId: currentPart.id });
  const relation = Relation.parse({ ...normalizeRelation("blocked_by", databaseRestore.id, vendorLogin.id), tenantId: backup.tenantId, projectId: backup.id, id: newId("r"), version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id });
  await repo.table.write([repo.relationOp(relation, { create: true })]);
  const waitingView = SavedView.parse({ tenantId: backup.tenantId, userId: pradeep.id, id: newId("v"), projectId: backup.id, name: "Waiting on the vendor", visibility: "shared", filter: { statuses: ["blocked"], deliverableId: exportDeliverable.id, archived: "hide" }, group: "deliverable", sort: [{ field: "dueDate", dir: "asc" }], version: 1, createdAt: planAt, updatedAt: planAt, updatedBy: pradeep.id });
  await repo.table.write([repo.viewOp(waitingView, { create: true })]);
  await repo.table.write([repo.commentOp({ tenantId: backup.tenantId, projectId: backup.id, itemId: update.id, id: newId("c"), at: planAt, authorId: raj.id, authorName: raj.name, body: "The vendor has the request. Tomas confirmed the files are back; I will ask again tomorrow about the database export login." })]);

  await page(backup, [h2("Call with Priya and Tomas"), para("Priya approved the weekly restore test. Tomas confirmed the backup files restored; the database export still needs a login from the vendor."), todo([[vendorLogin.title, false]]), chips([vendorLogin])], pradeep, 0,
    `Call with Priya and Tomas\nPriya approved the weekly restore test. Tomas confirmed the backup files restored; the database export still needs a login from the vendor.\n[ ] ${vendorLogin.title}\n${vendorLogin.title}`);

  // What Priya approved for it: an hourly estimate, so its hours and invoices can be followed in Execute
  const restore = await item(backup, "option", "Restore tests that run on their own", { status: "approved", body: "A restore of last night's backup to a test machine every week, with a note to Tomas when one fails.", fields: alignPrice({ pricing: "estimate" as const, rateCents: RATE_CENTS, hoursLow: 12, hoursHigh: 16, basis: [{ work: "Inventory of what's backed up, and what isn't", hours: 2.5 }, { work: "Test machine and a first restore by hand", hours: 5 }, { work: "The weekly restore test, running on its own", hours: 4 }, { work: "Failure notes to Tomas, and a runbook", hours: 2.5 }], why: "A backup is only proven by restoring it. The hours depend on the vendor's export, so this is an estimate with a ceiling.", timeline: "3 weeks", result: "Last night's backup restores to a test machine every week, without anyone starting it.", costScore: 4, qualityScore: 4, effortScore: 4, recommended: true }), createdAt: day(-11), updatedAt: day(-9) });
  const agreed = await item(backup, "decision", `Approved: ${restore.title}`, { status: "approved", fields: { optionId: restore.id, optionVersion: restore.version, approvedBy: raj.id, approvedAt: day(-9), conditions: "", terms: { title: restore.title, body: restore.body, ...restore.fields }, approverName: raj.name, approverEmail: raj.email }, createdAt: day(-9), updatedAt: day(-9) });

  // Its billing so far: the deposit, paid by bank transfer, and a progress invoice that's open
  const invoice = async (seq: number, type: "deposit" | "progress", lines: InvoiceFields["lines"], issued: number) => {
    const f = InvoiceFields.parse({ type, lines, number: invoiceNumber(backup.key, seq), issuedAt: day(issued), issuedBy: pradeep.id, dueDate: day(issued + 15).slice(0, 10), billTo: { org: acme.name, name: raj.name, email: raj.email } });
    f.hash = await sha256Hex(canonical({ ...f, hash: undefined, total: invoiceTotal(f) }));
    return item(backup, "invoice", `Invoice ${f.number}`, { status: "issued", fields: f, createdAt: day(issued), updatedAt: day(issued) });
  };
  const deposit = await invoice(1, "deposit", depositLines(agreed), -8);
  await item(backup, "payment", `Payment on ${String(deposit.fields.number)}`, { status: "done", fields: { invoiceId: deposit.id, amountCents: invoiceTotal(InvoiceFields.parse(deposit.fields)), method: "ach", ref: "Stripe bank transfer", receivedAt: day(-3).slice(0, 10), recordedBy: pradeep.id }, createdAt: day(-3), updatedAt: day(-3) });
  // The hours behind the progress invoice, each marked with it, and one logged since
  const worked = [{ ago: 7, hours: 2.5, what: "Inventory of what's backed up, and what isn't" }, { ago: 5, hours: 3, what: "Test machine set up, and the backup tool installed" }, { ago: 2, hours: 2, what: "First restore by hand: files came back, the database needs the vendor's login" }];
  const sofar = worked.map((w, n) => ({ id: `h${n}`, kind: "time", status: "done", fields: { hours: w.hours } }));
  const progress = await invoice(2, "progress", finalLines(agreed, [deposit, ...sofar]), -1);
  for (const w of worked) await item(backup, "time", w.what, { status: "done", fields: { date: day(-w.ago).slice(0, 10), hours: w.hours, invoiceId: progress.id }, createdAt: day(-w.ago), updatedAt: day(-1) });
  await item(backup, "time", "Call with the vendor's support about the database login", { status: "done", fields: { date: day(0).slice(0, 10), hours: 1 }, createdAt: day(0), updatedAt: day(0) });

  // Harborline's first project, handed over and now in care: the closeout record, and a care plan's hours this month
  const pos = await project(acme, "POS-1", "Card terminals on their own network", "care", "on_track", "The card terminals shared the stores' Wi-Fi with staff phones and the guest network, and a busy Saturday dropped payments.", [{ userId: pradeep.id, role: "lead_engineer" }, { userId: raj.id, role: "decision_maker" }, { userId: dana.id, role: "tech_contact" }], 40, 40, "Card terminals in both stores run on their own network, and Tomas hears when one loses its connection.", { createdAt: day(-90), targetDate: day(-50).slice(0, 10), handover: { at: day(-48), by: pradeep.id, name: pradeep.name, note: "Both stores cut over. The old shared network stays for staff phones and guests." } });
  await item(pos, "discovery", "One real example of how it works today", { status: "done", body: "On the Saturday before Labor Day the Kingston store's terminals dropped six payments in an hour while the guest Wi-Fi was full." });
  await approve(pos, "Terminals on their own network", "A separate network for the card terminals in both stores, with an alert to Tomas when a terminal goes offline.", raj, 70);
  for (const [title, ago] of [["Network diagram and passwords in Harborline's vault", 46], ["Runbook: what to do when a terminal goes offline", 45]] as const) {
    await item(pos, "handoff", title, { status: "done", fields: { accepted: { by: raj.id, name: raj.name, at: day(-ago), note: "" } }, createdAt: day(-50), updatedAt: day(-ago) });
  }
  await item(pos, "metric", "Card payments dropped by a lost connection each month", { fields: { category: "reliability", unit: "payments", direction: "down", baseline: 14, baselineDate: day(-80).slice(0, 10), target: 0, readings: [{ at: day(-20).slice(0, 10), value: 0, note: "first full month on the new network" }] } });
  await item(pos, "retro", "What went well, what to change", { status: "done", body: "Went well: cutting over one store first. Change next time: order the second access point before the first store's cutover." });
  await item(pos, "care", "Monthly care: terminal updates and a connection check", { body: "First week of each month.", fields: { hours: 3 } });
  // This month's care hours, so the plan shows hours used against the three it includes
  await item(pos, "time", "Terminal updates in both stores", { status: "done", fields: { date: day(0).slice(0, 10), hours: 1.5 }, createdAt: day(0), updatedAt: day(0) });
  await item(pos, "time", "Connection check and alert test", { status: "done", fields: { date: day(0).slice(0, 10), hours: 0.5 }, createdAt: day(0), updatedAt: day(0) });

  // Harborline's Workbench: one shared page of notes, two lines of which were made into to-dos
  const holiday = await project(acme, "OPS-1", "Holiday season plan", "build", "on_track", "", [{ userId: pradeep.id, role: "lead_engineer" }, { userId: dana.id, role: "tech_contact" }], 3, 3, "", { workflow: "bench", lens: "page" });
  const sign = await item(holiday, "task", "Print the holiday returns sign for both stores", { status: "doing", assigneeId: dana.id, dueDate: day(5).slice(0, 10), fields: { page: "main" }, createdAt: day(-1), updatedAt: day(-1) });
  const pickups = await item(holiday, "task", "Ask the warehouse for Saturday pickups", { status: "done", assigneeId: raj.id, fields: { page: "main" }, createdAt: day(-1), updatedAt: day(-1) });
  await page(holiday, [h2("Holiday weeks"), bullets(["No checkout changes until the holiday weeks are over", "Returns window runs to January 31"]), h2("Before the first weekend"), todo([["Extra handheld scanner charged", true], ["Gift card stock counted", false]]),
    h2("Call with Tomas"), bullets(["Saturdays need a second warehouse pickup", "Customers keep asking about the returns window"]), chips([sign, pickups])], dana, -1,
    `Holiday weeks\nNo checkout changes until the holiday weeks are over\nReturns window runs to January 31\nBefore the first weekend\n[x] Extra handheld scanner charged\n[ ] Gift card stock counted\nCall with Tomas\nSaturdays need a second warehouse pickup\nCustomers keep asking about the returns window\n${sign.title}\n${pickups.title}`);

  const ask = await project(acme, "AI-1", "Answers from our own policies", "listen", "not_started", "Staff interrupt Priya for policy questions: time off, returns and exchanges, and what to tell customers about backorders.", [{ userId: pradeep.id, role: "lead_engineer" }], 2, 2, "Staff find an answer in our own policies without interrupting Priya, and can see which policy it came from.");
  // Outlined, not complete: what it is, how it works today, and what done looks like are written; who it touches, a measure, and the limits are still open
  await item(ask, "discovery", "One real example of how it works today", { status: "done", body: "A new cashier asked whether she could swap a shift. Priya was with a vendor, so she waited an hour and then asked Tomas, who wasn't sure either." });
  // Harbor: a migration in Verify with real readings, plus a new intake
  const mig = await project(harbor, "MIG-1", "Two offices off local servers", "verify", "on_track", "The application, database, and files lived on two local servers.", [{ userId: pradeep.id, role: "lead_engineer" }, { userId: lee.id, role: "tech_contact" }], 6, 6, "Both offices run from AWS, the local servers are retired, and the monthly infrastructure cost is under $600.");
  await item(mig, "discovery", "One real example of how it works today", { status: "done", body: "In March the Long Beach server's disk filled overnight. The service desk couldn't open the shared drive until Lee drove in at 7 am and cleared it by hand." });
  await item(mig, "discovery", "Who does this work, and which tools does it touch?", { status: "done", body: "Lee runs both offices' servers. They hold the dealer management database, the shared drives, and the nightly tape backup." });
  await approve(mig, "Move both offices to AWS", "The application, database, and shared files move to AWS, with the local servers retired after a month of overlap.", pradeep, 12);
  await item(mig, "metric", "Monthly infrastructure cost", { fields: { category: "cost", unit: "$", direction: "down", baseline: 1450, target: 600, readings: [{ at: day(-20).slice(0, 10), value: 1450, note: "" }, { at: day(-5).slice(0, 10), value: 690, note: "first full month on AWS" }] } });
  await item(mig, "check", "Backups restored once as a test", { status: "done" });
  await project(harbor, "NET-1", "Guest Wi-Fi separated from the shop network", "intake", "not_started", "", [], 1);
  const portal = await project(neon1, "PRJ-1", "Build 1NEON", "build", "on_track", "The neon1 client portal, built in the open with ourselves as the first client.", [{ userId: pradeep.id, role: "lead_engineer" }], 1, 1, "Clients write what they need, approve a priced option, and follow the work in one place.");
  await item(portal, "discovery", "One real example of how it works today", { status: "done", body: "A client's request arrives as an email thread, the estimate as a PDF, and the approval as a reply, so nobody can say later what was agreed." });
  await item(portal, "discovery", "Who does this work, and which tools does it touch?", { status: "done", body: "Pradeep does it today, across email, a spreadsheet, and the invoicing tool. Clients are small teams with no portal of their own." });
  await item(portal, "metric", "Requests with an unclear scope at estimate time", { fields: { category: "performance", unit: "%", direction: "down", baseline: 40, target: 10, readings: [] } });
  await approve(portal, "Build the portal in the open", "One portal for needs, execution, measures, and handover, built with neon1 as its first client.", pradeep, 20);

  // Harborline's own calendar: Tomas's days off, an office closure, and the care plan's monthly check-in
  const cal = async (t: Tenant, e: Partial<CalEvent> & Pick<CalEvent, "title" | "kind" | "date">) => {
    const ev = CalEvent.parse({ tenantId: t.id, id: newId("e"), repeat: "none", notes: "", version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id, ...e });
    await repo.table.write([repo.calEventOp(ev, { create: true })]);
  };
  await cal(acme, { title: "Tomas on vacation", kind: "leave", personId: dana.id, date: day(5).slice(0, 10), endDate: day(8).slice(0, 10) });
  await cal(acme, { title: "Stores closed for inventory day", kind: "office", date: day(15).slice(0, 10) });
  await cal(acme, { title: "Monthly check-in call", kind: "care", date: day(9).slice(0, 10), time: "16:00", repeat: "monthly", projectId: pos.id });

  // A prospect that signed itself up from the site (prospect.ts): Noor at a building-supply yard, one project of needs,
  // with neon1 in it as every prospect organization has. It has a prospect number, not a client ID
  const noor = user("noor@calderbuildingsupply.example", "Noor Haddad", "");
  await repo.createUser(noor);
  const calder: Tenant = { id: newId("t"), slug: "calder-building-supply-3f9a1c", clientId: formatProspectId(1), name: "Calder Building Supply", place: "Hudson, NY", status: "active", stages: DEFAULT_STAGES, prospect: { since: day(-3), terms: PORTAL_TERMS_EDITION }, version: 1, createdAt: day(-3), updatedAt: day(-3), updatedBy: noor.id };
  await repo.createTenant(calder);
  await member(calder, noor, "admin");
  await member(calder, pradeep, "admin");
  const form = await project(calder, "NEED-1", "Answer the insurer's security questions", "intake", "not_started", "Our insurer sent a cyber-coverage form, and our files sit on one office PC and a USB drive.", [], 1, 1, "We can answer each question on the form truthfully, and we know which gaps to close first.");
  // A free account's first outline: three parts written, so Next step says what would help and the rest stays open
  await item(form, "discovery", "One real example of how it works today", { status: "done", body: "The form asks if our backups are tested. Noor didn't know, so she checked: there's a USB drive in a drawer, last copied in the spring." });
  await item(form, "request", "Honest answers to the insurer's form, with the gaps listed");

  return { pradeep, dana, raj, lee, neon1, acme, harbor, calder, noor };
}
