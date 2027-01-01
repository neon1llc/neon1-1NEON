// apps/web/src/lib/export-build.ts - The organization export's work, with the network passed in: read
// every record (Trash, comments, the chat, and the activity history too, where the API allows), then
// hand the zip its entries one at a time, so no more than one uploaded file is in memory at once. manifest.json and README.txt come last, once every
// file has been tried. No api.ts import, so tests drive it with a fake API.


import { InvoiceFields, bankTookCents, duesOn, handReversal, invoiceTotal, KIND_LAYER, OptionFields, refundedCents, refundsOf, reversedCents, PaymentFields, revisions, type AuditEvent, type BillingDetails, type ChatMessage, type DocumentRecord, type Item, type Project, type Tenant, stagesFor } from "@1neon/domain";
import { csv } from "./csv.ts";
import { expectedBytes, manifest, permanent, plan, readme, reason, sha256, size, type FileEntry, type Held, type Manifest, type Planned, type Reads, type RecordEntry } from "./export-plan.ts";
import type { MemberRow } from "./types.ts";


// --- The network, as the export uses it -------------------------------------------------------

/** Reads the export needs. `get` is an API read; `file` turns a download address into the file's bytes.
 * Both throw on failure, an API refusal carrying `status` (and `body.error`) */
export interface Source {
  get<T>(path: string): Promise<T>;
  file(downloadPath: string): Promise<ArrayBuffer>;
}

// Reports each step of the export in words
export type Progress = (said: string) => void;

/** One entry for the zip writer (client-zip's input shape) */
type ZipEntry = { name: string; input: Uint8Array; lastModified: Date };

/** A comment on an item, as the export's history read gives it */
type Comment = { projectId: string; itemId: string; id: string; at: string; authorId: string; authorName: string; body: string };

/** A page's plain copy, with the project it belongs to (none: the organization's) */
type PageCopy = { projectId?: string; id: string; title: string; text: string; updatedAt: string };

/** Everything read, with paths planned, before any file is downloaded */
type Gathered = { at: string; held: Held[]; files: Planned[]; members: MemberRow[]; comments: Comment[]; chat: ChatMessage[]; activity: AuditEvent[]; reads: Reads; expected: number; pages?: PageCopy[]; billing?: BillingDetails };


// --- Reading the records ----------------------------------------------------------------------

/** A read, asked once more when nothing came back or the server faulted (a refusal stands) */
async function getWithRetry<T>(src: Source, path: string): Promise<T> {
  try {
    return await src.get<T>(path);
  } catch (e) {
    const status = (e as { status?: number })?.status;
    if (status && status < 500 && status !== 429) throw e;
    return await src.get<T>(path);
  }
}

/** One part of an export read, page by page. An API that doesn't page answers with everything and names no part:
 * that answer is given back as `whole` */
