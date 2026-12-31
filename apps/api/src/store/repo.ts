// apps/api/src/store/repo.ts - Entity access over the single table. Every tenant-scoped key is
// built here, from a tenant ID the caller has already authorized; handlers never build keys by
// hand.


import { VaultError, isSealed, type Vault } from "../lib/vault.ts";
import type { BillingDetails, AuditEvent, CalEvent, ChatBlock, ChatMessage, ChatSeen, ChatThread, Deliverable, DocumentRecord, Item, Label, Member, Page, Part, Project, Relation, SavedView, Tenant, User } from "@1neon/domain";
import { chatShown, inChangesFeed, unshared } from "@1neon/domain";
import { clientViewer } from "../lib/viewer.ts";
import { hiddenIds, projectsWithTrash, seenAudit, seenComments, seenEvents, seenItems } from "./seen.ts";
import { newId, themeOf, withOwnName } from "@1neon/domain";
import { ConflictError, StoreBusyError, type Guard, type Row, type TableStore, type WriteOp } from "./types.ts";
import { timeNow } from "../lib/time.ts";


// Key layout. Tenant data lives under T#{tid}, project contents under T#{tid}#P#{pid},
// so one query reads a whole project and no key can point into another tenant
export const keys = {
  tenant: (tid: string) => ({ PK: `T#${tid}`, SK: "META" }),
  // Global lookups: slug, email, and Cognito subject point at a tenant or user ID
  // Its own row, not part of the organization's record, which every member reads
  billDetails: (tid: string) => ({ PK: `T#${tid}`, SK: "BILLDETAILS" }),
  slug: (slug: string) => ({ PK: `SLUG#${slug}`, SK: "META" }),
  clientCounter: { PK: "COUNTER", SK: "CLIENTID" },
  // Proposal numbers run across all of neon1 (0039, 0040, ...), one per project
  proposalCounter: { PK: "COUNTER", SK: "PROPOSAL" },
  user: (uid: string) => ({ PK: `USER#${uid}`, SK: "PROFILE" }),
  email: (email: string) => ({ PK: `EMAIL#${email.toLowerCase()}`, SK: "USER" }),
  subject: (sub: string) => ({ PK: `SUB#${sub}`, SK: "USER" }),
  // One sign-in session, by the token family's origin_jti: how strongly it was signed in
  session: (jti: string) => ({ PK: `SESSION#${jti}`, SK: "META" }),
  // When that session was last used, for ending one nobody uses (lib/idle.ts)
  sessionSeen: (jti: string) => ({ PK: `SESSION#${jti}`, SK: "SEEN" }),
  // A person's authenticator app secret, kept apart from the profile so it never leaves the API
  totp: (uid: string) => ({ PK: `USER#${uid}`, SK: "TOTP" }),
  // An authenticator being set up: its own row, so starting (or abandoning) setup never touches the active one
  totpPending: (uid: string) => ({ PK: `USER#${uid}`, SK: "TOTP#PENDING" }),
  // The earliest proof that still counts for this person; raised when a factor is removed or replaced
  assurance: (uid: string) => ({ PK: `USER#${uid}`, SK: "ASSURANCE" }),
  // One texted code waiting to be used, per purpose: confirming it's you, or proving a new number
  smsChallenge: (uid: string, purpose: "confirm" | "verify" | "approve") => ({ PK: `USER#${uid}`, SK: purpose === "confirm" ? "SMSCONFIRM" : purpose === "verify" ? "SMSVERIFY" : "EMAILAPPROVE" }),
  // One account owns each number while it has consented, preventing duplicate setup texts across accounts
  smsOwner: (phone: string) => ({ PK: `SMSPHONE#${phone}`, SK: "OWNER" }),
  // A deleted account's confirmed number, kept only as a keyed identifier until its hold ends
  phoneHold: (digest: string) => ({ PK: "PHONEHOLD", SK: digest }),
  // Duplicate SNS deliveries must not confirm a number or queue another acknowledgment
  smsInbound: (id: string) => ({ PK: "SMSINBOUND", SK: id }),
  // A reply-by-email token: which person, organization, and project an emailed reply posts as (lib/reply.ts)
  // A person's own list of their sign-in sessions and sign-in IDs, so deleting the account finds the global rows
  sessionRef: (uid: string, jti: string) => ({ PK: `USER#${uid}`, SK: `SESSIONREF#${jti}` }),
  // A browser the person signed in on (lib/devices.ts), and the sessions it holds
  device: (uid: string, id: string) => ({ PK: `USER#${uid}`, SK: `DEVICE#${id}` }),
  deviceSession: (uid: string, id: string, jti: string) => ({ PK: `USER#${uid}`, SK: `DSESSION#${id}#${jti}` }),
  // That this person has signed in before; no expiry, removed with the account
  signedIn: (uid: string) => ({ PK: `USER#${uid}`, SK: "SIGNEDIN" }),
  // Cognito's own IDs for this person, to sign them out by one even if an email there has changed
  cognito: (uid: string, sub: string) => ({ PK: `USER#${uid}`, SK: `COGNITO#${sub}` }),
  // When the last new-device email went, and how many were left out since
  alert: (uid: string) => ({ PK: `USER#${uid}`, SK: "ALERT" }),
  // Passkeys 1NEON saw being added, or found at this person's first sign-in under this rule
  passkey: (uid: string, id: string) => ({ PK: `USER#${uid}`, SK: `PASSKEY#${id}` }),
  passkeysListed: (uid: string) => ({ PK: `USER#${uid}`, SK: "PASSKEYS" }),
  // Kept a while after "This wasn't me", when only passkeys 1NEON knows may sign in
  reported: (uid: string) => ({ PK: `USER#${uid}`, SK: "REPORTED" }),
  // The hold after "This wasn't me" (lib/hold.ts)
  hold: (uid: string) => ({ PK: `USER#${uid}`, SK: "HOLD" }),
  // When the last "This wasn't me" was pressed: links emailed before it no longer work (lib/devices.ts)
  disowned: (uid: string) => ({ PK: `USER#${uid}`, SK: "DISOWNED" }),
  subjectRef: (uid: string, sub: string) => ({ PK: `USER#${uid}`, SK: `SUBJECTREF#${sub}` }),
  replyToken: (token: string) => ({ PK: `REPLY#${token}`, SK: "META" }),
  replyPointer: (tid: string, token: string) => ({ PK: `T#${tid}`, SK: `REPLY#${token}` }),
  // The person's recent code texts (time, number, purpose), kept apart from the codes themselves so
  // using or replacing a code never resets the hourly limit; expires an hour after the latest send
  smsSent: (uid: string) => ({ PK: `USER#${uid}`, SK: "SMSSENT" }),
  // Security events about one person's sign-in methods, newest last
  security: (uid: string, at: string, id: string) => ({ PK: `USER#${uid}`, SK: `SEC#${at}#${id}` }),
  // Inside one tenant
  member: (tid: string, uid: string) => ({ PK: `T#${tid}`, SK: `MEMBER#${uid}` }),
  // What one person has read in this organization's notifications; its own row, so neon1 can read in any
  bell: (tid: string, uid: string) => ({ PK: `T#${tid}`, SK: `BELL#${uid}` }),
  project: (tid: string, pid: string) => ({ PK: `T#${tid}`, SK: `PROJ#${pid}` }),
  projectCounter: (tid: string, prefix: string) => ({ PK: `T#${tid}`, SK: `COUNTER#${prefix}` }),
  // One revision for the whole membership list: every change that could alter who is an admin bumps
  // it in the same transaction, so two changes to different people can't both pass the admin check
  membershipRev: (tid: string) => ({ PK: `T#${tid}`, SK: "MEMBERSHIP#REV" }),
  // A create request's idempotency key, pointing at what it made (kept a day)
  idempotency: (tid: string, key: string) => ({ PK: `T#${tid}`, SK: `IDEM#${key}` }),
  // Inside one project
  item: (tid: string, pid: string, iid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `ITEM#${iid}` }),
  // An invoice or credit number once it is taken, so two issued at the same moment can't share one
  invoiceNumber: (tid: string, pid: string, number: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `INVNO#${number}` }),
  // Moves on with every acceptance of a handover step, so two at the same moment can't each miss the other's
  handoverRev: (tid: string, pid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: "HANDOVER#REV" }),
  // General files, with no project, share the "_" partition
  doc: (tid: string, pid: string | undefined, did: string) => ({ PK: `T#${tid}#P#${pid ?? "_"}`, SK: `DOC#${did}` }),
  // Pages sit beside the files of the same project (or the organization's, "_")
  page: (tid: string, pid: string | undefined, pgid: string) => ({ PK: `T#${tid}#P#${pid ?? "_"}`, SK: `PAGE#${pgid}` }),
  // A project's labels, relations between its items, deliverables, and parts, beside its items
  label: (tid: string, pid: string, lid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `LABEL#${lid}` }),
  relation: (tid: string, pid: string, rid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `REL#${rid}` }),
  deliverable: (tid: string, pid: string, did: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `DELIV#${did}` }),
  part: (tid: string, pid: string, sid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `PART#${sid}` }),
  // One person's saved views in an organization; neon1's own, so they never sit in a project's partition
  view: (tid: string, uid: string, vid: string) => ({ PK: `T#${tid}`, SK: `VIEW#${uid}#${vid}` }),
  edit: (tid: string, pid: string, recordId: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `EDIT#${recordId}` }),
  // Comments on one item, in time order
  comment: (tid: string, pid: string, iid: string, at: string, cid: string) => ({ PK: `T#${tid}#P#${pid}`, SK: `COMMENT#${iid}#${at}#${cid}` }),
  audit: (tid: string) => `T#${tid}#AUDIT`,
  access: (tid: string) => `T#${tid}#ACCESS`,
  // Failed sign-ins and refused requests, apart from the trail so nobody can crowd it (lib/refusals.ts)
  refusals: (tid: string) => `T#${tid}#REFUSED`,
  // The marker expires independently of the access event it suppresses
  accessSeen: (tid: string, uid: string, action: string, target: string) => ({
    PK: `T#${tid}`, SK: `ACCESSSEEN#${uid}#${action}#${target}`,
  }),
  // The organization's own calendar events, in its partition beside its projects
  calEvent: (tid: string, eid: string) => ({ PK: `T#${tid}`, SK: `CAL#${eid}` }),
  // One chat per organization: its summary row, its messages in time order (the ID sorts by time), and
  // when each member last opened it, all in one partition
  chat: (tid: string) => ({ PK: `CHAT#${tid}`, SK: "META" }),
  chatMessage: (tid: string, mid: string) => ({ PK: `CHAT#${tid}`, SK: `MSG#${mid}` }),
  chatSeen: (tid: string, uid: string) => ({ PK: `CHAT#${tid}`, SK: `SEEN#${uid}` }),
  // A person's chat paused (muted or banned), and when they last sent (for the cooldown)
  chatBlock: (tid: string, uid: string) => ({ PK: `CHAT#${tid}`, SK: `BLOCK#${uid}` }),
  chatLast: (tid: string, uid: string) => ({ PK: `CHAT#${tid}`, SK: `LAST#${uid}` }),
};

