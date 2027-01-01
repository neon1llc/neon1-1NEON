// apps/api/src/old-records/reads.ts - Every address that reads saved records, asked as each person. What someone could
// see before a release, they still see after it.

import { createApp } from "../app.ts";
import type { Deps } from "../lib/kit.ts";
import { Repo } from "../store/repo.ts";
import { MemoryTable } from "../store/memory.ts";
import type { Data } from "../offline/data.ts";
import type { World } from "./world.ts";

export interface Saved { version: string; at: string; ids: Record<string, string>; routes: string[]; answers: Record<string, Record<string, unknown>>; data: Data }

const PROJECTS = ["approved", "money", "charges", "trashed", "trashedEmpty", "ended", "waiting", "paused", "quickFix", "deletedOrgProject", "resetOrgProject", "freeProject", "freeTrashed"];
const ORGS = ["org", "cardOrg", "deletedOrg", "resetOrg", "freeOrg"];
const ITEMS = ["option", "deposit", "changeAgreed", "purchase", "step", "task", "part", "void", "disputed", "answered", "credited", "settled", "held", "lost", "discounted", "trashedInvoice", "scheduledAnswered"];
type Ids = Record<string, string>;
const orgs = (rest: string) => (ids: Ids) => ORGS.map((o) => `/t/${ids[o]}${rest}`);
const home = (ids: Ids, key: string) => `/t/${ids[key.startsWith("free") ? "freeOrg" : key === "charges" || key === "quickFix" ? "cardOrg" : key.endsWith("OrgProject") ? key.slice(0, -7) : "org"]}/projects/${ids[key]}`;
const projects = (rest: string) => (ids: Ids) => PROJECTS.map((p) => `${home(ids, p)}${rest}`);
const PROJECT_OF: Record<string, string> = { option: "approved", deposit: "approved", changeAgreed: "approved", purchase: "approved", step: "approved", task: "approved", trashedInvoice: "trashed", scheduledAnswered: "charges" };
const items = (rest: string) => (ids: Ids) => ITEMS.map((i) => `${home(ids, PROJECT_OF[i] ?? "money")}/items/${ids[i]}${rest}`);
const at = (...paths: string[]) => () => paths;