async function paged<T>(src: Source, path: string, part: string, key: "rows" | "projects"): Promise<{ rows: T[] } | { whole: unknown }> {
  const rows: T[] = [];
  let cursor: string | undefined;
  do {
    const r: { part?: string; next?: string; rows?: T[]; projects?: T[] } = await getWithRetry(src, `${path}?part=${part}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
    if (r.part === undefined) return { whole: r };
    const page = r[key];
    if (!page) throw new Error("A page of the export came without its records");
    for (const row of page) rows.push(row);
    cursor = r.next;
  } while (cursor);
  return { rows };
}

/** Every trashed project. A big one arrives in pieces, whose lists are joined in order */
async function readTrash(org: Tenant, src: Source): Promise<{ projects: Trashed[] }> {
  const got = await paged<Trashed & { projectId: string }>(src, `/t/${org.id}/export/trash`, "pieces", "projects");
  if (!("rows" in got)) return got.whole as { projects: Trashed[] };
  const joined = new Map<string, Record<string, unknown>>();
  for (const { projectId, ...piece } of got.rows) {
    const into = joined.get(projectId);
    if (!into) joined.set(projectId, piece);
    else for (const [name, list] of Object.entries(piece)) if (Array.isArray(list)) into[name] = [...((into[name] as unknown[]) ?? []), ...list];
  }
  return { projects: [...joined.values()] as unknown as Trashed[] };
}

type History = { comments: Comment[]; audit: AuditEvent[]; access?: AuditEvent[]; chat?: ChatMessage[] };

/** The history, a part at a time; comments come project by project, so they're put in time order here */
async function readHistory(org: Tenant, src: Source): Promise<History> {
  const out: Record<string, unknown[]> = {};
  for (const part of ["comments", "audit", "access", "chat"]) {
    const got = await paged(src, `/t/${org.id}/export/history`, part, "rows");
    if (!("rows" in got)) return got.whole as History;
    out[part] = got.rows;
  }
  const h = out as unknown as History;
  h.comments.sort((a, b) => a.at.localeCompare(b.at));
  return h;
}

// One project with its items and files
type Detail = { project: Project; items: Item[]; docs: DocumentRecord[] };
// A trashed one brings its pages along, since the page routes treat it as gone
type Trashed = Detail & { pages?: PageCopy[] };

/** Read every project (live and, where the API allows, in Trash), every member, and the file index */
export async function gather(org: Tenant, src: Source, say: Progress): Promise<Gathered> {
  const at = new Date().toISOString();
  say("Reading projects and people…");
  // Trash first: it's the one read that can ask the admin to confirm it's them, so it fails before
  // anything else is spent. 404 means an older API without the route: say so, don't guess
  const absent = (e: { status?: number }) => {
    if (e?.status === 404) return undefined;
    throw e;
  };
  const trash = await readTrash(org, src).catch(absent);
  const history = await readHistory(org, src).catch(absent);
  const [projects, members, index] = await Promise.all([
    src.get<Project[]>(`/t/${org.id}/projects`),
    src.get<MemberRow[]>(`/t/${org.id}/members`),
    src.get<{ docs: DocumentRecord[] }>(`/t/${org.id}/docs`),
  ]);
  // The PO number, payables address, and tax ID, which only the organization's admins and neon1 read
  const billing = await src.get<BillingDetails>(`/t/${org.id}/billing/details`).catch(absent);
  // The API lists live projects only; anything trashed comes from the Trash read above
  const live = projects.filter((p) => !p.deletedAt);
  const details: Detail[] = [];
  for (const [i, p] of live.entries()) {
    say(`Reading ${p.key} (${i + 1} of ${live.length})…`);
    details.push(await src.get<Detail>(`/t/${org.id}/projects/${p.id}`));
  }
  // Pages, as their plain copies: the organization's and each live project's. An API without pages answers 404
  say("Reading pages…");
  const pages: PageCopy[] = [];
  for (const pid of [undefined, ...live.map((p) => p.id)]) {
    const base = pid ? `/t/${org.id}/projects/${pid}/pages` : `/t/${org.id}/pages`;
    const list = (await src.get<{ id: string }[]>(base).catch(absent)) ?? [];
    for (const x of list) {
      // A page deleted since the list was read is left out rather than failing the whole download
      const page = await src.get<PageCopy>(`${base}/${x.id}`).catch(absent);
      if (page) pages.push({ projectId: pid, ...page });
    }
  }
  for (const d of trash?.projects ?? []) for (const pg of d.pages ?? []) pages.push({ ...pg, projectId: d.project.id });
  // Project files come from each project's own read, which includes uploads that never finished; the
  // index adds the organization's own files
  const { held, files } = plan([
    ...details.map((d) => ({ project: d.project, items: d.items, docs: d.docs, trashed: false })),
    ...(trash?.projects ?? []).map((d) => ({ project: d.project, items: d.items, docs: d.docs, trashed: true })),
  ], index.docs.filter((x) => !x.projectId));
  return {
    at, held, files, members,
    comments: history?.comments ?? [],
    chat: history?.chat ?? [],
    // Older APIs have only audit history; current APIs also return retained access records
    activity: [...(history?.audit ?? []), ...(history?.access ?? [])].sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id)),
    reads: { trash: trash ? "included" : "unavailable", history: history ? "included" : "unavailable", chat: history?.chat ? "included" : "unavailable" },
    expected: expectedBytes(files),
    pages,
    billing,
  };
}


// --- The records as files ---------------------------------------------------------------------

// Cents as a plain dollar amount for the CSV tables; blank when unknown
const dollars = (cents: number | undefined) => (cents === undefined ? "" : (cents / 100).toFixed(2));

/** organization.json, the CSV tables, and each project's project.json, as [path, text] */
export function records(org: Tenant, g: Pick<Gathered, "at" | "held" | "members" | "comments" | "chat" | "activity" | "reads" | "pages" | "billing">): [string, string][] {
  const { at, held, members, comments, activity } = g;
  const out: [string, string][] = [];
  out.push(["organization.json", JSON.stringify({ exportedAt: at, organization: org, ...(g.billing ? { billingDetails: g.billing } : {}) }, null, 2)]);
  out.push(["members.csv", csv(members.map((m) => ({ name: m.name, email: m.email, title: m.title, access: m.access, status: m.status, invitedAt: m.invitedAt, joinedAt: m.joinedAt ?? "" })), ["name", "email", "title", "access", "status", "invitedAt", "joinedAt"])]);
  // One row per project, trashed ones too: "trashed" holds the date it went to Trash
  out.push(["projects.csv", csv(held.map(({ project: p, folder }) => ({ key: p.key, name: p.name, stage: stagesFor(org, p).find((s) => s.id === p.stageId)?.name ?? p.stageId, health: p.health, archived: p.archived ? "yes" : "", trashed: p.deletedAt ?? "", targetDate: p.targetDate ?? "", createdAt: p.createdAt, updatedAt: p.updatedAt, folder })), ["key", "name", "stage", "health", "archived", "trashed", "targetDate", "createdAt", "updatedAt", "folder"])]);

  // Decisions, invoices, payments, and every item, across projects
  const all = held.flatMap((h) => h.items.map((i) => ({ i, key: h.project.key, items: h.items })));
  const memberName = new Map(members.map((m) => [m.userId, m.name || m.email]));
  out.push(["decisions.csv", csv(all.filter(({ i }) => i.kind === "decision").map(({ i, key }) => {
    const f = i.fields as { code?: string; approverName?: string; approvedAt?: string; reason?: string; signature?: { typedName?: string }; supersedes?: string[]; adds?: string; terms?: Record<string, unknown> };
    return { project: key, option: i.title.replace(/^Approved: /, ""), code: f.code ?? "", approvedBy: f.approverName ?? "", approvedAt: f.approvedAt ?? i.createdAt, signedAs: f.signature?.typedName ?? "", reason: f.reason ?? "", replacesEarlier: f.supersedes?.length ? "yes" : "", addsToEarlier: f.adds ? "yes" : "", price: (f.terms as { cost?: string } | undefined)?.cost ?? "", depositPercent: OptionFields.partial().safeParse(f.terms ?? {}).data?.depositPercent ?? "" };
  }), ["project", "option", "code", "approvedBy", "approvedAt", "signedAs", "reason", "replacesEarlier", "addsToEarlier", "price", "depositPercent"])]);
  out.push(["invoices.csv", csv(all.filter(({ i }) => i.kind === "invoice" && i.status !== "draft").map(({ i, key, items }) => {
    const f = InvoiceFields.safeParse(i.fields).data;
    // What stays owed of a disputed amount, or of a reversed payment, has a day of its own
    const dues = f && i.status === "issued" ? duesOn(i, items) : [], later = dues.find((x) => x.answered), again = dues.filter((x) => x.reversed);
    return { project: key, number: f?.number ?? "", type: f?.type ?? "", status: i.status, issuedAt: f?.issuedAt ?? "", dueDate: f?.dueDate ?? "", disputedPartOwed: later ? dollars(later.cents) : "", disputedPartDue: later?.due ?? "", reversedPartOwed: dollars(again.reduce((n, x) => n + x.cents, 0) || undefined), reversedPartDue: again.map((x) => x.due).join("; "), total: f ? dollars(invoiceTotal(f)) : "", lines: f?.lines.map((l) => `${l.text}: ${dollars(Math.round(l.qty * l.unitCents))}`).join("; ") ?? "", note: f?.note ?? "", voided: f?.voided ? `${f.voided.at} by ${f.voided.name}: ${f.voided.reason}` : "" };
  }), ["project", "number", "type", "status", "issuedAt", "dueDate", "disputedPartOwed", "disputedPartDue", "reversedPartOwed", "reversedPartDue", "total", "lines", "note", "voided"])]);
  const invoiceNo = new Map(all.filter(({ i }) => i.kind === "invoice").map(({ i }) => [i.id, String((i.fields as { number?: string }).number ?? "")]));
  out.push(["payments.csv", csv(all.filter(({ i }) => i.kind === "payment").map(({ i, key }) => {
    const f = PaymentFields.safeParse(i.fields).data;
    const undone = handReversal(i);
    return { project: key, invoice: f ? invoiceNo.get(f.invoiceId) ?? "" : "", amount: dollars(f?.amountCents), takenBack: dollars(bankTookCents(i) + reversedCents(i, "held") || undefined), reversed: dollars(undone?.cents), reversedOn: undone?.at ?? "", reversalReason: undone?.hand?.note ?? "", refunded: dollars(refundedCents(i) || undefined), refundedOn: refundsOf(i).map((r) => r.at).join("; "), method: f?.method ?? "", reference: f?.ref ?? "", receivedAt: f?.receivedAt ?? "", status: i.status === "done" ? "received" : i.status };
  }), ["project", "invoice", "amount", "takenBack", "reversed", "reversedOn", "reversalReason", "refunded", "refundedOn", "method", "reference", "receivedAt", "status"])]);
  out.push(["risks.csv", csv(all.filter(({ i }) => i.kind === "risk").map(({ i, key }) => ({
    project: key,
    title: i.title,
    status: i.status,
    likelihood: String(i.fields.likelihood ?? ""),
    impact: String(i.fields.impact ?? ""),
    mitigation: String(i.fields.mitigation ?? ""),
    owner: i.assigneeId ? memberName.get(i.assigneeId) ?? i.assigneeId : "",
    ownerId: i.assigneeId ?? "",
    nextReview: i.dueDate ?? "",
    became: String(i.fields.became ?? ""),
    id: i.id,
  })), ["project", "title", "status", "likelihood", "impact", "mitigation", "owner", "ownerId", "nextReview", "became", "id"])]);
  out.push(["items.csv", csv(all.map(({ i, key }) => ({ project: key, kind: i.kind, title: i.title, status: i.status, layer: KIND_LAYER[i.kind] ?? "", description: i.body, dueDate: i.dueDate ?? "", createdAt: i.createdAt, updatedAt: i.updatedAt, id: i.id })), ["project", "kind", "title", "status", "layer", "description", "dueDate", "createdAt", "updatedAt", "id"])]);

  // Comments and the activity history, when the API could read them
  const itemOf = new Map(held.flatMap((h) => h.items.map((i) => [i.id, { key: h.project.key, title: i.title }] as const)));
  if (g.reads.history === "included") {
    out.push(["comments.csv", csv(comments.map((c) => ({ project: itemOf.get(c.itemId)?.key ?? "", item: itemOf.get(c.itemId)?.title ?? "", at: c.at, author: c.authorName, comment: c.body, itemId: c.itemId, id: c.id })), ["project", "item", "at", "author", "comment", "itemId", "id"])]);
    const nameOf = new Map(members.map((m) => [m.userId, m.name]));
    out.push(["activity.csv", csv(activity.map((e) => ({ at: e.at, who: nameOf.get(e.actorId) ?? e.actorId, action: e.action, tier: e.tier ?? "audit", summary: e.summary, details: e.details?.join("; ") ?? "", target: e.target, id: e.id })), ["at", "who", "action", "tier", "summary", "details", "target", "id"])]);
    out.push(["activity.json", JSON.stringify({ exportedAt: at, activity }, null, 2)]);
  }

  // The chat, as this admin sees it
  if (g.reads.chat === "included") out.push(["chat.csv", csv(g.chat.map((m) => ({ at: m.at, author: m.authorName, side: m.from === "neon1" ? "neon1" : org.name, message: m.body, private: m.privateWith ? "yes" : "", editedAt: m.editedAt ?? "", id: m.id })), ["at", "author", "side", "message", "private", "editedAt", "id"])]);

  // Pages as text files: the organization's under pages/, a project's in its folder
  const folderOf = new Map(held.map((h) => [h.project.id, h.folder]));
  const safe = (t: string) => t.replace(/[^\w .-]+/g, "").trim() || "Page";
  for (const pg of g.pages ?? []) {
    const dir = pg.projectId ? folderOf.get(pg.projectId) : "";
    if (pg.projectId && !dir) continue;
    out.push([`${dir ? `${dir}/` : ""}pages/${safe(pg.title)} (${pg.id}).txt`, pg.text]);
  }

  // Each project's complete record, every field, with its comments
  for (const h of held) {
    const proposals = revisions(h.items).map((r) => ({ number: r.p.number, rev: r.p.rev, issuedAt: r.p.issuedAt, id: r.id }));
    const mine = new Set(h.items.map((i) => i.id));
    out.push([`${h.folder}/project.json`, JSON.stringify({ exportedAt: at, trashedAt: h.project.deletedAt, project: h.project, proposals, items: h.items, comments: comments.filter((c) => mine.has(c.itemId)), files: h.docs }, null, 2)]);
  }
  return out;
}


// --- The zip's entries, in order --------------------------------------------------------------

/** Where a file's download link comes from: the normal route, or the admin's Trash route */
function downloadPath(org: Tenant, f: Planned): string {
  const d = f.doc;
  if (f.trashed) return `/t/${org.id}/export/trash/${d.projectId}/docs/${d.id}/download`;
  return `/t/${org.id}/docs/${d.id}/download${d.projectId ? `?p=${d.projectId}` : ""}`;
}

/** Keys of projects that were added, trashed, restored, or edited after they were read: the export is
 * each project as it was read, so the manifest names these and the export is partial. A failed re-read
 * says nothing either way */
export async function changedSince(org: Tenant, g: Gathered, src: Source): Promise<string[]> {
  try {
    const [now, trash] = await Promise.all([
      src.get<Project[]>(`/t/${org.id}/projects`),
      g.reads.trash === "included" ? readTrash(org, src) : undefined,
    ]);
    const was = new Map(g.held.map((h) => [h.project.id, h]));
    const liveNow = new Map(now.filter((p) => !p.deletedAt).map((p) => [p.id, p]));
    const trashedNow = new Set((trash?.projects ?? []).map((d) => d.project.id));
    const changed: string[] = [];
    for (const h of g.held) {
      const p = h.project;
      const here = h.trashed ? trashedNow.has(p.id) : liveNow.get(p.id)?.updatedAt === p.updatedAt;
      if (!here) changed.push(p.key);
    }
    for (const p of liveNow.values()) if (!was.has(p.id)) changed.push(p.key);
    for (const d of trash?.projects ?? []) if (!was.has(d.project.id)) changed.push(d.project.key);
    return changed;
  } catch {
    return [];
  }
}

/** A file's bytes, asking once more if the first try fails (not when the API says it never will) */
async function fetchWithRetry(src: Source, path: string): Promise<ArrayBuffer> {
  try {
    return await src.file(path);
  } catch (e) {
    if (permanent(e)) throw e;
    return await src.file(path);
  }
}

/**
 * The zip's entries: records first, then each file as it downloads (hashed, then let go), then
 * manifest.json and README.txt describing exactly what arrived. `finished` gets the manifest once the
 * last entry is taken; the zip writer pulls entries one at a time, so memory holds one file at most
 */
export async function* entries(org: Tenant, g: Gathered, src: Source, say: Progress, finished: (m: Manifest) => void): AsyncGenerator<ZipEntry> {
  const enc = new TextEncoder();
  const when = new Date(g.at);
  const recs: RecordEntry[] = [];
  for (const [path, text] of records(org, g)) {
    const input = enc.encode(text);
    recs.push({ path, bytes: input.byteLength, sha256: await sha256(input) });
    yield { name: path, input, lastModified: when };
  }

  // Files, as uploaded; one that can't be read is listed with the reason instead
  const out: FileEntry[] = [];
  let done = 0;
  for (const [n, f] of g.files.entries()) {
    say(`Adding files (${n + 1} of ${g.files.length}, ${size(done)} of about ${size(g.expected)})…`);
    const base = { path: f.path, name: f.doc.name, id: f.doc.id, ...(f.projectKey ? { project: f.projectKey } : {}), ...(f.trashed ? { trashed: true as const } : {}) };
    let bytes: ArrayBuffer;
    try {
      bytes = await fetchWithRetry(src, downloadPath(org, f));
    } catch (e) {
      out.push({ ...base, bytes: f.doc.size, status: "omitted", reason: reason(f.state, e) });
      continue;
    }
    const input = new Uint8Array(bytes);
    // The record's size is what the server checked at upload; other bytes mean a cut-short download or
    // a file replaced mid-export, so it's listed as missing rather than trusted
    if (input.byteLength !== f.doc.size) {
      out.push({ ...base, bytes: f.doc.size, status: "omitted", reason: `it arrived as ${size(input.byteLength)} but 1NEON records ${size(f.doc.size)} (cut short, or changed while the export ran)` });
      continue;
    }
    done += input.byteLength;
    out.push({ ...base, bytes: input.byteLength, sha256: await sha256(input), status: "included" });
    yield { name: f.path, input, lastModified: new Date(f.doc.updatedAt || f.doc.createdAt || g.at) };
  }

  // What arrived, then the plain-words guide that opens with complete or partial
  const changed = await changedSince(org, g, src);
  const m = manifest({ org, at: g.at, held: g.held, reads: g.reads, members: g.members.length, comments: g.comments.length, chat: g.chat.length, activity: g.activity.length, records: recs, files: out, changed });
  yield { name: "manifest.json", input: enc.encode(JSON.stringify(m, null, 2)), lastModified: when };
  yield { name: "README.txt", input: enc.encode(readme(m)), lastModified: when };
  finished(m);
}
