// apps/api/src/lib/http.ts - Request plumbing every route shares: per-request values, JSON errors,
// body parsing, permission checks, and small pure helpers.


import { DEFAULT_DEPOSIT_PERCENT, alignPrice, can, itemFields, type AccessLevel, type Action, type Actor, type Item, type Member, type Tenant, type User } from "@1neon/domain";
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { say } from "./invalid.ts";
import { timeNow } from "./time.ts";


/** The signed-in person and the actor that permission checks use */
export interface Who { locked?: boolean;
  user: User;
  actor: Actor;
  // The sign-in session, for marking it strong after a passkey or authenticator check
  jti?: string;
  // The Cognito subject, the account id every neon1 product shares (AI credit is kept under it); absent in local dev
  sub?: string;
}


// Per-request values set by middleware: who is calling, and the tenant a /t/:tid route resolved
export type Env = { Variables: { who: Who; tenant: Tenant; access: AccessLevel | undefined; member: Member | undefined;
  // Set when someone is turned away from an organization they don't belong to; no ID when it doesn't exist
  outside?: { tenantId?: string };
  // Set by a read that is recorded each time, so it's never answered with "unchanged" (lib/unchanged.ts)
  everyTime?: true;
  // Set when a page only neon1 has answers as if it didn't exist
  hidden?: true } };


// Timestamps are ISO strings in UTC, as the schemas expect
export const now = () => timeNow().toISOString();


/** The time a request's date rules go by: real time, except a test organization's own clock on dev (clock.ts) */
export const nowFor = (_c: Context<Env>) => timeNow();


/** Stop the request with a JSON error the web app can show as written. `cause` lets lib/refusals.ts tell which it was */
export function fail(status: 400 | 401 | 402 | 403 | 404 | 409 | 410 | 412 | 413 | 415 | 428 | 429 | 502 | 503, error: string, message: string, current?: unknown, detail?: unknown): never {
  throw new HTTPException(status, { res: Response.json({ error, message, current, detail }, { status }), cause: error });
}


/** Parse and validate a JSON body; a failure says in plain words what to fix (lib/invalid.ts), with the schema's own wording where it has one */
export async function body<S extends z.ZodType>(c: Context, schema: S): Promise<z.infer<S>> {
  const raw = await c.req.json().catch(() => fail(400, "bad_json", "The request body isn't valid JSON."));
  const r = schema.safeParse(raw, { error: say });
  if (!r.success) fail(400, "invalid", [...new Set(r.error.issues.map((i) => i.message))].join(" "));
  return r.data;
}


// Status and wording for each permission refusal from can()
export const REASONS = {
  not_member: [404, "not_found", "That organization doesn't exist, or you don't have access to it."],
  forbidden: [403, "forbidden", "Your access level doesn't allow that."],
  strong_auth_required: [403, "strong_auth_required", "Confirm it's you with your passkey, authenticator app, or a texted code (or set one up on your profile), then try again."],
  read_only_view: [403, "read_only", "All clients is read only. Open the organization to make changes."],
  not_decider: [403, "not_decider", "Only someone named to approve on this project can. An admin can name them under People."],
  decider_admin_only: [403, "decider_admin_only", "Only an admin of this organization can change who approves."],
} as const;


/** Turn a permission refusal into the matching HTTP error */
export function check(d: ReturnType<typeof can>) {
  if (!d.ok) {
    const [status, error, message] = REASONS[d.reason];
    fail(status, error, message);
  }
}


// --- Caller shorthands (valid once the identity middleware has run) ----------

// The caller set by the identity middleware
export const who = (c: Context<Env>) => c.get("who");
// Shorthand for a permission check inside a tenant route
export const need = (c: Context<Env>, action: Action) => check(can(who(c).actor, action, c.get("access")));
// Who to record in updatedBy and the audit log
export const actorId = (c: Context<Env>) => who(c).user.id;


// --- Pure helpers --------------------------------------------------------------

/** Validate kind-specific fields; kinds without a schema keep free-form fields */
export function validateFields(kind: Item["kind"], fields: Record<string, unknown>, stampDeposit = true) {
  const schema = itemFields[kind];
  if (!schema) return fields;
  const r = schema.safeParse(fields);
  if (!r.success) fail(400, "invalid", r.error.issues.map((i) => `fields.${i.path.join(".")}: ${i.message}`).join("; "));
  // An estimate's written cost and hours always follow its numbers, however the form was filled in
  // A new option states its deposit share, so a later change to the default never changes it; so does
  // one whose share is edited (blank means the default). An older option edited otherwise keeps the
  // earlier default (DEPOSIT_PERCENT) it was issued with
  if (kind === "option" && stampDeposit) {
    const f = r.data as Record<string, unknown>;
    return alignPrice({ ...f, depositPercent: typeof f.depositPercent === "number" ? f.depositPercent : DEFAULT_DEPOSIT_PERCENT }) as Record<string, unknown>;
  }
  return (kind === "option" ? alignPrice(r.data as Record<string, unknown>) : r.data) as Record<string, unknown>;
}


// Board and list order
export const byRank = (a: { rank: string }, b: { rank: string }) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0);


/** Drop undefined values so a partial update never blanks a field */
export function defined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}


/** Readable item kind for audit summaries, such as "file request" */
export function label(kind: Item["kind"]) {
  return kind.replace("_", " ");
}


// DynamoDB's limit on writes in one transaction
export const MAX_TRANSACTION = 100;