// Every thread's summary sits in this one index partition, newest first by its sort key, so the inbox is one query
const CHAT_INBOX = "CHATBOX";


// How long a passkey or authenticator check keeps a session trusted for admin actions
const STEP_UP_MS = 12 * 60 * 60 * 1000;
// An approval needs a proof this recent: a passkey, authenticator, texted code, or emailed code
export const FRESH_MS = 10 * 60 * 1000;


/** Strip storage-only attributes before returning a row as an entity */
function entity<T>(row: Row): T;
function entity<T>(row: Row | undefined): T | undefined;
function entity<T>(row: Row | undefined): T | undefined {
  if (!row) return undefined;
  const { PK: _pk, SK: _sk, GSI1PK: _a, GSI1SK: _b, GSI2PK: _c, GSI2SK: _d, ttl: _t, type: _type, n: _n, ...rest } = row;
  return rest as T;
}


/** A comment on an item: who wrote it, when, and the text */
export interface Comment {
  tenantId: string;
  projectId: string;
  itemId: string;
  id: string;
  at: string;
  authorId: string;
  authorName: string;
  body: string;
  // A project message that arrived as a reply to its email
  via?: "email";
  // Written while the item was still neon1's: never a client's to read, whatever the item becomes
  neon1?: boolean;
}


/** An authenticator app: its secret, whether setup finished, the last code used, and lockout state */
interface TotpRecord {
  // Sealed where there is a vault: read it with totpSecret
  secret: string;
  confirmed: boolean;
  lastCounter: number;
  // Wrong codes lately, by the session they were typed in (lib/assurance.ts)
  tries?: Record<string, { n: number; at: string }>;
  // When this authenticator was proved; "This wasn't me" removes recent ones
  addedAt?: string;
  version: number;
}


/** An authenticator setup in progress: bound to the session that started it, short-lived, and
 * limited in tries. It becomes the active record only through activateTotp */
interface PendingTotp {
  secret: string;
  // The origin_jti of the session that started setup ("dev" locally)
  jti: string;
  expiresAt: string;
  attempts: number;
  version: number;
}


// Setup must finish within ten minutes, in five tries
export const PENDING_TOTP_MS = 10 * 60 * 1000;
export const PENDING_TOTP_TRIES = 5;


/** "Tomas is editing this": advisory only; saves are still guarded by version */
export interface EditMarker {
  recordId: string;
  userId: string;
  name: string;
  expiresAt: string;
}


/** Typed reads and writes for every entity; the `*Op` methods build writes to combine in one transaction */
/** Views saved before they could be shared are personal */
const withVisibility = (v: SavedView): SavedView => ({ ...v, visibility: v.visibility ?? "personal" });

// A free account that is turned off, held, suspended, or archived drops the quiet-clock notices it was sent, so once
// it's back nothing is deleted without a fresh final notice and that notice's full wait
const unnoticed = (t: Tenant): Tenant => (t.prospect && (t.off || t.hold || t.suspended || t.archive || t.prospect.heldAt || t.prospect.suspendedAt)
  ? { ...t, prospect: { ...t.prospect, notices: undefined, noticeAt: undefined, warnedAt: undefined } }
  : t);


// Typed reads and writes over the table, grouped by record kind
export class Repo {
  /** `vault` seals authenticator secrets (lib/vault.ts); local runs and most tests go without */
  constructor(readonly table: TableStore, private vault?: Vault) {}

  /** The same store read as neon1 reads it, for the rule that decides what a client sees */
  get raw(): Repo {
    const repo = new Repo(this.table, this.vault);
    repo.unfiltered = true;
    return repo;
  }

  private unfiltered = false;

  private viewer() {
    return this.unfiltered ? undefined : clientViewer();
  }

  // --- Organizations -------------------------------------------------------

  // One organization by ID
  async getBillDetails(tid: string): Promise<BillingDetails> {
    const r = await this.table.get(keys.billDetails(tid).PK, "BILLDETAILS");
    return { poNumber: String(r?.poNumber ?? ""), payablesEmail: String(r?.payablesEmail ?? ""), taxId: String(r?.taxId ?? ""), contactId: String(r?.contactId ?? "") };
  }

  billDetailsOp(tid: string, d: BillingDetails): WriteOp {
    return { put: { ...keys.billDetails(tid), ...d }, guard: { always: true } };
  }

  async getTenant(tid: string) {
    return entity<Tenant>(await this.table.get(keys.tenant(tid).PK, "META"));
  }

