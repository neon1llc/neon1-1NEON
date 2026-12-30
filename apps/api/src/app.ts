// apps/api/src/app.ts - The 1NEON API: one Hono app, mounted at /1NEON/api, run on Lambda or
// locally. This is the composition root: error mapping, CSRF, identity, and tenant middleware, then
// each feature's routes from routes/, registered in the order that decides which handler runs.


import {
  Deliverable as DeliverableSchema,
  DocumentRecord,
  Item,
  Label as LabelSchema,
  Member as MemberSchema,
  Part as PartSchema,
  Project as ProjectSchema,
  Tenant as TenantSchema,
  offText,
  clientOrg,
  memberView,
  type Member,
  type Tenant,
  type User,
  unshared,
} from "@1neon/domain";
import { Hono, type Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { asClient } from "./lib/viewer.ts";
import { ConflictError, StoreBusyError, type Row } from "./store/types.ts";
import { REASONS, fail, who, type Env } from "./lib/http.ts";
import { kit, type Deps } from "./lib/kit.ts";
import { declared } from "./lib/declared.ts";
import { fromEdge } from "./lib/edge.ts";
import { heldChange, heldUntil, heldWords } from "./lib/hold.ts";
import { refusals } from "./lib/refusals.ts";
import { AWAY, idle, lastUsed } from "./lib/idle.ts";
import { VaultError } from "./lib/vault.ts";
import { installOutbox } from "./lib/transactions.ts";
import { authRoutes } from "./routes/auth.ts";
import { devMailRoutes } from "./devmail.ts";
import { clockMiddleware, clockRoutes } from "./clock.ts";
import { payMethodRoutes } from "./devpaymethod.ts";
import { signupRoutes } from "./routes/signup.ts";
import { keepRoutes, prospectRoutes } from "./routes/prospects.ts";
import { suspensionRoutes } from "./routes/suspensions.ts";
import { archiveRoutes } from "./routes/archive.ts";
import { QUOTA_SK, accountGuard, prospectGuard, suspensionGuard } from "./lib/guards.ts";
import { commentRoutes } from "./routes/comments.ts";
import { streamRoutes } from "./routes/stream.ts";
import { contactRoutes } from "./routes/contact.ts";
import { checkRoutes } from "./routes/check.ts";
import { chatInboxRoutes, chatRoutes } from "./routes/chat.ts";
import { bugRoutes } from "./routes/bug.ts";
import { feedbackRoutes } from "./routes/feedback.ts";
import { gateRoutes } from "./lib/formgate.ts";
import { requestRoutes } from "./routes/requests.ts";
import { devFileRoutes, docRoutes } from "./routes/docs.ts";
import { pageRoutes } from "./routes/pages.ts";
import { trinRoutes } from "./routes/trin.ts";
import { creditRoutes } from "./routes/credits.ts";
import { exportRoutes } from "./routes/export.ts";
import { factorRoutes } from "./routes/factors.ts";
import { editRoutes, itemRoutes } from "./routes/items.ts";
import { memberRoutes } from "./routes/members.ts";
import { meRoutes } from "./routes/me.ts";
import { mydataRoutes } from "./routes/mydata.ts";
import { securityRoutes } from "./routes/security.ts";
import { notificationRoutes } from "./routes/notifications.ts";
import { orgRoutes } from "./routes/orgs.ts";
import { clientAdminRoutes, clientRoutes } from "./routes/clients.ts";
import { offNow } from "./lib/off.ts";
import { pauseGuard } from "./lib/pause.ts";
import { projectRoutes } from "./routes/projects.ts";
import { workRoutes } from "./routes/work.ts";
import { workspaceRoutes } from "./routes/workspace.ts";
import { calendarRoutes } from "./routes/calendar.ts";
import { billingRoutes, stripeWebhook } from "./routes/billing.ts";
import { contractRoutes } from "./routes/contract.ts";
import { crashRoutes } from "./routes/crash.ts";
import { e164 } from "./sms.ts";


// The app's dependencies; defined beside the route kit, re-exported for existing importers
export type { Deps };


/** Build the API. Order matters: errors, CSRF, public routes, identity, then tenant routes */
export function createApp(d: Deps) {
  const { repo, cfg } = d;
  // Every route says who may use it, or the API does not start (lib/allowed.ts)
  const app = declared(new Hono<Env>().basePath("/1NEON/api"));

  // Notifications ride on the audit trail: from here on, every table write queues the outbox rows for
  // its audit events in the same transaction (see lib/transactions.ts)
  const drainNow = installOutbox(d);
  // Shared services and tenant guards handed to every route module
  const k = kit(d, drainNow);

  // Origin lock: CloudFront adds a secret header to every request, so the API's own AWS address answers
  // nothing. Without it a caller could skip CloudFront and choose the address the rate limits and
  // signature records see. Off until the edge sends the header (ORIGIN_LOCK, infra/modules/api)
  app.use("*", async (c, next) => {
    if (cfg.originLock && !fromEdge(c.req.header("x-origin-verify"), cfg.originSecret)) fail(403, "edge", "Use 1NEON at neon1.tech/1NEON.");
    await next();
  });

  // Known errors keep their status. A version conflict returns the newer record only when the public
  // conflict policy allows that kind of record, and only its schema's fields; anything else (sign-in
  // and security rows above all) answers without it
  const refused = refusals(k);
  app.onError(async (err, c) => {
    if (err instanceof HTTPException) {
      await refused.answered(c, err);
      return refusalFor(c, err.getResponse());
    }
    if (err instanceof ConflictError) {
      // Lost a race for a prospect quota's last place (lib/guards.ts): nothing was saved, and trying
      // again counts afresh
      if (typeof err.current?.SK === "string" && err.current.SK.startsWith(QUOTA_SK)) {
        return c.json({ error: "quota_busy", message: "Another change was saving at the same moment, so this one wasn't saved. Try again." }, 409);
      }
      const current = publicConflict(err.current, viewerOf(c));
      return c.json(current === undefined ? { error: "conflict", message: err.message } : { error: "conflict", message: err.message, current }, 409);
    }
    // An authenticator that can't be checked right now is not a wrong code, and never "no authenticator"
    if (err instanceof VaultError) return c.json({ error: "authenticator_unavailable", message: "Authenticator codes can't be checked right now. Confirm another way, or try again in a few minutes." }, 503);
    // A busy table wrote nothing; say so plainly instead of calling it a conflict
    if (err instanceof StoreBusyError || BUSY_ERRORS.has((err as Error).name)) {
      console.error(JSON.stringify({ level: "warn", message: "store busy", reason: err instanceof StoreBusyError ? err.reason : (err as Error).name }));
      c.header("retry-after", "2");
      return c.json({ error: "busy", message: "1NEON is busy. Nothing was saved. Try again." }, 503);
    }
    // Anything else is logged for us and shown to people as a plain apology. Only the error's name and
    // stack frames are logged: a message can echo what someone sent or what a provider answered.
    // AWS's own messages stay, without the addresses SES puts in them
    const e = err as Error & { $metadata?: unknown };
    console.error(JSON.stringify({ level: "error", message: "unhandled", name: e?.name ?? typeof err, ...(e?.$metadata ? { aws: String(e.message ?? "").replace(/\S+@\S+/g, "[address]").slice(0, 300) } : {}), frames: (e?.stack ?? "").split("\n").slice(1, 9).map((l) => l.trim()) }));
    return c.json({ error: "server_error", message: "Something went wrong on our side. Try again." }, 500);
  });

  // Local dev only: the in-memory file store's upload and download links (S3 links in production)
  devFileRoutes(app, k);

  // Stripe's webhook: public, and checked by Stripe's signature instead of the CSRF header or a sign-in
  const pay = stripeWebhook(app, k);

  // Whether 1NEON is paused and sign-up is open, for the sign-in page, neon1.tech, and the admin console. Ahead of
  // the CSRF layer, whose no-store header would undo its short public cache (routes/clients.ts)
  clientRoutes(app, k);

  // CSRF: every state-changing call must carry a custom header (plus SameSite=Strict cookies)
  app.use("*", async (c, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(c.req.method) && !["1", AWAY].includes(c.req.header("x-1neon") ?? "")) {
      fail(403, "csrf", "Missing request header.");
    }
    await next();
    c.header("cache-control", "no-store");
  });

  // Liveness for checks and deploys; no identity needed
  app.get("/health", (c) => c.json({ ok: true, env: cfg.env, version: (typeof process === "undefined" ? undefined : process.env.APP_VERSION) ?? "dev" }));

  // A page that crashed says so here, before anything asks who is calling
  crashRoutes(app);

  // --- Sign-in (Cognito) -------------------------------------------------
  authRoutes(app, k);

  // --- Sign-up for prospects, public, checked, and rate limited ----------
  signupRoutes(app, k);

  // --- The contact form on neon1.tech, public and rate limited -----------
  contactRoutes(app, k);
  // The human check and email code those forms use, when neon1-verify is set up
  checkRoutes(app, k);

  // --- The report-a-bug form on neon1.tech: the same public gates, plus screenshots ---
  gateRoutes(app, k);
  bugRoutes(app, k);

  // --- The feedback form on neon1.tech: comments, complaints, and concerns, with the bug form's gates and no screenshots ---
  feedbackRoutes(app, k);

  // A text's short link: public, since it only says where to go, and sign-in still guards what's there
  app.get("/go/:code", async (c) => {
    const row = await repo.table.get(`SHORT#${c.req.param("code")}`, "SHORT");
    return typeof row?.path === "string" ? c.json({ path: row.path }) : c.json({ error: "not_found", message: "This link has expired." }, 404);
  });

  // --- Identity: every route below needs a signed-in, invited person ------

  app.use("*", async (c, next) => {
    // The read-only page check sees what super sees; what it may read and that it changes nothing is settled below
    // the routes, in its table and services (inspect.ts)
    if (d.inspector) {
      c.set("who", { user: d.inspector, actor: { userId: d.inspector.id, operator: true, strongSession: true } });
      return next();
    }
    const found = await resolveUser(c);
    if (!found) fail(401, "signed_out", "Sign in to continue.");
    const { user, jti, sub } = found;
    // The operator role comes from configuration, never from the database, so no data edit can grant it
    const operator = cfg.operatorEmails.includes(user.email);
    // Strong means this session proved a passkey, authenticator, or texted code within the step-up
    // window; a failed lookup throws and fails the request rather than granting anything. Locally the
    // seeded flag stands in, unless the caller names a dev session (the browser demo does, to show
    // "Confirm it's you" for real)
    const local = cfg.devAuth && !jti;
    const [session, used] = await Promise.all([local ? undefined : repo.sessionState(jti, user.id), cfg.devAuth || !jti ? undefined : lastUsed(repo, jti)]);
    // Signed out: a copied access cookie stops here too, not when the token runs out. And only a session
    // 1NEON started counts: a token got from Cognito any other way has no record here
    // Answered, not thrown, so a just-renewed cookie goes along and the next request hears the same reason
    const unused = () => c.json({ error: "signed_out_idle", message: "You were signed out because 1NEON hadn't been used for a while. Sign in to continue." }, 401);
    if (session?.idle) return unused();
    if (session?.ended || (!cfg.devAuth && !session?.known)) fail(401, "signed_out", "Sign in to continue.");
    if (!cfg.devAuth && jti && (await idle(repo, c, jti, used))) {
      await repo.endSession(jti, "idle");
      // Cognito's token goes too, and the cookies stay: without them the next request couldn't say why
      await d.auth?.endRenewal(c);
      return unused();
    }
    const strongSession = local ? user.strongAuth || operator : session!.strong;
    // The operator can open every organization, so their session must have proved a passkey or
    // authenticator, or a texted code. Until then: their own account pages, where one is added
    const locked = operator && !local && !session!.provedAt;
    if (!operator) hideOrigins(c);
    if (locked && !/^\/1NEON\/api\/me(\/|$)/.test(c.req.path)) fail(403, "passkey_required", "Confirm it's you with your passkey to go on.");
    c.set("who", { user, actor: { userId: user.id, operator, strongSession }, jti, sub, locked });
    if (heldChange(c.req.method, c.req.path)) {
      const until = await heldUntil(repo, user.id, jti);
      if (until) fail(403, "held", heldWords(until, user.timeZone));
    }
    // Everything a client reads is read as a client (store/seen.ts). Asking Neo is a read too
    if (!operator && (c.req.method === "GET" || c.req.method === "HEAD" || /\/trin$/.test(c.req.path))) return asClient(user.id, cfg.operatorEmails, next);
    await next();
  });

  /** Who is calling: the dev header locally, otherwise the Cognito cookie mapped to our user record */
  async function resolveUser(c: Context): Promise<{ user: User; jti?: string; sub?: string } | undefined> {
    if (cfg.devAuth) {
      const email = c.req.header("x-dev-user")?.toLowerCase();
      if (!email) return undefined;
      const uid = await repo.userIdForEmail(email);
      const user = uid ? await repo.getUser(uid) : undefined;
      // A dev session ID is optional; without one, session strength comes from the seeded flag
      return user && { user, jti: c.req.header("x-dev-session") || undefined };
    }
    const ident = d.auth ? await d.auth.identify(c) : undefined;
    if (!ident) return undefined;
    const uid = await repo.userIdForSubject(ident.sub);
    const user = uid ? await repo.getUser(uid) : undefined;
    return user && { user, jti: ident.jti, sub: ident.sub };
  }

  // Everyone's change counter, and no costly requests (Neo, texts) from prospect-only accounts
  app.use("*", accountGuard(k));

  // --- Dev automation reads the mail its test identities were sent (dev builds only; devmail.ts) ---
  if (process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev") devMailRoutes(app, k);

  // --- The signed-in person: profile, number check, and second steps -------
  meRoutes(app, k);
  factorRoutes(app, k);
  securityRoutes(app, k);
  mydataRoutes(app, k);

  // --- The operator's chat inbox: every organization that wrote ---
  chatInboxRoutes(app, k);


  // --- Operator: organizations and the All clients view --------------------
  orgRoutes(app, k);
  // --- Operator: Clients and Settings in All clients (docs/clients.md) -------
  clientAdminRoutes(app, k);
  // --- Operator: prospects who signed themselves up, and the sign-up switch --
  prospectRoutes(app, k);
  // --- Operator: archive before purge (Delete, Reset, Restore, legal hold) --
  archiveRoutes(app, k);

  // --- Inside one organization ---------------------------------------------

  app.use("/t/:tid/*", loadTenant);
  app.use("/t/:tid", loadTenant);
  // Dev's test clock: a machine session in a test organization runs on that organization's time (clock.ts)
  if (process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev") app.use("/t/:tid/*", clockMiddleware(k));
  // A prospect's own people: the allowlist, a tighter change counter, and nothing while suspended
  app.use("/t/:tid/*", prospectGuard(k));
  app.use("/t/:tid", prospectGuard(k));
  // A suspended organization or account reads only, beyond asking to be recommissioned (lib/guards.ts)
  app.use("/t/:tid/*", suspensionGuard);
  app.use("/t/:tid", suspensionGuard);
  // 1NEON paused as a whole: the same reads-only rule for everyone but neon1 (lib/pause.ts)
  app.use("/t/:tid/*", pauseGuard(k));
  app.use("/t/:tid", pauseGuard(k));

  /** Resolve :tid and the caller's access, or answer 404 for non-members (the operator may enter any) */
  async function loadTenant(c: Context<Env>, next: () => Promise<void>) {
    const tid = c.req.param("tid")!;
    const { actor, user } = who(c);
    const [tenant, member] = await Promise.all([repo.getTenant(tid), repo.getMember(tid, user.id)]);
    const access = member && member.status !== "deactivated" ? member.access : undefined;
    // neon1 enters any organization, except one whose admins removed neon1's access
    if (!tenant || (!access && (!actor.operator || tenant.neon1Out))) {
      // Someone just removed can have the page open, asking again every few seconds; that isn't an outsider
      if (!member) c.set("outside", { tenantId: tenant?.id });
      fail(REASONS.not_member[0], REASONS.not_member[1], REASONS.not_member[2]);
    }
    // Turned off, the organization or this one account: nobody but neon1 opens it
    if (!actor.operator) {
      // Archived ahead of its purge: shut to everyone but super, who can restore it (routes/archive.ts)
      if (tenant.status === "archived") fail(403, "archived", "This organization is archived.");
      if (offNow(tenant.off)) fail(403, "off", offText(tenant.off!, "org"));
      if (offNow(member?.off)) fail(403, "off", offText(member!.off!, "account"));
    }
    // A reset under way takes no writes: one landing between its copy and its clearing would be lost
    if (tenant.resetting && !["GET", "HEAD", "OPTIONS"].includes(c.req.method)) fail(409, "resetting", "This organization is being reset. Try again in a few minutes.");
    c.set("tenant", tenant);
    c.set("access", access);
    c.set("member", access ? member : undefined);
    await next();
  }

  // Tenant routes, in their original order: overview, calendar, notifications, people, projects, items,
  // comments, edit markers, documents
  // Dev's test clock for test organizations; the literal drops it from every other build (clock.ts)
  if (process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev") clockRoutes(app, k);
  // Dev's stand-in for Stripe's save page, so a replay can save a test card (devpaymethod.ts)
  if (process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev") payMethodRoutes(app, k);
  workspaceRoutes(app, k);
  calendarRoutes(app, k);
  notificationRoutes(app, k);
  memberRoutes(app, k);
  projectRoutes(app, k);
  itemRoutes(app, k);
  // Labels, relations, deliverables, parts, triage, archive, and neon1's saved views
  workRoutes(app, k);
  commentRoutes(app, k);
  streamRoutes(app, k);
  // The organization's shared chat with neon1
  chatRoutes(app, k);
  // Suspensions, downgrades, and recommission requests (super's routes sit outside /t/:tid)
  suspensionRoutes(app, k);
  editRoutes(app, k);
  docRoutes(app, k);
  pageRoutes(app, k);
  trinRoutes(app, k);
  creditRoutes(app, k);
  billingRoutes(app, k, pay);
  contractRoutes(app, k);
  // Asking neon1 for an assessment or a call, from any account
  requestRoutes(app, k);
  // A free account's expiry date and its one "keep it"
  keepRoutes(app, k);
  // The admin's export reads Trash, which every other route treats as gone
  exportRoutes(app, k);

  return app;
}


// Phone numbers are read as E.164 by the text rules; re-exported for existing importers
export { e164 };


// AWS SDK error names that mean "throttled or temporarily unavailable", not a failed guard
const BUSY_ERRORS = new Set(["ProvisionedThroughputExceededException", "ThrottlingException", "RequestLimitExceeded", "TransactionInProgressException", "TransactionConflictException", "InternalServerError"]);


// The public conflict policy: the only record kinds whose newer copy may go back to the browser, each
// projected through its own schema so only declared fields leave (zod drops everything else). A new
// kind, or a new field that isn't in the schema, stays private until it's added here on purpose
const CONFLICT_VIEWS: Record<string, { safeParse(v: unknown): { success: boolean; data?: unknown } }> = {
  project: ProjectSchema,
  item: Item,
  label: LabelSchema,
  deliverable: DeliverableSchema,
  part: PartSchema,
  doc: DocumentRecord,
  member: MemberSchema,
  tenant: TenantSchema,
};


/** A signature keeps the network address and browser it came from, as evidence. That is for the organization's admins and
 * neon1, so every answer to anyone else leaves it out, whichever record carries the signature */
function hideOrigins(c: Context<Env>) {
  const json = c.json;
  c.json = ((data: never, ...rest: [never]) => json(c.get("access") === "admin" ? data : withoutOrigins(data) as never, ...rest)) as unknown as typeof c.json;
}

/** A refusal is built where it's thrown, past `c.json`, and one about a stale page carries the record as it now stands */
async function refusalFor(c: Context<Env>, res: Response) {
  const who = c.get("who") as Env["Variables"]["who"] | undefined;
  if (who?.actor.operator || c.get("access") === "admin" || !res.headers.get("content-type")?.includes("json")) return res;
  return new Response(JSON.stringify(withoutOrigins(await res.json())), res);
}

/** `data` with `ip` and `ua` gone from each signature in it, copying only what holds one */
function withoutOrigins(data: unknown): unknown {
  if (Array.isArray(data)) {
    const next = data.map(withoutOrigins);
    return next.some((x, i) => x !== data[i]) ? next : data;
  }
  if (!data || typeof data !== "object" || (Object.getPrototypeOf(data) !== Object.prototype && Object.getPrototypeOf(data) !== null)) return data;
  const signed = "typedName" in data && "consent" in data && "hash" in data;
  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (signed && (key === "ip" || key === "ua")) { changed = true; continue; }
    next[key] = withoutOrigins(value);
    if (next[key] !== value) changed = true;
  }
  return changed ? next : data;
}


/** Who is asking, as the reads see them. A request that failed before sign-in is nobody's */
function viewerOf(c: Context<Env>) {
  const who = c.get("who") as Env["Variables"]["who"] | undefined;
  return { operator: Boolean(who?.actor.operator), admin: c.get("access") === "admin", userId: who?.user.id };
}


/** The newer record for a conflict dialog, or undefined when this kind of row never leaves the API. It shows the
 * viewer no more than the reads do: neon1's tags and holds, other people's notes, and draft invoices stay out */
function publicConflict(row: Row | undefined, viewer: ReturnType<typeof viewerOf>) {
  const view = typeof row?.type === "string" ? CONFLICT_VIEWS[row.type] : undefined;
  if (!view) return undefined;
  const r = view.safeParse(row);
  if (!r.success) return undefined;
  if (row!.type === "tenant") return clientOrg(r.data as Tenant, viewer.operator, viewer.admin);
  if (row!.type === "member") return memberView(r.data as Member, viewer);
  const item = r.data as { kind?: string; status?: string; neverShared?: boolean };
  if (row!.type === "item" && !viewer.operator && unshared({ kind: item.kind ?? "", status: item.status ?? "", neverShared: item.neverShared })) return undefined;
  return r.data;
}