/** Every GET route that reads records, with the addresses that try it. The test fails when a new route isn't named here */
export const READS: Record<string, (ids: Ids) => string[]> = {
  "/all/projects": at("/all/projects"), "/archives": at("/archives"), "/chat/inbox": at("/chat/inbox"), "/clients": at("/clients"), "/clients/search": at("/clients/search?q=larch"),
  "/me": at("/me"), "/me/export": at("/me/export"), "/me/security": at("/me/security"), "/platform": at("/platform"), "/prospects": at("/prospects"), "/status": at("/status"), "/suspensions": at("/suspensions"),
  "/t/:tid": orgs(""), "/t/:tid/activity": orgs("/activity"), "/t/:tid/agreement": orgs("/agreement"), "/t/:tid/billing/details": orgs("/billing/details"), "/t/:tid/billing/method": orgs("/billing/method"),
  "/t/:tid/calendar": (ids) => ["2027-01", "2027-02"].flatMap((m) => orgs(`/calendar?month=${m}`)(ids)), "/t/:tid/calendar/feed": orgs("/calendar/feed"), "/t/:tid/chat": orgs("/chat"), "/t/:tid/chat/unread": orgs("/chat/unread"),
  "/t/:tid/docs": orgs("/docs"), "/t/:tid/export/history": orgs("/export/history"), "/t/:tid/export/trash": orgs("/export/trash"), "/t/:tid/insights": orgs("/insights"), "/t/:tid/keep": orgs("/keep"), "/t/:tid/members": orgs("/members"),
  "/t/:tid/notifications": orgs("/notifications"), "/t/:tid/pages": orgs("/pages"), "/t/:tid/projects": orgs("/projects"), "/t/:tid/recommission": orgs("/recommission"), "/t/:tid/requests": orgs("/requests"), "/t/:tid/upcoming": orgs("/upcoming"),
  "/t/:tid/views": orgs("/views"), "/t/:tid/workspace": orgs("/workspace"),
  "/t/:tid/projects/:pid": projects(""), "/t/:tid/projects/:pid/contract": projects("/contract"), "/t/:tid/projects/:pid/dates": projects("/dates"), "/t/:tid/projects/:pid/deliverables": projects("/deliverables"),
  "/t/:tid/projects/:pid/labels": projects("/labels"), "/t/:tid/projects/:pid/pages": projects("/pages"), "/t/:tid/projects/:pid/pages/:pgid": projects("/pages/main"), "/t/:tid/projects/:pid/pages/:pgid/history": projects("/pages/main/history"),
  "/t/:tid/projects/:pid/parts": projects("/parts"), "/t/:tid/projects/:pid/playback": projects("/playback"), "/t/:tid/projects/:pid/progress": projects("/progress"), "/t/:tid/projects/:pid/relations": projects("/relations"), "/t/:tid/projects/:pid/stream": projects("/stream"),
  "/t/:tid/projects/:pid/items/:iid/comments": items("/comments"), "/t/:tid/projects/:pid/items/:iid/relations": items("/relations"),
};
/** These read no saved record, or need a link, a file, or a job the journey doesn't make */
export const NOT_READ = ["/auth/callback", "/auth/login", "/auth/signup", "/calendar.ics", "/check/challenge/:action", "/form-gate/:form", "/go/:code", "/health", "/health/deep", "/orgs/:tid/jobs/:id",
  "/t/:tid/docs/:did/download", "/t/:tid/export/trash/:pid/docs/:did/download", "/t/:tid/pages/:pgid", "/t/:tid/pages/:pgid/history"];
/** Addresses an older version had and this one doesn't: AI credit, which nobody could buy */
export const GONE = ["/me/ai-credit", "/me/credits", "/me/credits/quote"];

/** The GET routes this version has, as its app lists them */
export function routesHere(): string[] {
  const app = createApp({ cfg: { env: "prod", publicUrl: "https://example.invalid", operatorEmails: [], devAuth: false }, repo: new Repo(new MemoryTable()) } as unknown as Deps);
  return [...new Set(app.routes.filter((r) => r.method === "GET").map((r) => r.path.replace("/1NEON/api", "")))].sort();
}

/** What each person is answered, without what this reading itself recorded. An address they are refused is left out */
export async function answersFor(w: World, ids: Ids) {
  const all: Saved["answers"] = {}, began = new Date().toISOString();
  for (const { email } of w.site.data.people.concat({ email: w.site.data.operators[0] ?? "", name: "", what: "" })) {
    if (!w.site.data.accounts.has(email)) continue;
    const out: Record<string, unknown> = all[email] = {};
    for (const path of Object.values(READS).flatMap((of) => of(ids))) {
      const { status, body } = await w.call(email, "GET", path);
      if (status >= 500) throw new Error(`${email} ${path} answered ${status}: ${JSON.stringify(body)}`);
      if (status === 200) out[path] = before(body, began);
    }
  }
  return all;
}

// Rows made while reading (a sign-in, an opened agreement) are this run's, and so is when something was last seen
const before = (x: unknown, began: string): unknown => {
  if (Array.isArray(x)) return x.filter((y) => !(y && typeof y === "object" && ["at", "createdAt", "firstSeen"].some((k) => String((y as Record<string, unknown>)[k] ?? "") >= began))).map((y) => before(y, began));
  if (!x || typeof x !== "object") return typeof x === "string" && x >= began && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z$/.test(x) ? "while reading" : x;
  return Object.fromEntries(Object.entries(x).filter(([k]) => !["rev", "serverTime", "text"].includes(k) || k === "text" && String((x as Record<string, unknown>)[k]).length < 5000).map(([k, v]) => [k, before(v, began)]));
};