  // Resolve a URL slug to its organization
  async tenantIdForSlug(slug: string) {
    const r = await this.table.get(keys.slug(slug).PK, "META");
    return r?.tenantId as string | undefined;
  }

  // Every organization, ordered by client ID, for the operator
  async listTenants() {
    return (await this.table.queryIndex("GSI2", "KIND#TENANT")).map((r) => entity<Tenant>(r)!);
  }

  /** Organizations for a timed pass, each read again just before its turn: the index can lag, and a pass
   * emails, charges, and suspends on what it reads. With `after`, they come in order of their ids, from the one that
   * follows it: a pass cut short goes on from there */
  async *eachTenant(only?: Tenant, after?: string): AsyncGenerator<Tenant, void> {
    if (only) return yield only;
    const all = await this.listTenants();
    for (const listed of after === undefined ? all : all.filter((t) => t.id > after).sort((a, b) => (a.id < b.id ? -1 : 1))) {
      // One organization that can't be read waits for the next pass; the rest still run
      const t = await this.getTenant(listed.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "organization not read", tenant: listed.id, error: String(e).slice(0, 200) })));
      if (t) yield t;
    }
  }

  // Client IDs (N1-0001) come from an atomic counter
  async nextClientNumber() {
    return this.table.increment(keys.clientCounter.PK, keys.clientCounter.SK);
  }

  // Proposal numbers continue after neon1's 2025 proposals: the first is PROPOSAL_FIRST
  async nextProposalNumber(first: number) {
    return first - 1 + (await this.table.increment(keys.proposalCounter.PK, keys.proposalCounter.SK));
  }

  // Tenant and slug claim land together, so two organizations can't share an address
  async createTenant(t: Tenant) {
    await this.table.write(this.newTenantOps(t));
  }

  /** A new tenant's writes, for a transaction with the people it starts with */
  newTenantOps(t: Tenant): WriteOp[] {
    return [
      { put: { ...keys.tenant(t.id), type: "tenant", GSI2PK: "KIND#TENANT", GSI2SK: t.clientId, ...t }, guard: { create: true } },
      { put: { ...keys.slug(t.slug), tenantId: t.id }, guard: { create: true } },
    ];
  }

  // The tenant's write, for a transaction with other rows (an agreement signature and its audit)
  tenantOp(t: Tenant, guard: { version: number }): WriteOp {
    return { put: { ...keys.tenant(t.id), type: "tenant", GSI2PK: "KIND#TENANT", GSI2SK: t.clientId, ...unnoticed(t) }, guard };
  }

  // Lands only if the stored version still matches `expected`
  async saveTenant(t: Tenant, expected: number) {
    await this.table.write([
      { put: { ...keys.tenant(t.id), type: "tenant", GSI2PK: "KIND#TENANT", GSI2SK: t.clientId, ...unnoticed(t) }, guard: { version: expected } },
    ]);
  }

  // --- People --------------------------------------------------------------

  // One person's profile, with a legacy stored theme read as today's value
  async getUser(uid: string) {
    const user = entity<User>(await this.table.get(keys.user(uid).PK, "PROFILE"));
    return user && { ...user, theme: themeOf(user.theme) };
  }

  // Email and subject lookups resolve sign-in to our user record
  async userIdForEmail(email: string) {
    return (await this.table.get(keys.email(email).PK, "USER"))?.userId as string | undefined;
  }

  // Repeat sign-ins resolve by Cognito subject, which never changes
  async userIdForSubject(sub: string) {
    return (await this.table.get(keys.subject(sub).PK, "USER"))?.userId as string | undefined;
  }

  // Remember a subject after the first email match; relinking is harmless
  async linkSubject(sub: string, uid: string) {
    await this.table.write([
      { put: { ...keys.subject(sub), userId: uid }, guard: { always: true } },
      { put: { ...keys.subjectRef(uid, sub) }, guard: { always: true } },
    ]);
  }

  // A session's assurance. The row lives as long as its refresh token (30 days), but a passkey or
  // authenticator check only counts for STEP_UP_MS; after that admin actions ask again. `strongAt`
  // is when the proof happened, compared with the person's assurance floor
  async saveSession(jti: string, userId: string, strong: boolean, opts: { strongAt?: string; strongUntil?: string; keyAt?: string; unknownKey?: boolean; live?: true } = {}) {
    await this.table.write(this.sessionOps(jti, userId, strong, opts));
  }

  /** The session writes on their own, so a proof can land in the same transaction that uses up a code. `live` is a
   * session already under way: one signed out meanwhile stays ended */
  sessionOps(jti: string, userId: string, strong: boolean, opts: { strongAt?: string; strongUntil?: string; keyAt?: string; unknownKey?: boolean; live?: true } = {}): WriteOp[] {
    const ttl = Math.floor(Date.now() / 1000) + 30 * 24 * 3600;
    const strongAt = strong ? opts.strongAt ?? new Date().toISOString() : undefined;
    const strongUntil = strong ? opts.strongUntil ?? new Date(Date.now() + STEP_UP_MS).toISOString() : undefined;
    return [
      // A strong proof is also a fresh one, for approvals
      { put: { ...keys.session(jti), userId, strong, strongAt, strongUntil, ...(strong ? { freshAt: strongAt } : {}), ...(strong && opts.keyAt ? { keyAt: opts.keyAt } : {}), ...(opts.unknownKey ? { unknownKey: true } : {}), ttl }, guard: opts.live ? { unless: "ended" } : { always: true } },
      { put: { ...keys.sessionRef(userId, jti), ttl }, guard: { always: true } },
    ];
  }

  /** End a session, and say whose it was if this call is the one that ended it */
  async signOut(jti: string): Promise<string | undefined> {
    // Only to say whose it was: one that can't be read is still ended
    const row = await this.table.get(keys.session(jti).PK, "META").catch(() => undefined);
    try {
      await this.endSession(jti, undefined, { unless: "ended" });
    } catch (e) {
      // Another sign-out got there first
      if (e instanceof ConflictError) return undefined;
      throw e;
    }
    return typeof row?.userId === "string" ? row.userId : undefined;
  }

  // The session row itself, for keeping its expiry when a factor change re-stamps it
  async getSession(jti: string) {
    const row = await this.table.get(keys.session(jti).PK, "META");
    return row && { userId: String(row.userId), strong: row.strong === true, strongAt: row.strongAt as string | undefined, strongUntil: row.strongUntil as string | undefined };
  }

  /**
   * What 1NEON knows of a session. `known`: it started here, for this person. `provedAt`: when it proved a
   * passkey or authenticator, if that still counts (made after their last factor removal or sign-out
   * everywhere). `strong`: that proof is recent enough for admin actions; rows without an expiry (written
   * before the time limit) read as not strong, so this fails closed
   */
  async sessionState(jti: string | undefined, userId: string): Promise<{ ended: boolean; idle?: true; known: boolean; strong: boolean; provedAt?: string; keyAt?: string; unknownKey?: boolean }> {
    const none = { ended: false, known: false, strong: false };
    if (!jti) return none;
    const row = await this.table.get(keys.session(jti).PK, "META");
    if (row?.ended === true) return { ...none, ended: true, ...(row.idle === true ? { idle: true as const } : {}) };
    if (row?.userId !== userId) return none;
    if (row.strong !== true || typeof row.strongAt !== "string") return { ...none, known: true, ...(row.unknownKey === true ? { unknownKey: true } : {}) };
    // Only sessions with a proof pay for the second read
    const floor = await this.table.get(keys.assurance(userId).PK, keys.assurance(userId).SK);
    // Strictly after: a proof in the same millisecond as the change doesn't survive it
    if (typeof floor?.notBefore === "string" && !(Date.parse(row.strongAt) > Date.parse(floor.notBefore))) return { ...none, known: true };
    const until = typeof row.strongUntil === "string" ? Date.parse(row.strongUntil) : NaN;
    return { ended: false, known: true, strong: until > Date.now(), provedAt: row.strongAt, ...(typeof row.keyAt === "string" ? { keyAt: row.keyAt } : {}) };
  }

  async sessionStrong(jti: string | undefined, userId: string): Promise<boolean | "ended"> {
    const s = await this.sessionState(jti, userId);
    return s.ended ? "ended" : s.strong;
  }

  /** Mark this session freshly proved for approvals by an emailed code, keeping its strength as it was. One signed out
   * meanwhile stays ended */
  async freshOps(jti: string, userId: string): Promise<WriteOp[]> {
    const row = await this.table.get(keys.session(jti).PK, "META");
    const ttl = Math.floor(Date.now() / 1000) + 30 * 24 * 3600;
    const base = row?.userId === userId ? row : { ...keys.session(jti), userId, strong: false, ttl };
    return [
      { put: { ...base, freshAt: new Date().toISOString() }, guard: { unless: "ended" } },
      { put: { ...keys.sessionRef(userId, jti), ttl: Number(base.ttl ?? ttl) }, guard: { always: true } },
    ];
  }

  // Fresh when this session proved it's this person within FRESH_MS, after their last factor change
  async sessionFresh(jti: string | undefined, userId: string) {
    if (!jti) return false;
    const row = await this.table.get(keys.session(jti).PK, "META");
    const at = typeof row?.freshAt === "string" ? Date.parse(row.freshAt) : NaN;
    if (!(row?.userId === userId && Date.now() - at < FRESH_MS)) return false;
    const floor = await this.table.get(keys.assurance(userId).PK, keys.assurance(userId).SK);
    return typeof floor?.notBefore !== "string" || at > Date.parse(floor.notBefore);
  }

  // Every proof made before `at` stops counting, for every session of this person
  async raiseAssuranceFloor(userId: string, at: string) {
    await this.table.write([{ put: { ...keys.assurance(userId), notBefore: at }, guard: { always: true } }]);
  }

  // Sign-out ends the session at once: its assurance goes, and its last access token (15 minutes) is refused.
  // The mark outlives the refresh token (30 days), since a device signed out from elsewhere still holds one
  async endSession(jti: string, why?: "idle", guard: Guard = { always: true }) {
    const ttl = Math.floor(Date.now() / 1000) + 31 * 24 * 3600;
    await this.table.write([{ put: { ...keys.session(jti), ended: true, ...(why === "idle" ? { idle: true } : {}), strong: false, ttl }, guard }]);
  }

  // The authenticator app record, if any
  /** The secret itself, for checking a code. Throws VaultError when a sealed one can't be opened */
  async totpSecret(uid: string, t: { secret: string }): Promise<string> {
    if (!isSealed(t.secret)) return t.secret;
    if (!this.vault) throw new VaultError();
    return this.vault.open(uid, t.secret);
  }

  // As it is saved. A new secret waits until it can be sealed; one already saved in the clear stays usable meanwhile
  private async sealed<T extends { secret: string }>(uid: string, t: T, isNew: boolean): Promise<T> {
    if (!this.vault?.sealing || isSealed(t.secret)) return t;
    try { return { ...t, secret: await this.vault.seal(uid, t.secret) }; } catch (e) { if (isNew) throw e; return t; }
  }

  /** Seal one saved before there was a vault. Losing a race leaves it for next time */
  async sealTotp(uid: string, t: TotpRecord) {
    if (!this.vault?.sealing || isSealed(t.secret)) return;
    await this.saveTotp(uid, { ...t, version: t.version + 1 }, { version: t.version });
  }

  async getTotp(uid: string): Promise<TotpRecord | undefined> {
    const row = await this.table.get(keys.totp(uid).PK, "TOTP");
    return row ? { secret: String(row.secret), confirmed: row.confirmed === true, lastCounter: Number(row.lastCounter ?? -1), ...(row.tries ? { tries: row.tries as TotpRecord["tries"] } : {}), addedAt: row.addedAt as string | undefined, version: Number(row.version ?? 0) } : undefined;
  }

  // Save it, guarded by version so two code checks can't both count
  async saveTotp(uid: string, t: TotpRecord, guard: Guard) {
    await this.table.write([{ put: { ...keys.totp(uid), ...(await this.sealed(uid, t, false)) }, guard }]);
  }

  // Remove the authenticator app and any setup in progress, together
  async deleteTotp(uid: string) {
    await this.table.write([{ delete: keys.totp(uid) }, { delete: keys.totpPending(uid) }]);
  }

  // The setup in progress, if it hasn't expired (its TTL hides it once it has)
  async getPendingTotp(uid: string): Promise<PendingTotp | undefined> {
    const k = keys.totpPending(uid);
    const row = await this.table.get(k.PK, k.SK);
    return row ? { secret: String(row.secret), jti: String(row.jti), expiresAt: String(row.expiresAt), attempts: Number(row.attempts ?? 0), version: Number(row.version ?? 0) } : undefined;
  }

  // Start or count a try on a setup; the TTL removes an abandoned one on its own
  async savePendingTotp(uid: string, p: PendingTotp, guard: Guard) {
    await this.table.write([{ put: { ...keys.totpPending(uid), ...(await this.sealed(uid, p, true)), ttl: Math.ceil(Date.parse(p.expiresAt) / 1000) }, guard }]);
  }

  // Finish setup: the new active record and the end of the pending one land together or not at all
  async activateTotp(uid: string, pending: PendingTotp, active: TotpRecord, guard: Guard) {
    await this.table.write([{ put: { ...keys.totp(uid), ...(await this.sealed(uid, active, true)) }, guard }, { delete: keys.totpPending(uid), guard: { version: pending.version } }]);
  }

  // A record that a sign-in method changed; kept three years, never shown to other people
  async securityEvent(uid: string, action: string, summary: string, keepDays = 3 * 365) {
    const at = new Date().toISOString();
    const id = newId();
    const ttl = Math.floor(Date.now() / 1000) + keepDays * 24 * 3600;
    await this.table.write([{ put: { ...keys.security(uid, at, id), type: "security", action, summary, at, ttl }, guard: { always: true } }]);
  }

  // A person's security events, oldest first
  async listSecurityEvents(uid: string) {
    return (await this.table.query(`USER#${uid}`, "SEC#")).map((r) => ({ action: String(r.action), summary: String(r.summary), at: String(r.at) }));
  }

  // The newest days' failed sign-ins and refusals on a person's own account
  async listOwnRefusals(uid: string, limit: number) {
    return (await this.table.query(`USER#${uid}`, "REFUSED#", { limit, reverse: true })).map((r) => ({ action: String(r.action), summary: String(r.summary), at: String(r.at) }));
  }

  // User and email claim land together, so an email maps to exactly one person
  async createUser(u: User) {
    await this.table.write(this.newUserOps(u));
  }

  /** A new person's writes, for a transaction with the organization they start */
  newUserOps(u: User): WriteOp[] {
    return [
      { put: { ...keys.user(u.id), type: "user", ...withOwnName(u) }, guard: { create: true } },
      { put: { ...keys.email(u.email), userId: u.id }, guard: { create: true } },
    ];
  }

  // Lands only if the stored version still matches `expected`
  async saveUser(u: User, expected: number) {
    await this.table.write([this.userOp(u, expected)]);
  }

  /** The profile write on its own, for combining with another write in one transaction */
  userOp(u: User, expected: number): WriteOp {
    return { put: { ...keys.user(u.id), type: "user", ...withOwnName(u) }, guard: { version: expected } };
  }

  // One person's membership in one organization
  async getMember(tid: string, uid: string) {
    const k = keys.member(tid, uid);
    return entity<Member>(await this.table.get(k.PK, k.SK));
  }

  // Everyone in an organization, invited and removed included
  async listMembers(tid: string) {
    return (await this.table.query(`T#${tid}`, "MEMBER#")).map((r) => entity<Member>(r)!);
  }

  /** Every organization a user belongs to (any status) */
  async membershipsOf(uid: string) {
    return (await this.table.queryIndex("GSI1", `USER#${uid}`, "T#")).map((r) => entity<Member>(r)!);
  }

  // Notifications read: everything up to `allAt` ("Mark all read"), plus single ones opened since
  async getBell(tid: string, uid: string) {
    const k = keys.bell(tid, uid);
    const r = await this.table.get(k.PK, k.SK);
    return r ? { allAt: r.allAt as string | undefined, ids: (r.ids as string[] | undefined) ?? [], version: Number(r.version) } : undefined;
  }

  bellOp(tid: string, uid: string, b: { allAt?: string; ids: string[] }, was: number | undefined): WriteOp {
    return { put: { ...keys.bell(tid, uid), type: "bell", ...(b.allAt ? { allAt: b.allAt } : {}), ids: b.ids, version: (was ?? 0) + 1 }, guard: was === undefined ? { create: true } : { version: was } };
  }

  // Memberships are indexed by user (GSI1) for the organization chooser
  memberOp(m: Member, guard: Guard): WriteOp {
    return {
      put: { ...keys.member(m.tenantId, m.userId), type: "member", GSI1PK: `USER#${m.userId}`, GSI1SK: `T#${m.tenantId}`, ...withOwnName(m) },
      guard,
    };
  }

  // The membership list's revision (0 when never written)
  async membershipRev(tid: string) {
    const k = keys.membershipRev(tid);
    return Number((await this.table.get(k.PK, k.SK))?.version ?? 0);
  }

  // Bump the revision read before the change; a concurrent membership change makes this guard fail
  membershipRevOp(tid: string, rev: number): WriteOp {
    return { put: { ...keys.membershipRev(tid), version: rev + 1 }, guard: rev ? { version: rev } : { create: true } };
  }

  // The project's handover revision, read before its items, and the write that moves it on
  async handoverRev(tid: string, pid: string) {
    const k = keys.handoverRev(tid, pid);
    return Number((await this.table.get(k.PK, k.SK))?.version ?? 0);
  }
  handoverRevOp(tid: string, pid: string, rev: number): WriteOp {
    return { put: { ...keys.handoverRev(tid, pid), version: rev + 1 }, guard: rev ? { version: rev } : { create: true } };
  }

  // What an earlier request with this key created, if anything. `projectId` holds its id, whatever its kind (lib/once.ts)
  async idempotent(tid: string, key: string) {
    const k = keys.idempotency(tid, key);
    const row = await this.table.get(k.PK, k.SK);
    return row && { userId: String(row.userId), projectId: String(row.projectId) };
  }

  // Claim a key in the same transaction as the create it names
  idempotencyOp(tid: string, key: string, userId: string, projectId: string): WriteOp {
    return { put: { ...keys.idempotency(tid, key), userId, projectId, ttl: Math.floor(Date.now() / 1000) + 24 * 3600 }, guard: { create: true } };
  }

  // Membership write on its own, outside a transaction
  async saveMember(m: Member, guard: Guard) {
    await this.table.write([this.memberOp(m, guard)]);
  }

  // --- Projects ------------------------------------------------------------

  // One project, soft-deleted ones included
  async getProject(tid: string, pid: string) {
    const k = keys.project(tid, pid);
    return entity<Project>(await this.table.get(k.PK, k.SK));
  }

  // An organization's live projects; soft-deleted ones stay stored but hidden
  async listProjects(tid: string) {
    const viewer = this.viewer();
    const all = viewer ? await projectsWithTrash(this, viewer, tid) : await this.listProjectsWithTrash(tid);
    return all.filter((p) => !p.deletedAt);
  }

  /** Every project an organization still holds, trashed ones included: what counts toward a
   * prospect's storage and what deleting an organization must reach */
  async listProjectsWithTrash(tid: string) {
    return (await this.table.query(`T#${tid}`, "PROJ#")).map((r) => entity<Project>(r)!);
  }

  /** An organization's trashed projects, for the admin's export */
  async listTrashedProjects(tid: string) {
    return (await this.table.query(`T#${tid}`, "PROJ#")).map((r) => entity<Project>(r)!).filter((p) => p.deletedAt);
  }

  /** The All clients view: every project in every organization (read only) */
  async listAllProjects() {
    return (await this.table.queryIndex("GSI2", "KIND#PROJECT")).map((r) => entity<Project>(r)!).filter((p) => !p.deletedAt);
  }

  // Per-tenant, per-prefix counters give keys like FLOW-1, FLOW-2
  async nextProjectNumber(tid: string, prefix: string) {
    const k = keys.projectCounter(tid, prefix);
    return this.table.increment(k.PK, k.SK);
  }

  // Projects are indexed (GSI2) for the operator's All clients view
  projectOp(p: Project, guard: Guard): WriteOp {
    return {
      put: { ...keys.project(p.tenantId, p.id), type: "project", GSI2PK: "KIND#PROJECT", GSI2SK: `${p.tenantId}#${p.id}`, ...p },
      guard,
    };
  }

  // Project write on its own, outside a transaction
  async saveProject(p: Project, guard: Guard) {
    await this.table.write([this.projectOp(p, guard)]);
  }

  // --- Layer items and documents ------------------------------------------

  // Every layer item in a project, from one partition
  async listItems(tid: string, pid: string): Promise<Item[]> {
    const viewer = this.viewer();
    if (viewer) return seenItems(this, viewer, tid, pid);
    return (await this.table.query(`T#${tid}#P#${pid}`, "ITEM#")).map((r) => entity<Item>(r)!);
  }

  /** Home's cross-project totals keep project order, with a bounded number of item lists in flight */
  async *projectsWithItems(tid: string, projects: Project[]) {
    const batch = 8;
    for (let i = 0; i < projects.length; i += batch) {
      yield* await Promise.all(projects.slice(i, i + batch).map(async (project) => ({
        project, items: await this.listItems(tid, project.id),
      })));
    }
  }

  // One layer item
  async getItem(tid: string, pid: string, iid: string) {
    const k = keys.item(tid, pid, iid);
    const item = entity<Item>(await this.table.get(k.PK, k.SK));
    return item && this.viewer() && unshared(item) ? undefined : item;
  }

  // Item write to combine with others in one transaction
  itemOp(i: Item, guard: Guard): WriteOp {
    return { put: { ...keys.item(i.tenantId, i.projectId, i.id), type: "item", ...i }, guard };
  }

  // Takes an invoice number; the write fails when another invoice has it
  invoiceNumberOp(i: Item, number: string): WriteOp {
    return { put: { ...keys.invoiceNumber(i.tenantId, i.projectId, number), type: "invoice_number", itemId: i.id }, guard: { create: true } };
  }

  // Has an invoice taken this number since it was worked out?
  async invoiceNumberTaken(i: Item, number: string) {
    const k = keys.invoiceNumber(i.tenantId, i.projectId, number);
    return Boolean(await this.table.get(k.PK, k.SK));
  }

  // Item write on its own
  async saveItem(i: Item, guard: Guard) {
    await this.table.write([this.itemOp(i, guard)]);
  }

  // Hard delete, guarded so a stale page can't remove a newer edit
  async deleteItem(tid: string, pid: string, iid: string, version: number) {
    await this.table.write([{ delete: keys.item(tid, pid, iid), guard: { version } }]);
  }

  // --- Labels, relations, deliverables, parts, and saved views (work.ts) -----------------

  // A project's labels, in the order they were made
  async listLabels(tid: string, pid: string) {
    return (await this.table.query(`T#${tid}#P#${pid}`, "LABEL#")).map((r) => entity<Label>(r)!);
  }

  // One label
  async getLabel(tid: string, pid: string, lid: string) {
    const k = keys.label(tid, pid, lid);
    return entity<Label>(await this.table.get(k.PK, k.SK));
  }

  // Label write to combine with others in one transaction
  labelOp(l: Label, guard: Guard): WriteOp {
    return { put: { ...keys.label(l.tenantId, l.projectId, l.id), type: "label", ...l }, guard };
  }

  // Every relation between a project's items
  async listRelations(tid: string, pid: string) {
    const list = (await this.table.query(`T#${tid}#P#${pid}`, "REL#")).map((r) => entity<Relation>(r)!);
    const viewer = this.viewer();
    if (!viewer) return list;
    const hidden = await hiddenIds(this, viewer, tid, pid, list.flatMap((r) => [r.from, r.to]));
    return list.filter((r) => !hidden.has(r.from) && !hidden.has(r.to));
  }

  // Relation write to combine with others in one transaction
  relationOp(r: Relation, guard: Guard): WriteOp {
    return { put: { ...keys.relation(r.tenantId, r.projectId, r.id), type: "relation", ...r }, guard };
  }

  // A project's deliverables
  async listDeliverables(tid: string, pid: string) {
    return (await this.table.query(`T#${tid}#P#${pid}`, "DELIV#")).map((r) => entity<Deliverable>(r)!);
  }

  // One deliverable
  async getDeliverable(tid: string, pid: string, did: string) {
    const k = keys.deliverable(tid, pid, did);
    return entity<Deliverable>(await this.table.get(k.PK, k.SK));
  }

  // Deliverable write to combine with others in one transaction
  deliverableOp(d: Deliverable, guard: Guard): WriteOp {
    return { put: { ...keys.deliverable(d.tenantId, d.projectId, d.id), type: "deliverable", ...d }, guard };
  }

  // A project's parts, in date order
  async listParts(tid: string, pid: string) {
    return (await this.table.query(`T#${tid}#P#${pid}`, "PART#")).map((r) => entity<Part>(r)!).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  // One part
  async getPart(tid: string, pid: string, sid: string) {
    const k = keys.part(tid, pid, sid);
    return entity<Part>(await this.table.get(k.PK, k.SK));
  }

  // Part write to combine with others in one transaction
  partOp(s: Part, guard: Guard): WriteOp {
    return { put: { ...keys.part(s.tenantId, s.projectId, s.id), type: "part", ...s }, guard };
  }

  // One person's saved views in an organization
  /** Every saved view in the organization, whoever made it */
  async listAllViews(tid: string) {
    return (await this.table.query(`T#${tid}`, "VIEW#")).map((r) => withVisibility(entity<SavedView>(r)!));
  }
  async listViews(tid: string, uid: string) {
    return (await this.table.query(`T#${tid}`, `VIEW#${uid}#`)).map((r) => withVisibility(entity<SavedView>(r)!));
  }

  // One saved view
  async getView(tid: string, uid: string, vid: string) {
    const k = keys.view(tid, uid, vid);
    const v = entity<SavedView>(await this.table.get(k.PK, k.SK));
    return v && withVisibility(v);
  }

  // View write to combine with others in one transaction
  viewOp(v: SavedView, guard: Guard): WriteOp {
    return { put: { ...keys.view(v.tenantId, v.userId, v.id), type: "view", ...v }, guard };
  }

  // A project's document records, or the general ones without a project (the files live in S3)
  async listDocs(tid: string, pid: string | undefined) {
    const list = (await this.table.query(`T#${tid}#P#${pid ?? "_"}`, "DOC#")).map((r) => entity<DocumentRecord>(r)!);
    const viewer = this.viewer();
    if (!viewer) return list;
    const hidden = await hiddenIds(this, viewer, tid, pid, list.flatMap((d) => d.itemId ? [d.itemId] : []));
    return list.filter((d) => !d.itemId || !hidden.has(d.itemId));
  }

  // One document record
  async getDoc(tid: string, pid: string | undefined, did: string) {
    const k = keys.doc(tid, pid, did);
    const doc = entity<DocumentRecord>(await this.table.get(k.PK, k.SK));
    const viewer = this.viewer();
    return doc?.itemId && viewer && (await hiddenIds(this, viewer, tid, pid, [doc.itemId])).has(doc.itemId) ? undefined : doc;
  }

  // Document record write to combine with others in one transaction
  docOp(d: DocumentRecord, guard: Guard): WriteOp {
    return { put: { ...keys.doc(d.tenantId, d.projectId, d.id), type: "doc", ...d }, guard };
  }

  // Document record write; the guard keeps scan results and renames from crossing
  async saveDoc(d: DocumentRecord, guard: Guard) {
    await this.table.write([this.docOp(d, guard)]);
  }

  // --- Pages --------------------------------------------------------------

  // A project's pages, or the organization's own (no project)
  async listPages(tid: string, pid: string | undefined) {
    return (await this.table.query(`T#${tid}#P#${pid ?? "_"}`, "PAGE#")).map((r) => entity<Page>(r)!);
  }

  // One page
  async getPage(tid: string, pid: string | undefined, pgid: string) {
    const k = keys.page(tid, pid, pgid);
    return entity<Page>(await this.table.get(k.PK, k.SK));
  }

  // Page write to combine with others in one transaction
  pageOp(x: Page, guard: Guard): WriteOp {
    return { put: { ...keys.page(x.tenantId, x.projectId, x.id), type: "page", ...x }, guard };
  }

  // Hard delete under the version read
  async deletePage(x: Page) {
    await this.table.write([{ delete: keys.page(x.tenantId, x.projectId, x.id), guard: { version: x.version } }]);
  }

  // --- Comments -----------------------------------------------------------

  // An item's comments, oldest first
  async listComments(tid: string, pid: string, iid: string): Promise<Comment[]> {
    const list = (await this.table.query(`T#${tid}#P#${pid}`, `COMMENT#${iid}#`)).map((r) => entity<Comment>(r)!);
    const viewer = this.viewer();
    return viewer ? seenComments(this, viewer, tid, pid, list) : list;
  }

  /** Every comment on every item in one project, for the admin's export */
  async listProjectComments(tid: string, pid: string): Promise<Comment[]> {
    const list = (await this.table.query(`T#${tid}#P#${pid}`, "COMMENT#")).map((r) => entity<Comment>(r)!);
    const viewer = this.viewer();
    return viewer ? seenComments(this, viewer, tid, pid, list) : list;
  }

  /** A page of the same, by sort key, for the export. A row this reader may not see has no value */
  async pageProjectComments(tid: string, pid: string, after?: string) {
    const viewer = this.viewer();
    return this.exportRows<Comment>(`T#${tid}#P#${pid}`, "COMMENT#", after, viewer && (async (list) => {
      const shown = new Set(await seenComments(this, viewer, tid, pid, list));
      return (c) => shown.has(c);
    }));
  }

  // One page of a partition, each row with its sort key and, when it may be seen, its record
  private async exportRows<T>(pk: string, prefix: string, after?: string, may?: (list: T[]) => Promise<(x: T) => boolean>) {
    const page = await this.table.queryPage(pk, prefix, { limit: 200, after });
    const list = page.rows.map((r) => ({ sk: r.SK, value: entity<T>(r) }));
    const shown = may && (await may(list.map((x) => x.value)));
    return { rows: list.map((x) => ({ sk: x.sk, value: !shown || shown(x.value) ? x.value : undefined })), next: page.next };
  }

  /** Pages of the audit trail, the refusals, and the access records, by the same rules as the whole reads below */
  async pageAudit(tid: string, after?: string) {
    const viewer = this.viewer();
    return this.exportRows<AuditEvent>(keys.audit(tid), "", after, viewer && ((list) => seenEvents(this, viewer, tid, list)));
  }

  async pageRefusals(tid: string, after?: string) {
    return this.exportRows<AuditEvent>(keys.refusals(tid), "", after);
  }

  async pageAccess(tid: string, after?: string) {
    const viewer = this.viewer();
    return this.exportRows<AuditEvent>(keys.access(tid), "", after, viewer && ((list) => seenEvents(this, viewer, tid, list)));
  }

  /** A page of the chat, as listAllChat shows it */
  async pageChat(tid: string, after?: string) {
    const page = await this.exportRows<ChatMessage>(keys.chat(tid).PK, "MSG#", after);
    return { ...page, rows: page.rows.map((x) => ({ sk: x.sk, value: x.value && this.chatFor(x.value) })) };
  }

  // A new comment
  commentOp(c: Comment): WriteOp {
    return { put: { ...keys.comment(c.tenantId, c.projectId, c.itemId, c.at, c.id), type: "comment", ...c }, guard: { create: true } };
  }

  // Remove one comment
  async deleteComment(c: Comment) {
    await this.table.write([{ delete: keys.comment(c.tenantId, c.projectId, c.itemId, c.at, c.id) }]);
  }

  // --- Edit markers (advisory soft locks) ---------------------------------

  /** Live markers only: a marker's TTL is its expiry, and both backends hide expired rows */
  async listEdits(tid: string, pid: string): Promise<EditMarker[]> {
    const list = (await this.table.query(`T#${tid}#P#${pid}`, "EDIT#")).map((r) => entity<EditMarker>(r)!);
    const viewer = this.viewer();
    if (!viewer) return list;
    const hidden = await hiddenIds(this, viewer, tid, pid, list.map((m) => m.recordId));
    return list.filter((m) => !hidden.has(m.recordId));
  }

  /** Take or renew the marker. Returns the current holder if someone else has it */
  async markEditing(tid: string, pid: string, marker: EditMarker): Promise<EditMarker | undefined> {
    const k = keys.edit(tid, pid, marker.recordId);
    const row = await this.table.get(k.PK, k.SK);
    const holder = entity<EditMarker>(row);
    if (holder && holder.userId !== marker.userId) return holder;
    // Our own or an expired marker: renew it, guarded so two takers can't both win
    const version = Number(row?.version ?? 0);
    try {
      await this.table.write([{ put: { ...k, ...marker, version: version + 1, ttl: Math.ceil(Date.parse(marker.expiresAt) / 1000) }, guard: row ? { version } : { create: true } }]);
    } catch (e) {
      if (e instanceof ConflictError) return entity<EditMarker>(e.current);
      throw e;
    }
    return undefined;
  }

  // Release a marker, but only one the caller holds
  async clearEditing(tid: string, pid: string, recordId: string, uid: string) {
    const k = keys.edit(tid, pid, recordId);
    const current = await this.table.get(k.PK, k.SK);
    if (current?.userId === uid) await this.table.write([{ delete: k }]);
  }

  // --- Calendar events -----------------------------------------------------

  // Every calendar event of the organization's own
  async listCalEvents(tid: string) {
    return (await this.table.query(`T#${tid}`, "CAL#")).map((r) => entity<CalEvent>(r)!);
  }

  async getCalEvent(tid: string, eid: string) {
    const k = keys.calEvent(tid, eid);
    return entity<CalEvent>(await this.table.get(k.PK, k.SK));
  }

  calEventOp(e: CalEvent, guard: Guard): WriteOp {
    return { put: { ...keys.calEvent(e.tenantId, e.id), type: "calevent", ...e }, guard };
  }

  // --- Audit ---------------------------------------------------------------

  // Audit rows sort by time within the tenant and expire after three years. `at` is passed only for a
  // moment already fixed elsewhere (a proposal's issue time, the seeded examples); everything else is now
  // A page's entry keeps its `id` while its writer keeps typing (auditDropOp removes the earlier row)
  auditOp(e: Omit<AuditEvent, "id" | "at">, at = timeNow().toISOString(), id: string = newId()): WriteOp {
    const ttl = Math.floor(Date.now() / 1000) + 3 * 365 * 24 * 3600;
    return { put: { PK: keys.audit(e.tenantId), SK: `${at}#${id}`, type: "audit", id, at, ttl, ...e }, guard: { always: true } };
  }

  // A page's open entry moves to the time of its latest change: this takes the earlier row away
  auditDropOp(tid: string, at: string, id: string): WriteOp {
    return { delete: { PK: keys.audit(tid), SK: `${at}#${id}` }, guard: { always: true } };
  }

  // Newest audit events first
  async listAudit(tid: string, limit = 50) {
    if (this.viewer()) return this.listAuditMatching(tid, limit, () => true);
    return (await this.table.query(keys.audit(tid), "", { limit, reverse: true })).map((r) => entity<AuditEvent>(r)!);
  }

  /** Access records have no place in a changes feed. An item's history also excludes unrelated targets */
  listChanges(tid: string, limit: number, matches: (event: AuditEvent) => boolean = () => true, targets?: ReadonlySet<string>) {
    return this.listAuditMatching(tid, limit, matches, { changes: true, targets });
  }

  /** Read newest matches once per page. Feeds may return fewer rows after 2,000 evaluations
   * or the requested limit, whichever is larger. Exact callers continue to the end as needed. */
  async listAuditMatching(tid: string, limit: number, matches: (event: AuditEvent) => boolean, opts: { exact?: boolean; changes?: boolean; targets?: ReadonlySet<string>; onCut?: (at: string) => void } = {}) {
    const found: AuditEvent[] = [];
    if (limit <= 0) return found;
    // Hidden entries are passed over before the limit counts, within the same read budget
    const viewer = this.viewer();
    const budget = opts.exact ? Infinity : Math.max(2000, limit);
    let evaluated = 0;
    let after: string | undefined;
    do {
      // Exclusive keys keep newer appends from shifting the remaining pages
      const page = await this.table.queryPage(keys.audit(tid), "", {
        limit: Math.min(after === undefined ? limit : 100, 100, budget - evaluated), reverse: true, after,
      });
      evaluated += page.evaluated;
      // Skip records outside the request before loading their projects. Callers still see only authorized events
      const events = page.rows.map((r) => entity<AuditEvent>(r)!).filter((e) =>
        (!opts.changes || inChangesFeed(e.action)) && (!opts.targets || opts.targets.has(e.target)));
      const shown = viewer ? await seenEvents(this, viewer, tid, events) : undefined;
      for (const event of events) {
        if ((!shown || shown(event)) && matches(event)) found.push(event);
        if (found.length === limit) return found;
      }
      after = page.next;
    } while (after !== undefined && evaluated < budget);
    // A key starts with its time, so where the reading stopped is the day it covers from
    if (after !== undefined) opts.onCut?.(after.split("#")[0]!);
    return found;
  }

  /** The whole audit trail, oldest first, for the admin's export (the Activity page shows the latest) */
  async listAllAudit(tid: string): Promise<AuditEvent[]> {
    const viewer = this.viewer();
    if (viewer) return seenAudit(this, viewer, tid);
    return (await this.table.query(keys.audit(tid))).map((r) => entity<AuditEvent>(r)!);
  }

  /** Audit keys start with the UTC timestamp. Seek directly to each legacy comment's time window,
   * retaining the end of the last page so nearby comments don't reread the same rows */
  async auditNear(tid: string, times: number[], radius: number) {
    const events: AuditEvent[] = [];
    let after = "";
    for (const time of times.sort((a, b) => a - b)) {
      const start = new Date(time - radius).toISOString();
      const end = new Date(time + radius).toISOString();
      if (after < start) after = start;
      while (after < end) {
        const page = await this.table.queryPage(keys.audit(tid), "", { after, limit: 32 });
        for (const row of page.rows) events.push(entity<AuditEvent>(row)!);
        after = page.next ?? "";
        if (!after) break;
      }
      if (!after) break;
    }
    const viewer = this.viewer();
    return viewer ? events.filter(await seenEvents(this, viewer, tid, events)) : events;
  }

  /** Access reads expire after 90 days and never enter the notification outbox. */
  accessOp(e: Omit<AuditEvent, "id" | "at" | "tier">, at = new Date().toISOString()): WriteOp {
    const id = newId();
    const ttl = Math.floor(Date.now() / 1000) + 90 * 24 * 3600;
    return { put: { PK: keys.access(e.tenantId), SK: `${at}#${id}`, type: "access", id, at, ttl, ...e, tier: "access" }, guard: { always: true } };
  }

  /** Atomically suppress repeated reads of the same target by the same person for five minutes. */
  recordAccess(e: Omit<AuditEvent, "id" | "at" | "tier">) {
    return this.recordOnce(e, this.accessOp(e), e.target, 300);
  }

  /** One record of a person's download of an organization's data for each sign-in and hour, since one download makes several
   * reads. It goes in the audit trail */
  recordExport(e: Omit<AuditEvent, "id" | "at" | "tier">) {
    return this.recordOnce(e, this.auditOp({ ...e, tier: "audit" }), e.session ?? e.target, 3600);
  }

  /** Save a read's record with a marker that keeps the same one (`which`) from being saved again for `seconds` */
  private async recordOnce(e: Pick<AuditEvent, "tenantId" | "actorId" | "action">, op: WriteOp, which: string, seconds: number, again = true): Promise<void> {
    const marker = keys.accessSeen(e.tenantId, e.actorId, e.action, which);
    if (await this.table.get(marker.PK, marker.SK)) return;
    try {
      await this.table.write([
        { put: { ...marker, ttl: Math.floor(Date.now() / 1000) + seconds }, guard: { create: true } },
        op,
      ]);
    } catch (err) {
      // Two at the same moment: look once more, and save it if the other one didn't
      if (err instanceof StoreBusyError && again) return this.recordOnce(e, op, which, seconds, false);
      // A concurrent read already recorded this target
      if (!(err instanceof ConflictError)) throw err;
    }
  }

  /** Newest live access records, separate from the three-year audit trail. */
  async listAccess(tid: string, limit = 100) {
    return this.listAccessMatching(tid, limit, () => true);
  }

  /** Find the newest matching access records even when expired or unrelated rows fill a page. */
  async listAccessMatching(tid: string, limit: number, matches: (event: AuditEvent) => boolean) {
    const found: AuditEvent[] = [];
    let after: string | undefined;
    const viewer = this.viewer();
    while (found.length < limit) {
      const page = await this.table.queryPage(keys.access(tid), "", { limit: 100, reverse: true, after });
      const events = page.rows.map((r) => entity<AuditEvent>(r)!);
      const shown = viewer ? await seenEvents(this, viewer, tid, events) : undefined;
      for (const event of events) {
        if ((!shown || shown(event)) && matches(event)) found.push(event);
        if (found.length === limit) return found;
      }
      after = page.next;
      if (after === undefined) break;
    }
    return found;
  }

  /** Every live access record for export and local case comparison. */
  async listAllAccess(tid: string) {
    const all = (await this.table.query(keys.access(tid))).map((r) => entity<AuditEvent>(r)!);
    const viewer = this.viewer();
    return viewer ? all.filter(await seenEvents(this, viewer, tid, all)) : all;
  }

  /** An organization's failed sign-ins and refused requests, newest day first: one row a day per person and kind, 90 days */
  async listRefusals(tid: string) {
    return (await this.table.query(keys.refusals(tid), "", { reverse: true })).map((r) => entity<AuditEvent>(r)!);
  }

  // --- Organization chat ----------------------------------------------------

  /** One organization's chat summary */
  async getChat(tid: string) {
    return entity<ChatThread>(await this.table.get(keys.chat(tid).PK, "META"));
  }

  /** A chat's newest messages, oldest first */
  async chatMessages(tid: string, limit = 100): Promise<ChatMessage[]> {
    return (await this.table.query(keys.chat(tid).PK, "MSG#", { limit, reverse: true })).map((r) => this.chatFor(entity<ChatMessage>(r)!)).reverse();
  }

  /** One message by its ID */
  async getChatMessage(tid: string, mid: string) {
    const m = entity<ChatMessage>(await this.table.get(keys.chatMessage(tid, mid).PK, keys.chatMessage(tid, mid).SK));
    return m && this.chatFor(m);
  }

  private chatFor(m: ChatMessage): ChatMessage {
    return this.viewer() ? chatShown(m, false) : m;
  }

  /** A chat's every message, oldest first, for the admin's export */
  async listAllChat(tid: string): Promise<ChatMessage[]> {
    return (await this.table.query(keys.chat(tid).PK, "MSG#")).map((r) => this.chatFor(entity<ChatMessage>(r)!));
  }

  /** The writes for a chat's new state with its new message, if any. `expected` is the summary's version when read (none for a new chat) */
  chatOps(t: ChatThread, message: ChatMessage | undefined, expected: number | undefined): WriteOp[] {
    return [
      { put: { ...keys.chat(t.tenantId), type: "chat", GSI1PK: CHAT_INBOX, GSI1SK: `${t.lastAt}#${t.tenantId}`, ...t }, guard: expected === undefined ? { create: true } : { version: expected } },
      ...(message ? [{ put: { ...keys.chatMessage(t.tenantId, message.id), type: "chat-message", ...message }, guard: { create: true } } as WriteOp] : []),
    ];
  }

  /** Replace one message (an edit), guarded by the version it was read at */
  chatEditOp(tid: string, m: ChatMessage, expected: number): WriteOp {
    return { put: { ...keys.chatMessage(tid, m.id), type: "chat-message", ...m, version: expected + 1 }, guard: { version: expected } };
  }

  /** Every member's last-opened marker */
  async chatSeen(tid: string): Promise<ChatSeen[]> {
    return (await this.table.query(keys.chat(tid).PK, "SEEN#")).map((r) => entity<ChatSeen>(r)!);
  }

  /** The write that records a member opening the chat (or being emailed a reply) */
  chatSeenOp(tid: string, s: ChatSeen): WriteOp {
    return { put: { ...keys.chatSeen(tid, s.userId), type: "chat-seen", ...s }, guard: { always: true } };
  }

  /** One person's chat pause in an organization, if any (it may have run out: callers ask blockActive) */
  async getChatBlock(tid: string, uid: string) {
    return entity<ChatBlock>(await this.table.get(keys.chatBlock(tid, uid).PK, keys.chatBlock(tid, uid).SK));
  }

  /** Every pause recorded in an organization */
  async listChatBlocks(tid: string): Promise<ChatBlock[]> {
    return (await this.table.query(keys.chat(tid).PK, "BLOCK#")).map((r) => entity<ChatBlock>(r)!);
  }

  /** The write that pauses (or replaces a pause on) one person's chat */
  chatBlockOp(tid: string, b: ChatBlock): WriteOp {
    return { put: { ...keys.chatBlock(tid, b.userId), type: "chat-block", ...b }, guard: { always: true } };
  }

  /** Lift a pause */
  async deleteChatBlock(tid: string, uid: string) {
    await this.table.write([{ delete: keys.chatBlock(tid, uid) }]);
  }

  /** When one person last sent a chat message here, in epoch milliseconds, and the write that records a send now */
  async chatLastSent(tid: string, uid: string): Promise<number> {
    return Number((await this.table.get(keys.chatLast(tid, uid).PK, keys.chatLast(tid, uid).SK))?.ms ?? 0);
  }
  chatLastOp(tid: string, uid: string, ms: number): WriteOp {
    return { put: { ...keys.chatLast(tid, uid), type: "chat-last", ms, ttl: Math.floor(ms / 1000) + 3600 }, guard: { always: true } };
  }

  /** Every organization's chat, most recent first, for the operator's inbox */
  async chatInbox(): Promise<ChatThread[]> {
    return (await this.table.queryIndex("GSI1", CHAT_INBOX)).map((r) => entity<ChatThread>(r)!).reverse();
  }
}
