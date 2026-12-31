// apps/api/src/signup.test.ts - Prospect sign-up end to end on the in-memory stack: the form's guards
// and counters, the prospect made only once the code is proved, the prospect allowlist and quotas,
// costly features refused, neon1's review queue (promote, suspend, delete), the unconfirmed sign-up
// sweep, and the quiet-prospect emails and deletion.
import { beforeEach, describe, expect, it } from "vitest";
import { PROSPECT_LIMITS, type User } from "@1neon/domain";
import { createApp } from "./app.ts";
import { signupGuard } from "./lib/guard.ts";
import { claimSignup, SIGNUP_PK } from "./lib/claim-signup.ts";
import { SIGNUP_LIMITS, sweepSignups } from "./routes/signup.ts";
import { WRITE_LIMITS } from "./lib/guards.ts";
import { sweepRequests } from "./routes/requests.ts";
import { sweepOutlineNudges } from "./routes/nudges.ts";
import { PURGE_DRAIN_MS, PURGE_PK, PurgeIncomplete, finishPurge, finishPurges, purgeProspect, startPurge, sweepQuietProspects } from "./routes/prospects.ts";
import { CognitoDirectory, MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { forgetPause } from "./lib/pause.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { ConflictError } from "./store/types.ts";
import type { Config } from "./config.ts";


const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let mailer: MemoryMailer;
let directory: MemoryDirectory;
let storage: MemoryStorage;
let cfg: Config;

beforeEach(async () => {
  forgetPause();
  mailer = new MemoryMailer();
  directory = new MemoryDirectory();
  storage = new MemoryStorage();
  repo = new Repo(new MemoryTable());
  cfg = { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true, signup: true };
  app = createApp({ cfg, repo, directory, mailer, storage });
  // neon1's operator, who joins every prospect organization
  const ts = new Date().toISOString();
  const op: User = { id: "u_op", email: OP, name: "Pradeep", title: "", phone: "", operator: false, strongAuth: true, theme: "awake", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u_op" };
  await repo.createUser(op);
});

const form = { email: "dana@example.com", name: "Dana Kim", kind: "small", org: "Kim Dental", link: "kimdental.com", terms: true, elapsed: 8000 };
const signup = (b: unknown, ip = "203.0.113.7") =>
  app.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": ip, "cloudfront-viewer-address": `${ip}:443` }, body: JSON.stringify(b) });
const as = (email: string, path: string, method = "GET", b?: unknown, ip?: string) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email, ...(ip ? { "x-forwarded-for": ip, "cloudfront-viewer-address": `${ip}:443` } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) });

/** Sign up and prove the code: the prospect's user ID and organization */
async function prospect(email = form.email) {
  expect((await signup({ ...form, email })).status).toBe(200);
  const uid = await claimSignup({ repo, cfg }, email);
  expect(uid).toBeTruthy();
  const tid = (await repo.membershipsOf(uid!))[0]!.tenantId;
  return { uid: uid!, tid, tenant: (await repo.getTenant(tid))! };
}


describe("the sign-up form", () => {
  it("says whether it's open, with the terms edition", async () => {
    const r = await (await app.request("/1NEON/api/auth/signup")).json() as unknown;
    expect(r).toMatchObject({ open: true, terms: expect.any(String) });
  });

  it("makes only a pending row and a sign-in account before the code is proved", async () => {
    expect((await signup(form)).status).toBe(200);
    expect(await repo.userIdForEmail(form.email)).toBeUndefined();
    expect(directory.users.has(form.email)).toBe(true);
    const row = await repo.table.get(SIGNUP_PK, form.email);
    expect(row).toMatchObject({ name: "Dana Kim", org: "Kim Dental", made: true });
    // The address is kept only as a hash
    expect(JSON.stringify(row)).not.toContain("203.0.113.7");
  });

  it("keeps each network's answers for an address, and uses those of the one that confirms it", async () => {
    await signup(form, "203.0.113.7");
    await signup({ ...form, org: "Not Kim Dental" }, "198.51.100.9");
    const hers = (await repo.table.get(SIGNUP_PK, form.email))!.others as { from: string }[];
    expect(hers).toHaveLength(1);
    const uid = await claimSignup({ repo, cfg }, form.email, hers[0]!.from);
    expect((await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!.name).toBe("Kim Dental");
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
  });

  it("keeps both when two are sent at the same moment", async () => {
    // Making the sign-in account takes a moment, as it does for real
    const ensure = directory.ensureUser.bind(directory);
    directory.ensureUser = async (email) => { const made = await ensure(email); await new Promise((r) => setTimeout(r, 20)); return made; };
    await Promise.all([signup(form, "203.0.113.7"), signup({ ...form, org: "Not Kim Dental" }, "198.51.100.9")]);
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    expect([row, ...(row.others as { org: string }[])].map((r) => r.org).sort()).toEqual(["Kim Dental", "Not Kim Dental"]);
    expect(row.made).toBe(true);
  });

  it("uses the newest answers when the code comes from a network that never signed up, and never a stale one's", async () => {
    await signup(form, "203.0.113.7");
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600_000).toISOString() }, guard: { always: true } }]);
    await signup({ ...form, org: "Kim Dental Group" }, "198.51.100.9");
    expect((await repo.table.get(SIGNUP_PK, form.email))!.others).toBeUndefined();
    const uid = await claimSignup({ repo, cfg }, form.email, String(row.from));
    expect((await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!.name).toBe("Kim Dental Group");
  });

  it("does nothing for a filled hidden field or a form filled too fast", async () => {
    expect((await signup({ ...form, website: "spam.example" })).status).toBe(200);
    expect((await signup({ ...form, elapsed: SIGNUP_LIMITS.minFillMs - 1 })).status).toBe(200);
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
    expect(directory.users.size).toBe(0);
  });

  it("needs the terms accepted", async () => {
    expect((await signup({ ...form, terms: false })).status).toBe(400);
  });

  it("takes where the business is based and a link as optional, and keeps them on the organization", async () => {
    expect((await signup({ ...form, email: "d@example.com", link: "" }, "198.51.100.10")).status).toBe(200);
    expect((await signup({ ...form, link: "javascript:alert(1)" })).status).toBe(400);
    expect((await signup({ ...form, link: "", place: "Troy, NY" })).status).toBe(200);
    const { tenant } = await prospect("b@example.com");
    expect(tenant).toMatchObject({ link: "https://kimdental.com/" });
    const p2 = await signup({ ...form, email: "c@example.com", link: "", place: "Troy, NY" }, "198.51.100.9");
    expect(p2.status).toBe(200);
    expect((await claimSignup({ repo, cfg }, "c@example.com"))).toBeTruthy();
  });

  it("keeps how they found neon1, if they said, and refuses an answer not on the list", async () => {
    expect((await signup({ ...form, email: "f@example.com", found: "billboard" }, "198.51.100.11")).status).toBe(400);
    expect((await signup({ ...form, email: "f@example.com", found: "linkedin" }, "198.51.100.11")).status).toBe(200);
    const uid = await claimSignup({ repo, cfg }, "f@example.com");
    const tenant = (await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!;
    expect(tenant.prospect?.found).toBe("linkedin");
    const { tenant: plain } = await prospect("g@example.com");
    expect(plain.prospect?.found).toBeUndefined();
  });

  it("checks each field and answers field by field, before any counter moves", async () => {
    const r = await signup({ ...form, email: "nope", name: "D4na", kind: "other", kindOther: "", found: "other", foundOther: "" });
    expect(r.status).toBe(400);
    const b = await r.json() as { error: string; current: { fields: Record<string, string> } };
    expect(b.error).toBe("check_fields");
    expect(Object.keys(b.current.fields).sort()).toEqual(["email", "foundOther", "kindOther", "name"]);
    expect(b.current.fields.name).toMatch(/numbers/);
    // Six tries with mistakes, then a clean one, all from one address: the hourly cap (3) was never touched
    for (let i = 0; i < 6; i++) expect((await signup({ ...form, name: "x" })).status).toBe(400);
    expect((await signup(form)).status).toBe(200);
  });

  it("needs an organization's name except from an individual, whose account is named for them", async () => {
    const r = await signup({ ...form, org: "" });
    expect(((await r.json()) as { current: { fields: Record<string, string> } }).current.fields.org).toMatch(/organization's name/);
    expect((await signup({ ...form, email: "solo@example.com", kind: "individual", org: "", oneName: true, name: "Madonna" }, "198.51.100.12")).status).toBe(200);
    const uid = await claimSignup({ repo, cfg }, "solo@example.com");
    const tenant = (await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!;
    expect(tenant.name).toBe("Madonna");
    expect(tenant.prospect).toMatchObject({ kind: "individual" });
  });

  it("lets \"Something else\" leave the organization's name out, and names that account for them", async () => {
    expect((await signup({ ...form, email: "club@example.com", kind: "other", kindOther: "A chess club", org: "" }, "198.51.100.14")).status).toBe(200);
    const uid = await claimSignup({ repo, cfg }, "club@example.com");
    const tenant = (await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!;
    expect(tenant.name).toBe("Dana Kim");
    expect(tenant.prospect).toMatchObject({ kind: "other", kindOther: "A chess club" });
  });

  it("keeps their own words for Something else and Somewhere else, and refuses rude or junk answers", async () => {
    const bad = await signup({ ...form, org: "fuck off", kind: "other", kindOther: "asdf" });
    expect(((await bad.json()) as { current: { fields: Record<string, string> } }).current.fields).toMatchObject({ org: expect.stringMatching(/reword/i), kindOther: expect.stringMatching(/real answer/) });
    expect((await signup({ ...form, email: "h@example.com", kind: "other", kindOther: "A family office", found: "other", foundOther: "A podcast" }, "198.51.100.13")).status).toBe(200);
    const uid = await claimSignup({ repo, cfg }, "h@example.com");
    const tenant = (await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!;
    expect(tenant.prospect).toMatchObject({ kind: "other", kindOther: "A family office", found: "other", foundOther: "A podcast" });
  });

  it("with the outside checks, refuses throwaway mailboxes and domains that take no mail, and takes any link and place", async () => {
    app = createApp({ cfg, repo, directory, mailer, storage, vetting: {
      mailDomain: async (d) => (d === "nomail.example" ? "no_mail" : "ok"),
      disposable: async (e) => e.endsWith("@mailinator.com"),
      place: async (city, st) => (city.toLowerCase() === "albany" && st === "NY" ? "Albany" : undefined),
    } });
    const fields = async (b: unknown) => ((await (await signup(b)).json()) as { current?: { fields: Record<string, string> } }).current?.fields;
    expect((await fields({ ...form, email: "a@mailinator.com" }))?.email).toMatch(/Temporary/);
    expect((await fields({ ...form, email: "a@nomail.example" }))?.email).toMatch(/doesn't receive email/);
    // A link is never visited, and a town the list doesn't know is kept as typed
    expect((await fields({ ...form, link: "brand-new-site.example" }))?.link).toBeUndefined();
    expect((await fields({ ...form, place: "Gotham, NY" }))?.place).toBeUndefined();
    expect((await fields({ ...form, place: "Toronto, Canada" }))?.place).toBeUndefined();
    expect((await signup({ ...form, email: "p@example.com", place: "albany, ny" }, "198.51.100.14")).status).toBe(200);
    const uid = await claimSignup({ repo, cfg }, "p@example.com");
    expect((await repo.getTenant((await repo.membershipsOf(uid!))[0]!.tenantId))!.place).toBe("Albany, NY");
  });

  it("lets the prospect's admin change the place and link without confirming it's them", async () => {
    const { tid, tenant } = await prospect("e@example.com");
    const put = (b: unknown) => as("e@example.com", `/t/${tid}/profile`, "PUT", b);
    expect((await put({ version: tenant.version, place: "", link: "bad link" })).status).toBe(400);
    const r = await put({ version: tenant.version, place: "Schenectady, NY", link: "" });
    expect(r.status).toBe(200);
    const after = (await repo.getTenant(tid))!;
    expect(after.place).toBe("Schenectady, NY");
    expect(after.link).toBeUndefined();
  });

  it("caps sign-ups per address, per email, and per day", async () => {
    for (let i = 0; i < SIGNUP_LIMITS.perAddressHourly; i++) expect((await signup({ ...form, email: `p${i}@example.com` })).status).toBe(200);
    expect((await signup({ ...form, email: "late@example.com" })).status).toBe(429);
    // One email gets a few codes a day, whatever address asks
    for (let i = 0; i < SIGNUP_LIMITS.perEmailDaily; i++) expect((await signup(form, `198.51.100.${i}`)).status).toBe(200);
    expect((await signup(form, "198.51.100.200")).status).toBe(429);
  });

  it("stops at the daily total", async () => {
    let refused = 0;
    for (let i = 0; i < SIGNUP_LIMITS.daily + 2; i++) if ((await signup({ ...form, email: `d${i}@example.com` }, `192.0.2.${i}`)).status === 503) refused++;
    expect(refused).toBe(2);
  });

  it("is shut when configuration says so, or when neon1 pauses it", async () => {
    cfg.signup = false;
    expect((await signup(form)).status).toBe(503);
    cfg.signup = true;
    await repo.table.write([{ put: { PK: "CONFIG", SK: "SIGNUP", paused: true }, guard: { always: true } }]);
    expect((await signup(form)).status).toBe(503);
  });

  it("refuses a deployed sign-up with no bot check, and one the check fails", async () => {
    const deployed = createApp({ cfg: { ...cfg, env: "prod" }, repo, directory, mailer, storage });
    const post = (a: typeof deployed, b: unknown) => a.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify(b) });
    expect((await post(deployed, form)).status).toBe(503);
    const checked = createApp({ cfg: { ...cfg, env: "prod" }, repo, directory, mailer, storage, humanCheck: { verify: async (t) => t === "good" } });
    expect((await post(checked, { ...form, check: "bad" })).status).toBe(400);
    expect((await post(checked, { ...form, check: "good" })).status).toBe(200);
  });

  it("answers the same for an email that already joined an organization, and makes nothing new", async () => {
    // neon1's operator joins the first free account
    await prospect("first@example.com");
    const start = async () => ({ next: { step: "code" } });
    const signedIn = createApp({ cfg, repo, directory, mailer, storage, auth: { start } as never });
    const answer = async (email: string) => {
      const r = await signedIn.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": "203.0.113.7" }, body: JSON.stringify({ ...form, email }) });
      return [r.status, await r.text(), Object.fromEntries(r.headers)];
    };
    expect(await answer(OP)).toEqual(await answer("nobody-yet@example.com"));
    expect(await repo.table.get(SIGNUP_PK, OP)).toBeUndefined();
    expect(await claimSignup({ repo, cfg }, OP)).toBeUndefined();
  });

  it("in dev, takes neon1 addresses only", async () => {
    const dev = createApp({ cfg: { ...cfg, env: "dev" }, repo, directory, mailer, storage, humanCheck: { verify: async () => true } });
    const post = (b: unknown) => dev.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify(b) });
    expect((await post(form)).status).toBe(403);
    expect((await post({ ...form, email: "test+p1@neon1.tech" })).status).toBe(200);
  });
});


describe("the prospect, once the code is proved", () => {
  it("gets a prospect organization with neon1 in it, and Pradeep hears about it", async () => {
    const { tenant, uid } = await prospect();
    expect(tenant.clientId).toMatch(/^NP-\d{4}$/);
    expect(tenant.slug).toMatch(/^kim-dental-[0-9a-f]{6}$/);
    expect(tenant.prospect).toMatchObject({ terms: expect.any(String) });
    const members = await repo.listMembers(tenant.id);
    expect(members.map((m) => [m.email, m.access, m.status]).sort()).toEqual([[form.email, "admin", "joined"], [OP, "admin", "joined"]]);
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
    const audit = await repo.table.query(`T#${tenant.id}#AUDIT`);
    expect(audit.find((a) => a.action === "prospect.signedup")).toMatchObject({ actorId: uid });
    expect(mailer.sent.some((m) => m.to === OP)).toBe(true);
  });

  it("isn't made from a sign-up older than a day", async () => {
    await signup(form);
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600 * 1000).toISOString() }, guard: { always: true } }]);
    expect(await claimSignup({ repo, cfg }, form.email)).toBeUndefined();
  });

  it("may add projects, items, comments, and files, within the quotas", async () => {
    const { tid } = await prospect();
    for (let i = 0; i < PROSPECT_LIMITS.projects; i++) expect((await as(form.email, `/t/${tid}/projects`, "POST", { name: `Need ${i}` })).status).toBe(201);
    expect((await as(form.email, `/t/${tid}/projects`, "POST", { name: "One too many" })).status).toBe(409);
    const pid = ((await (await as(form.email, `/t/${tid}/projects`)).json()) as { id: string }[] | { projects: { id: string }[] });
    const first = Array.isArray(pid) ? pid[0]!.id : pid.projects[0]!.id;
    expect((await as(form.email, `/t/${tid}/projects/${first}/items`, "POST", { kind: "request", layer: "needs", title: "Orders come in by email" })).status).toBe(201);
    // Files: allowed kinds and sizes only
    expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: "plan.pdf", contentType: "application/pdf", size: 1000, layer: "needs" })).status).toBe(201);
    expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: "tool.exe", contentType: "application/octet-stream", size: 1000, layer: "needs" })).status).toBe(400);
    expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: "big.pdf", contentType: "application/pdf", size: PROSPECT_LIMITS.fileBytes + 1, layer: "needs" })).status).toBe(400);
  });

  it("caps the number of files", async () => {
    const { tid } = await prospect();
    for (let i = 0; i < PROSPECT_LIMITS.files; i++) expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: `f${i}.png`, contentType: "image/png", size: 1000, layer: "needs" })).status).toBe(201);
    expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: "more.png", contentType: "image/png", size: 1000, layer: "needs" })).status).toBe(409);
  });

  it("can't invite, change settings, or use texts", async () => {
    const { tid } = await prospect();
    expect((await as(form.email, `/t/${tid}/members/invite`, "POST", { people: [{ email: "x@example.com", access: "viewer" }] })).status).toBe(403);
    expect((await as(form.email, `/t/${tid}/stages`, "PUT", { stages: [] })).status).toBe(403);
    expect((await as(form.email, `/t/${tid}/agreement/sign`, "POST", {})).status).toBe(403);
    expect((await as(form.email, "/me/phone/verify", "POST", {})).status).toBe(403);
  });

  it("pauses a prospect who makes too many changes in an hour", async () => {
    const { tid } = await prospect();
    let last = 0;
    for (let i = 0; i <= WRITE_LIMITS.prospect.hourly; i++) last = (await as(form.email, `/t/${tid}/notifications/read-all`, "POST", {})).status;
    expect(last).toBe(429);
  });

  it("leaves neon1 unlimited inside the prospect organization", async () => {
    const { tid } = await prospect();
    for (let i = 0; i < PROSPECT_LIMITS.projects + 1; i++) expect((await as(OP, `/t/${tid}/projects`, "POST", { name: `Option ${i}` })).status).toBe(201);
  });
});


describe("neon1's review queue", () => {
  it("lists prospects for neon1 only", async () => {
    await prospect();
    const r = (await (await as(OP, "/prospects")).json()) as { prospects: unknown[] };
    expect(r.prospects).toHaveLength(1);
    expect(r.prospects[0]).toMatchObject({ name: "Kim Dental", people: [{ email: form.email }] });
    expect((await as(form.email, "/prospects")).status).toBe(403);
  });

  it("promotes a prospect to a client, lifting the limits", async () => {
    const { tid } = await prospect();
    const r = await as(OP, `/prospects/${tid}/promote`, "POST", {});
    expect(r.status).toBe(200);
    const t = (await repo.getTenant(tid))!;
    expect(t.clientId).toMatch(/^N1-\d{4}$/);
    expect(t.prospect).toBeUndefined();
    // neon1's record keeps both account numbers; the client's activity names the change without them
    const said = async (email: string) => ((await (await as(email, `/t/${tid}/activity`)).json()) as { action: string; summary: string }[]).find((e) => e.action === "prospect.promoted")!.summary;
    expect(await said(OP)).toMatch(/became a client \(NP-\d+ → N1-\d+\)$/);
    expect(await said(form.email)).toMatch(/became a client$/);
    for (let i = 0; i < PROSPECT_LIMITS.projects + 1; i++) expect((await as(form.email, `/t/${tid}/projects`, "POST", { name: `Need ${i}` })).status).toBe(201);
  });

  it("suspends and resumes a prospect", async () => {
    const { tid } = await prospect();
    expect((await as(OP, `/prospects/${tid}/suspend`, "POST", { note: "Paused while we talk." })).status).toBe(200);
    // Suspended reads only (Pradeep, 2026-11-27): its people still sign in and see the banner's note
    expect((await as(form.email, `/t/${tid}/projects`)).status).toBe(200);
    const refused = await as(form.email, `/t/${tid}/projects`, "POST", { name: "New", template: "blank" });
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { message: string }).message).toBe("Paused while we talk.");
    expect((await as(OP, `/prospects/${tid}/resume`, "POST", {})).status).toBe(200);
    expect((await as(form.email, `/t/${tid}/projects`, "POST", { name: "New", template: "blank" })).status).toBe(201);
  });

  it("deletes a prospect only when its name is typed, and never a client", async () => {
    const { tid, uid } = await prospect();
    expect((await as(OP, `/prospects/${tid}/delete`, "POST", { confirm: "wrong" })).status).toBe(400);
    // Shut out at once; the rest goes once requests already under way have finished
    expect((await as(OP, `/prospects/${tid}/delete`, "POST", { confirm: "Kim Dental" })).status).toBe(202);
    expect((await as(form.email, `/t/${tid}/projects`)).status).toBe(403);
    expect(await repo.getTenant(tid)).toBeTruthy();
    expect(await finishPurges({ repo, d: { mailer, storage, directory } as never, cfg }, { at: afterDrain() })).toMatchObject({ deleted: 1 });
    expect(await repo.getTenant(tid)).toBeUndefined();
    expect(await repo.getUser(uid)).toBeUndefined();
    expect(await repo.userIdForEmail(form.email)).toBeUndefined();
    expect(directory.users.has(form.email)).toBe(false);
    // The operator's own account stays
    expect(await repo.userIdForEmail(OP)).toBe("u_op");
  });

  it("refuses to purge a client", async () => {
    const { tid } = await prospect();
    await as(OP, `/prospects/${tid}/promote`, "POST", {});
    await expect(purgeProspect({ repo, d: { storage, directory } as never, cfg }, tid)).rejects.toThrow();
  });

  it("pauses and reopens sign-up", async () => {
    expect((await as(OP, "/signup", "PUT", { paused: true })).status).toBe(200);
    expect((await signup(form)).status).toBe(503);
    expect((await as(OP, "/signup", "PUT", { paused: false })).status).toBe(200);
    expect((await signup(form)).status).toBe(200);
  });
});


/** A moment after every request and upload link that began before a deletion has run out */
const afterDrain = (from = Date.now()) => new Date(from + PURGE_DRAIN_MS + 1000);


/** A prospect with a general file and a trashed project holding a file of its own */
async function withTrashedFile() {
  const p = await prospect();
  await as(form.email, `/t/${p.tid}/docs`, "POST", { name: "general.pdf", contentType: "application/pdf", size: 1000, layer: "needs" });
  const proj = (await (await as(form.email, `/t/${p.tid}/projects`, "POST", { name: "Old idea" })).json()) as { id: string };
  expect((await as(form.email, `/t/${p.tid}/docs`, "POST", { name: "kept.pdf", contentType: "application/pdf", size: 1000, layer: "needs", projectId: proj.id })).status).toBe(201);
  const row = (await repo.table.get(`T#${p.tid}`, `PROJ#${proj.id}`))!;
  await repo.table.write([{ put: { ...row, deletedAt: new Date().toISOString(), archived: true }, guard: { always: true } }]);
  const keys = [...(await repo.listDocs(p.tid, undefined)), ...(await repo.listDocs(p.tid, proj.id))].map((x) => x.key);
  for (const key of keys) storage.files.set(key, { type: "application/pdf", bytes: new Uint8Array(1000) });
  return { ...p, pid: proj.id, keys };
}


describe("deleting a free account", () => {
  const kit = () => ({ repo, d: { mailer, storage, directory } as never, cfg });

  it("reaches trashed projects: their rows and their files go too, and a receipt stays", async () => {
    const { tid, pid, keys } = await withTrashedFile();
    expect(keys).toHaveLength(2);
    await purgeProspect(kit(), tid);
    await finishPurge(kit(), tid, afterDrain());
    for (const key of keys) expect(storage.files.has(key)).toBe(false);
    expect(await repo.table.query(`T#${tid}#P#${pid}`)).toHaveLength(0);
    expect(await repo.table.query(`T#${tid}`)).toHaveLength(0);
    expect(await repo.table.get("DELETED", tid)).toMatchObject({ files: 2, accounts: 1 });
    // The job row goes with the receipt
    expect(await repo.table.get(PURGE_PK, tid)).toBeUndefined();
  });

  it("removes the chat with neon1 and leaves other chats alone", async () => {
    const { tid } = await withTrashedFile();
    const chat = `CHAT#${tid}`;
    for (const sk of ["META", "MSG#1", "SEEN#u", "BLOCK#u", "LAST#u"]) await repo.table.write([{ put: { PK: chat, SK: sk }, guard: { always: true } }]);
    await repo.table.write([{ put: { PK: "CHAT#another", SK: "META" }, guard: { always: true } }]);
    await purgeProspect(kit(), tid);
    await finishPurge(kit(), tid, afterDrain());
    expect(await repo.table.get("DELETED", tid)).toBeDefined();
    expect(await repo.table.query(chat)).toEqual([]);
    expect(await repo.table.query("CHAT#another")).toHaveLength(1);
  });

  it("counts a trashed project's files toward the storage limit", async () => {
    const { tid } = await withTrashedFile();
    for (let i = 2; i < PROSPECT_LIMITS.files; i++) expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: `f${i}.png`, contentType: "image/png", size: 1000, layer: "needs" })).status).toBe(201);
    expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: "more.png", contentType: "image/png", size: 1000, layer: "needs" })).status).toBe(409);
  });

  it("removes nothing until requests already under way have run out", async () => {
    const { tid, keys } = await withTrashedFile();
    expect(await purgeProspect(kit(), tid)).toMatchObject({ deleted: false, pending: expect.any(String) });
    expect(await finishPurge(kit(), tid, new Date(Date.now() + PURGE_DRAIN_MS - 5000))).toMatchObject({ deleted: false, pending: expect.any(String) });
    for (const key of keys) expect(storage.files.has(key)).toBe(true);
    expect((await repo.getTenant(tid))!.prospect!.deletingAt).toBeTruthy();
    expect((await as(form.email, `/t/${tid}/projects`)).status).toBe(403);
  });

  it("also removes what a request already under way wrote after the mark", async () => {
    const { tid, pid } = await withTrashedFile();
    await startPurge(kit(), tid);
    // A request that read the organization just before the mark lands its writes during the wait: a
    // file in a new project, and the project itself
    const ts = new Date().toISOString();
    const late = { tenantId: tid, id: "p_late", key: "LATE-1", name: "Late", template: "blank", stageId: "s", stageEnteredAt: ts, health: "not_started", rank: "m", people: [], flags: [], archived: false, version: 1, createdAt: ts, updatedAt: ts, updatedBy: "x" };
    await repo.table.write([{ put: { PK: `T#${tid}`, SK: "PROJ#p_late", type: "project", ...late }, guard: { create: true } }]);
    const doc = (await repo.listDocs(tid, pid))[0]!;
    const key = doc.key.replace(doc.id, "d_late").replace(pid, "p_late");
    await repo.table.write([{ put: { PK: `T#${tid}#P#p_late`, SK: "DOC#d_late", type: "doc", ...doc, id: "d_late", projectId: "p_late", key }, guard: { create: true } }]);
    storage.files.set(key, { type: "application/pdf", bytes: new Uint8Array(10) });
    expect(await finishPurge(kit(), tid, afterDrain())).toEqual({ deleted: true });
    expect(storage.files.has(key)).toBe(false);
    expect(await repo.table.query(`T#${tid}#P#p_late`)).toHaveLength(0);
  });

  it("keeps its inventory until every step is checked, so a pass cut short still finds every partition", async () => {
    const { tid, pid, keys } = await withTrashedFile();
    await startPurge(kit(), tid);
    const remove = storage.remove.bind(storage);
    storage.remove = async (key: string) => { if (key === keys[1]) throw new Error("SlowDown"); return remove(key); };
    await expect(finishPurge(kit(), tid, afterDrain())).rejects.toBeInstanceOf(PurgeIncomplete);
    const job = (await repo.table.get(PURGE_PK, tid))!;
    expect((job.inventory as { pks: string[] }).pks).toContain(`T#${tid}#P#${pid}`);
    // The pass was cut short after the project's own record went: its partition can no longer be found
    // from the organization's records, only from the inventory
    await repo.table.write([{ delete: { PK: `T#${tid}`, SK: `PROJ#${pid}` } }]);
    expect((await repo.listProjectsWithTrash(tid)).map((p) => p.id)).not.toContain(pid);
    storage.remove = remove;
    expect(await finishPurge(kit(), tid, afterDrain())).toEqual({ deleted: true });
    expect(await repo.table.query(`T#${tid}#P#${pid}`)).toHaveLength(0);
    for (const key of keys) expect(storage.files.has(key)).toBe(false);
    expect(await repo.table.get(PURGE_PK, tid)).toBeUndefined();
  });

  it("removes files in batches, saving each, and looks for a legal hold before the next", async () => {
    const { tid } = await withTrashedFile();
    const ts = new Date().toISOString();
    const holding = async (hold: unknown) => {
      const t = (await repo.getTenant(tid))!;
      await repo.saveTenant({ ...t, hold: hold as never, version: t.version + 1 }, t.version);
    };
    const [doc] = await repo.listDocs(tid, undefined);
    for (let i = 0; i < 248; i++) {
      const key = doc!.key.replace(doc!.id, `d_${i}`);
      await repo.table.write([repo.docOp({ ...doc!, id: `d_${i}`, key, createdAt: ts }, { create: true })]);
      storage.files.set(key, { type: "application/pdf", bytes: new Uint8Array(1) });
    }
    await startPurge(kit(), tid);
    const many = storage.removeMany.bind(storage);
    const sizes: number[] = [];
    storage.removeMany = async (keys) => {
      sizes.push(keys.length);
      const failed = await many(keys);
      // A hold placed while the second batch goes
      if (sizes.length === 2) await holding({ at: ts, by: "u", note: "Dispute" });
      return failed;
    };
    expect(await finishPurge(kit(), tid, afterDrain())).toMatchObject({ deleted: false, pending: "held" });
    expect(sizes).toEqual([100, 100]);
    expect(((await repo.table.get(PURGE_PK, tid))!.filesDone as string[])).toHaveLength(200);
    await holding(undefined);
    storage.removeMany = async (keys) => { sizes.push(keys.length); return many(keys); };
    expect(await finishPurge(kit(), tid, afterDrain())).toEqual({ deleted: true });
    expect(sizes.slice(2)).toEqual([50]);
    expect(storage.files.size).toBe(0);
  });

  it("doesn't write the receipt while anything is left, and tries again", async () => {
    const { tid, keys } = await withTrashedFile();
    await startPurge(kit(), tid);
    // The store says it removed a file but it's still there
    const remove = storage.remove.bind(storage);
    storage.remove = async () => undefined;
    await expect(finishPurge(kit(), tid, afterDrain())).rejects.toBeInstanceOf(PurgeIncomplete);
    expect(await repo.table.get("DELETED", tid)).toBeUndefined();
    expect(await repo.table.get(PURGE_PK, tid)).toBeTruthy();
    expect(await repo.getTenant(tid)).toBeTruthy();
    storage.remove = remove;
    // Files marked done were removed once already; the check finds them and the retry has to clear them
    const job = (await repo.table.get(PURGE_PK, tid))!;
    await repo.table.write([{ put: { ...job, filesDone: [], version: Number(job.version) + 1 }, guard: { version: Number(job.version) } }]);
    expect(await finishPurges(kit(), { at: afterDrain() })).toMatchObject({ deleted: 1 });
    for (const key of keys) expect(storage.files.has(key)).toBe(false);
  });

  it("stops before any row goes when a file can't be removed, keeps it shut out, and finishes on a later pass", async () => {
    const { tid, keys } = await withTrashedFile();
    const remove = storage.remove.bind(storage);
    storage.remove = async () => { throw new Error("SlowDown"); };
    await purgeProspect(kit(), tid);
    await expect(finishPurge(kit(), tid, afterDrain())).rejects.toBeInstanceOf(PurgeIncomplete);
    const t = (await repo.getTenant(tid))!;
    expect(t.prospect!.deletingAt).toBeTruthy();
    expect((await repo.listDocs(tid, undefined)).length).toBe(1);
    expect(await repo.userIdForEmail(form.email)).toBeTruthy();
    expect((await as(form.email, `/t/${tid}/projects`)).status).toBe(403);
    storage.remove = remove;
    expect(await finishPurges(kit(), { at: afterDrain() })).toMatchObject({ deleted: 1, failed: 0 });
    expect(await repo.getTenant(tid)).toBeUndefined();
    for (const key of keys) expect(storage.files.has(key)).toBe(false);
  });

  it("keeps a person's data when their sign-in account can't be removed", async () => {
    const { tid } = await prospect();
    directory.removeUser = async () => { throw new Error("TooManyRequests"); };
    await purgeProspect(kit(), tid);
    await expect(finishPurge(kit(), tid, afterDrain())).rejects.toBeInstanceOf(PurgeIncomplete);
    expect(await repo.userIdForEmail(form.email)).toBeTruthy();
    expect(await repo.getTenant(tid)).toBeTruthy();
  });

  it("deletes a prospect whole and leaves the sign-in bright also uses", async () => {
    const { tid } = await prospect();
    directory.bright.add(form.email);
    await startPurge(kit(), tid);
    expect(await finishPurge(kit(), tid, afterDrain())).toEqual({ deleted: true });
    expect(directory.users.has(form.email)).toBe(true);
    expect(await repo.userIdForEmail(form.email)).toBeUndefined();
  });

  it("keeps the sign-in of someone who joined another organization during the wait", async () => {
    const a = await prospect();
    const b = await prospect("b@example.com");
    await startPurge(kit(), a.tid);
    // Dana joins B's organization before the wait is over
    const m = (await repo.listMembers(b.tid))[0]!;
    await repo.table.write([repo.memberOp({ ...m, userId: a.uid, email: form.email, name: "Dana" }, { create: true })]);
    expect(await finishPurge(kit(), a.tid, afterDrain())).toEqual({ deleted: true });
    expect(await repo.userIdForEmail(form.email)).toBe(a.uid);
    expect(directory.users.has(form.email)).toBe(true);
  });

  it("can't promote an organization being deleted, and a promotion that lands first stops the deletion", async () => {
    const a = await prospect();
    await startPurge(kit(), a.tid);
    expect((await as(OP, `/prospects/${a.tid}/promote`, "POST", {})).status).toBe(409);
    // Nor hold, suspend, or resume it
    for (const verb of ["hold", "suspend", "resume", "release"]) expect((await as(OP, `/prospects/${a.tid}/${verb}`, "POST", {})).status).toBe(409);
    // The other order: the purge read the prospect, then the promotion landed before its mark
    const b = await prospect("b@example.com");
    const stale = (await repo.getTenant(b.tid))!;
    const get = repo.getTenant.bind(repo);
    repo.getTenant = async (id: string) => (id === b.tid ? stale : get(id));
    expect((await as(OP, `/prospects/${b.tid}/promote`, "POST", {})).status).toBe(200);
    await expect(purgeProspect(kit(), b.tid)).rejects.toThrow();
    repo.getTenant = get;
    const after = (await repo.getTenant(b.tid))!;
    expect(after.prospect).toBeUndefined();
    expect(await repo.table.get(PURGE_PK, b.tid)).toBeUndefined();
    expect(await repo.userIdForEmail("b@example.com")).toBeTruthy();
  });
});


describe("deleting a quiet free account", () => {
  const kit = () => ({ repo, d: { mailer, storage, directory } as never, cfg });
  const day = 24 * 3600 * 1000;
  /** A prospect whose final notice went out `ago` days before now */
  async function warned(ago = 10) {
    const p = await prospect();
    const t = (await repo.getTenant(p.tid))!;
    const at = (n: number) => new Date(Date.now() - n * day).toISOString();
    await repo.table.write([{ put: { PK: `T#${p.tid}`, SK: "ACTIVE", at: at(ago + 21) }, guard: { always: true } }]);
    await repo.saveTenant({ ...t, prospect: { ...t.prospect!, since: at(ago + 21), notices: 2, noticeAt: at(ago), warnedAt: at(ago) }, version: t.version + 1 }, t.version);
    return p;
  }

  for (const change of ["heldAt", "suspendedAt", "keptUntil"] as const) {
    it(`checks every condition again on a fresh read: ${change} set after the pass decided stops it`, async () => {
      const { tid } = await warned();
      const stale = (await repo.getTenant(tid))!;
      const t = { ...stale, prospect: { ...stale.prospect!, ...(change === "keptUntil" ? { keptAt: new Date().toISOString(), keptUntil: new Date(Date.now() + 40 * day).toISOString(), notices: undefined, noticeAt: undefined, warnedAt: undefined } : { [change]: new Date().toISOString() }) }, version: stale.version + 1 };
      await repo.saveTenant(t, stale.version);
      // The pass read the organization before the change
      const list = repo.listTenants.bind(repo);
      repo.listTenants = async () => (await list()).map((x) => (x.id === tid ? stale : x));
      expect(await sweepQuietProspects(kit(), new Date())).toMatchObject({ deleting: 0 });
      repo.listTenants = list;
      expect((await repo.getTenant(tid))!.prospect!.deletingAt).toBeUndefined();
      expect(await repo.table.get(PURGE_PK, tid)).toBeUndefined();
    });
  }

  it("is not deleted while 1NEON is paused, and the date moves back by the pause", async () => {
    const { tid } = await warned();
    const pause = async (row: object) => { await repo.table.write([{ put: { PK: "CONFIG", SK: "PAUSE", ...row }, guard: { always: true } }]); forgetPause(); };
    await pause({ pause: { at: new Date(Date.now() - 1000).toISOString(), by: "u_op" } });
    expect(await sweepQuietProspects(kit(), new Date())).toMatchObject({ paused: true, deleting: 0 });
    // Ten days paused since the final notice: they haven't counted
    await pause({ spans: [{ from: new Date(Date.now() - 10 * day).toISOString(), to: new Date().toISOString() }] });
    expect(await sweepQuietProspects(kit(), new Date())).toMatchObject({ deleting: 0 });
    expect(await startPurge(kit(), tid, { quiet: true })).toEqual({ started: false });
    expect((await repo.getTenant(tid))!.prospect!.deletingAt).toBeUndefined();
    await pause({});
  });

  it("is due on the same fresh read when nothing changed", async () => {
    const { tid } = await warned();
    expect(await sweepQuietProspects(kit(), new Date())).toMatchObject({ deleting: 1 });
    expect(await repo.table.get(PURGE_PK, tid)).toMatchObject({ reason: "quiet" });
  });

  it("is cancelled by a change that lands while requests drain", async () => {
    const { tid } = await warned();
    expect(await startPurge(kit(), tid, { quiet: true })).toEqual({ started: true });
    // A request already under way when the mark landed records a real change
    await repo.table.write([{ put: { PK: `T#${tid}`, SK: "ACTIVE", at: new Date(Date.now() + 1000).toISOString() }, guard: { always: true } }]);
    expect(await finishPurge(kit(), tid, afterDrain())).toEqual({ deleted: false, cancelled: true });
    expect((await repo.getTenant(tid))!.prospect!.deletingAt).toBeUndefined();
    expect(await repo.table.get(PURGE_PK, tid)).toBeUndefined();
    expect((await as(form.email, `/t/${tid}/projects`)).status).toBe(200);
  });

  it("never deletes a suspended account, and lists it for review", async () => {
    const { tid } = await warned(40);
    const t = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...t, prospect: { ...t.prospect!, suspendedAt: new Date(Date.now() - 50 * day).toISOString() }, version: t.version + 1 }, t.version);
    expect(await sweepQuietProspects(kit(), new Date())).toMatchObject({ deleting: 0, nudged: 0, warned: 0 });
    expect(await startPurge(kit(), tid, { quiet: true })).toEqual({ started: false });
    const r = (await (await as(OP, "/prospects")).json()) as { prospects: { id: string; deleteOn?: string; prospect: { suspendedAt?: string } }[] };
    const row = r.prospects.find((x) => x.id === tid)!;
    expect(row.prospect.suspendedAt).toBeTruthy();
    expect(row.deleteOn).toBeUndefined();
  });
});


describe("neon1's Potentials view", () => {
  it("counts files as the quota does, trashed projects included", async () => {
    const { tid } = await withTrashedFile();
    const r = (await (await as(OP, "/prospects")).json()) as { prospects: { id: string; files: number; bytes: number; projects: number; deleteOn?: string }[] };
    const row = r.prospects.find((x) => x.id === tid)!;
    expect(row).toMatchObject({ files: 2, bytes: 2000, projects: 0, deleteOn: expect.any(String) });
  });
});


describe("prospect quotas under concurrent requests", () => {
  it("lets only one of many simultaneous creates take the last project place", async () => {
    const { tid } = await prospect();
    for (let i = 0; i < PROSPECT_LIMITS.projects - 1; i++) expect((await as(form.email, `/t/${tid}/projects`, "POST", { name: `Need ${i}` })).status).toBe(201);
    const statuses = await Promise.all(Array.from({ length: 6 }, async (_, i) => (await as(form.email, `/t/${tid}/projects`, "POST", { name: `Race ${i}` })).status));
    expect(statuses.filter((x: number) => x === 201)).toHaveLength(1);
    expect(statuses.every((x: number) => x === 201 || x === 409)).toBe(true);
    expect((await repo.listProjects(tid)).filter((p) => !p.deletedAt)).toHaveLength(PROSPECT_LIMITS.projects);
  });

  it("lets only one of many simultaneous uploads take the last file place", async () => {
    const { tid } = await prospect();
    for (let i = 0; i < PROSPECT_LIMITS.files - 1; i++) expect((await as(form.email, `/t/${tid}/docs`, "POST", { name: `f${i}.png`, contentType: "image/png", size: 1000, layer: "needs" })).status).toBe(201);
    const statuses = await Promise.all(Array.from({ length: 6 }, async (_, i) => (await as(form.email, `/t/${tid}/docs`, "POST", { name: `r${i}.png`, contentType: "image/png", size: 1000, layer: "needs" })).status));
    expect(statuses.filter((x: number) => x === 201)).toHaveLength(1);
    expect((await repo.listDocs(tid, undefined))).toHaveLength(PROSPECT_LIMITS.files);
  });

  it("lets only one of many simultaneous items take a project's last place", async () => {
    const { tid } = await prospect();
    const pr = (await (await as(form.email, `/t/${tid}/projects`, "POST", { name: "Need" })).json()) as { id: string };
    const have = (await repo.listItems(tid, pr.id)).length;
    for (let i = have; i < PROSPECT_LIMITS.itemsPerProject - 1; i++) {
      await repo.table.write([{ put: { PK: `T#${tid}#P#${pr.id}`, SK: `ITEM#i_fill${i}`, type: "item", id: `i_fill${i}`, tenantId: tid, projectId: pr.id, kind: "request", title: "x", status: "open", body: "", fields: {}, rank: "m", version: 1, createdAt: "", updatedAt: "", updatedBy: "" }, guard: { create: true } }]);
    }
    const statuses = await Promise.all(Array.from({ length: 6 }, async (_, i) => (await as(form.email, `/t/${tid}/projects/${pr.id}/items`, "POST", { kind: "request", title: `Race ${i}` })).status));
    expect(statuses.filter((x: number) => x === 201)).toHaveLength(1);
    expect(await repo.listItems(tid, pr.id)).toHaveLength(PROSPECT_LIMITS.itemsPerProject);
  });

  it("never limits neon1 inside a prospect organization", async () => {
    const { tid } = await prospect();
    const statuses = await Promise.all(Array.from({ length: PROSPECT_LIMITS.projects + 2 }, async (_, i) => (await as(OP, `/t/${tid}/projects`, "POST", { name: `Op ${i}` })).status));
    expect(statuses.every((x: number) => x === 201)).toBe(true);
  });
});


describe("a free account's expiry", () => {
  it("shows when it's deleted, and keeps it 30 more days once", async () => {
    const { tid } = await prospect();
    const k = (await (await as(form.email, `/t/${tid}/keep`)).json()) as { free: boolean; deleteOn: string; canKeep: boolean };
    expect(k).toMatchObject({ free: true, canKeep: true });
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    expect(Math.round((Date.parse(k.deleteOn) - since) / 86_400_000)).toBe(30);
    // After the final notice, keeping it withdraws the notice and moves the date
    await sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + 21.1 * 86_400_000));
    expect((await repo.getTenant(tid))!.prospect!.warnedAt).toBeTruthy();
    const shown = ((await (await as(form.email, `/t/${tid}/keep`)).json()) as { deleteOn: string }).deleteOn;
    const kept = (await as(form.email, `/t/${tid}/keep`, "POST", {}));
    expect(kept.status).toBe(200);
    // 30 days past the date that was shown, not 30 days from today
    expect(Math.round((Date.parse(((await kept.json()) as { deleteOn: string }).deleteOn) - Date.parse(shown)) / 86_400_000)).toBe(30);
    const t = (await repo.getTenant(tid))!;
    expect(t.prospect!.warnedAt).toBeUndefined();
    expect(t.prospect!.keptAt).toBeTruthy();
    expect((await as(form.email, `/t/${tid}/keep`, "POST", {})).status).toBe(409);
    expect(((await (await as(form.email, `/t/${tid}/keep`)).json()) as { canKeep: boolean }).canKeep).toBe(false);
  });

  it("adds 30 days to the shown date even when pressed on day one, and the emails follow the new date", async () => {
    const { tid } = await prospect();
    const day = 24 * 3600 * 1000;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    const r = (await (await as(form.email, `/t/${tid}/keep`, "POST", {})).json()) as { deleteOn: string };
    expect(Math.round((Date.parse(r.deleteOn) - since) / day)).toBe(60);
    expect(((await (await as(form.email, `/t/${tid}/keep`)).json()) as { deleteOn: string }).deleteOn).toBe(r.deleteOn);
    const pass = (days: number) => sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + days * day));
    expect(await pass(8)).toMatchObject({ nudged: 0 });
    expect(await pass(30.2)).toMatchObject({ nudged: 0, warned: 0, deleting: 0 });
    expect(await pass(37.2)).toMatchObject({ nudged: 1 });
    expect(await pass(51.2)).toMatchObject({ warned: 1 });
    expect(await pass(59)).toMatchObject({ deleting: 0 });
    expect(await pass(60.3)).toMatchObject({ deleting: 1 });
  });

  it("says a client's account doesn't expire", async () => {
    const { tid } = await prospect();
    await as(OP, `/prospects/${tid}/promote`, "POST", {});
    expect(await (await as(form.email, `/t/${tid}/keep`)).json()).toEqual({ free: false });
  });
});


describe("tidying up", () => {
  it("removes the sign-in account of a sign-up never confirmed within a day", async () => {
    await signup(form);
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600 * 1000).toISOString() }, guard: { always: true } }]);
    expect(await sweepSignups({ repo, d: { directory } as never })).toEqual({ removed: 1 });
    expect(directory.users.has(form.email)).toBe(false);
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
  });

  it("keeps a sign-in account bright also uses, and one it can't check, while the rest still go", async () => {
    const old = async (email: string) => {
      await signup({ ...form, email });
      const row = (await repo.table.get(SIGNUP_PK, email))!;
      await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600 * 1000).toISOString() }, guard: { always: true } }]);
    };
    for (const name of ["a-unsure", "b-bright", "c-gone"]) await old(`${name}@example.com`);
    directory.bright.add("b-bright@example.com");
    const remove = directory.removeUser.bind(directory);
    directory.removeUser = async (email) => { if (email.startsWith("a-")) throw new Error("TooManyRequests"); return remove(email); };
    expect(await sweepSignups({ repo, d: { directory } as never })).toEqual({ removed: 1 });
    expect(["a-unsure", "b-bright", "c-gone"].map((n) => directory.users.has(`${n}@example.com`))).toEqual([true, true, false]);
    // Only the one that couldn't be checked is looked at again
    expect((await repo.table.query(SIGNUP_PK)).map((r) => r.SK)).toEqual(["a-unsure@example.com"]);
    directory.removeUser = remove;
    expect(await sweepSignups({ repo, d: { directory } as never })).toEqual({ removed: 1 });
  });

  it("asks Cognito for the bright group first, and deletes nothing when that can't be read", async () => {
    const run = async (groups: () => unknown) => {
      const sent: string[] = [], d = new CognitoDirectory("us-east-1_test");
      Object.assign(d, { idp: { send: async (cmd: object) => { sent.push(cmd.constructor.name); return cmd.constructor.name.includes("Groups") ? groups() : {}; } } });
      const got = await d.removeUser("x@example.com").catch((e: Error) => e.name);
      return { got, deleted: sent.includes("AdminDeleteUserCommand") };
    };
    const fail = (name: string) => () => { throw Object.assign(new Error(name), { name }); };
    expect(await run(() => ({ Groups: [{ GroupName: "bright" }] }))).toEqual({ got: "kept", deleted: false });
    expect(await run(() => ({ Groups: [] }))).toEqual({ got: "deleted", deleted: true });
    expect(await run(fail("UserNotFoundException"))).toEqual({ got: "deleted", deleted: false });
    for (const name of ["AccessDeniedException", "TooManyRequestsException"]) expect(await run(fail(name))).toEqual({ got: name, deleted: false });
  });

  it("checks in at 7 and 14 quiet days, gives final notice at 21, and deletes on day 30", async () => {
    const { tid } = await prospect();
    const day = 24 * 3600 * 1000;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    const pass = (days: number) => sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + days * day));
    const toDana = () => mailer.sent.filter((m) => m.to === form.email);
    expect(await pass(3)).toMatchObject({ nudged: 0 });
    expect(await pass(7.1)).toMatchObject({ nudged: 1 });
    expect(toDana()).toHaveLength(1);
    expect(toDana()[0]!.replyTo).toBe("hello@neon1.tech");
    // A second pass the same UTC day is skipped (the same moment, so the test never straddles midnight)
    expect(await pass(7.1)).toMatchObject({ skipped: true });
    expect(await pass(14.1)).toMatchObject({ nudged: 1 });
    expect(await pass(21.1)).toMatchObject({ warned: 1 });
    expect(toDana()[2]!.text).toContain("sign up again");
    expect(await pass(25)).toMatchObject({ deleting: 0 });
    expect(await pass(30.2)).toMatchObject({ deleting: 1 });
    expect(await finishPurges({ repo, d: { mailer, storage, directory } as never, cfg }, { at: afterDrain(since + 30.2 * day) })).toMatchObject({ deleted: 1 });
    expect(await repo.getTenant(tid)).toBeUndefined();
    expect(toDana()).toHaveLength(3);
  });

  it("doesn't move the clock when the final notice is refused, and sends it again the next day", async () => {
    const { tid } = await prospect();
    const day = 24 * 3600 * 1000;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    const pass = (days: number) => sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + days * day));
    await pass(7.1);
    await pass(14.1);
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("MessageRejected"); };
    expect(await pass(21.1)).toMatchObject({ warned: 0, failed: 1 });
    expect((await repo.getTenant(tid))!.prospect!.warnedAt).toBeUndefined();
    // Still no final notice that went out, so day 30 deletes nothing
    expect(await pass(30.2)).toMatchObject({ deleting: 0 });
    mailer.send = send;
    expect(await pass(31.2)).toMatchObject({ warned: 1 });
    expect(await repo.getTenant(tid)).toBeTruthy();
  });

  it("sends nothing and deletes nothing while neon1 keeps a prospect", async () => {
    const { tid } = await prospect();
    const day = 24 * 3600 * 1000;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    expect((await as(OP, `/prospects/${tid}/hold`, "POST", {})).status).toBe(200);
    for (const d of [8, 15, 22, 40]) await sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + d * day));
    expect(await repo.getTenant(tid)).toBeTruthy();
    expect(mailer.sent.filter((m) => m.to === form.email)).toHaveLength(0);
  });

  it("starts the clock again after a real change", async () => {
    const { tid } = await prospect();
    const day = 24 * 3600 * 1000;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    const pass = (days: number) => sweepQuietProspects({ repo, d: { mailer, storage, directory } as never, cfg }, new Date(since + days * day));
    await pass(21.1);
    expect((await repo.getTenant(tid))!.prospect!.warnedAt).toBeTruthy();
    // A change the prospect makes, recorded as if it happened on day 25
    await repo.table.write([{ put: { PK: `T#${tid}`, SK: "ACTIVE", at: new Date(since + 25 * day).toISOString() }, guard: { always: true } }]);
    expect(await pass(30.2)).toMatchObject({ deleting: 0 });
    expect((await repo.getTenant(tid))!.prospect!.warnedAt).toBeUndefined();
  });

  it("marks a real change by the prospect, but not a notifications read", async () => {
    const { tid } = await prospect();
    await as(form.email, `/t/${tid}/notifications/read-all`, "POST", {});
    expect(await repo.table.get(`T#${tid}`, "ACTIVE")).toBeUndefined();
    await as(form.email, `/t/${tid}/projects`, "POST", { name: "Need" });
    expect(await repo.table.get(`T#${tid}`, "ACTIVE")).toBeTruthy();
  });
});


describe("asking neon1 for a first read or a call", () => {
  const NOTE = "The intake form matters most; we're on QuickBooks.";
  const HOUR = 60 * 60 * 1000;
  const project = async (email: string, tid: string, name: string, extra: Record<string, unknown> = {}) =>
    (await (await as(email, `/t/${tid}/projects`, "POST", { name, ...extra })).json()) as { key: string };
  const save = (email: string, tid: string, projects: string[], note = NOTE) => as(email, `/t/${tid}/requests/assessment`, "PUT", { note, projects });
  const sweep = (ms: number) => sweepRequests({ repo, d: { mailer } as never, cfg }, { at: new Date(Date.now() + ms) });
  const toNeon1 = () => mailer.sent.filter((m) => m.to === "hello@neon1.tech");
  type Seen = { assessment?: { state: string; note: string; projects: string[]; dueAt?: string; sentAt?: string }; call?: unknown; projects: { key: string; sentAt?: string; outline: { missing: string[] } }[] };
  const seen = async (email: string, tid: string) => (await (await as(email, `/t/${tid}/requests`)).json()) as Seen;

  it("saves and locks the request, then emails neon1 30 minutes after the last change, with the person as Reply-To", async () => {
    const { tid } = await prospect("r@example.com");
    const a = await project("r@example.com", tid, "Intake forms", { summary: "Patients email forms to one inbox and staff retype them.", outcome: "Patients upload once and the desk sees what's missing." });
    const b = await project("r@example.com", tid, "Backups");
    expect((await save("r@example.com", tid, [a.key])).status).toBe(200);
    expect((await seen("r@example.com", tid)).assessment).toMatchObject({ state: "waiting", note: NOTE, projects: [a.key] });
    // Nothing goes before the quiet half hour
    expect(await sweep(29 * 60 * 1000)).toMatchObject({ sent: 0 });
    expect(toNeon1()).toHaveLength(0);
    expect(await sweep(HOUR / 2 + 1000)).toMatchObject({ sent: 1 });
    const mail = toNeon1()[0]!;
    expect(mail.subject).toMatch(/^First read requested: Kim Dental \(NP-\d{4}\)$/);
    expect(mail.as).toBe("reach");
    expect(mail.replyTo).toBe("r@example.com");
    expect(mail.text).toContain(NOTE);
    expect(mail.text).toContain(`${a.key} Intake forms`);
    expect(mail.text).not.toContain(b.key);
    const after = await seen("r@example.com", tid);
    expect(after.assessment).toMatchObject({ state: "sent" });
    expect(after.projects.find((p) => p.key === a.key)?.sentAt).toBeTruthy();
    expect(after.projects.find((p) => p.key === a.key)?.outline.missing).not.toContain("what");
    expect(after.projects.find((p) => p.key === b.key)?.sentAt).toBeUndefined();
    // The pass doesn't send it twice
    expect(await sweep(3 * HOUR)).toMatchObject({ sent: 0 });
  });

  it("restarts the hour on every edit, and sends what was written last, once", async () => {
    const { tid } = await prospect("e@example.com");
    const a = await project("e@example.com", tid, "Intake forms");
    const b = await project("e@example.com", tid, "Backups");
    await save("e@example.com", tid, [a.key]);
    await save("e@example.com", tid, [a.key, b.key], "Changed my mind: both projects, the intake one first.");
    expect(await sweep(HOUR + 1000)).toMatchObject({ sent: 1 });
    expect(toNeon1()).toHaveLength(1);
    expect(toNeon1()[0]!.text).toContain("Changed my mind");
    expect(toNeon1()[0]!.text).toContain(b.key);
  });

  it("sends an edit after sending as an update, never within an hour of the last email", async () => {
    const { tid } = await prospect("u@example.com");
    const a = await project("u@example.com", tid, "Intake forms");
    await save("u@example.com", tid, [a.key]);
    await sweep(HOUR + 1000);
    await save("u@example.com", tid, [a.key], "One more thing: the front desk uses iPads, not PCs.");
    expect((await seen("u@example.com", tid)).assessment?.state).toBe("waiting");
    // The first email went at +1h by the pass's clock, so the edit waits until an hour after that
    expect(await sweep(HOUR + 2000)).toMatchObject({ sent: 0 });
    expect(await sweep(2 * HOUR + 5000)).toMatchObject({ sent: 1 });
    expect(toNeon1()[1]!.subject).toMatch(/^First read request updated/);
  });

  it("withdraws a request that hasn't gone yet", async () => {
    const { tid } = await prospect("w@example.com");
    const a = await project("w@example.com", tid, "Intake forms");
    await save("w@example.com", tid, [a.key]);
    expect((await as("w@example.com", `/t/${tid}/requests/assessment`, "DELETE")).status).toBe(200);
    expect((await seen("w@example.com", tid)).assessment).toBeUndefined();
    expect(await sweep(2 * HOUR)).toMatchObject({ sent: 0 });
    expect((await as("w@example.com", `/t/${tid}/requests/assessment`, "DELETE")).status).toBe(409);
  });

  it("needs a real note and a project of this organization", async () => {
    const { tid } = await prospect("n@example.com");
    const a = await project("n@example.com", tid, "Intake forms");
    expect((await save("n@example.com", tid, [a.key], "")).status).toBe(400);
    expect((await save("n@example.com", tid, [a.key], "thanks!")).status).toBe(400);
    expect((await save("n@example.com", tid, [])).status).toBe(400);
    expect((await save("n@example.com", tid, ["NOPE-9"])).status).toBe(400);
    expect((await as("n@example.com", `/t/${tid}/requests`, "POST", { kind: "nonsense" })).status).toBe(400);
  });

  it("asks for a call once a week, at once", async () => {
    const { tid } = await prospect("cap@example.com");
    const ask = () => as("cap@example.com", `/t/${tid}/requests`, "POST", { kind: "call" });
    expect((await ask()).status).toBe(200);
    expect(toNeon1()).toHaveLength(1);
    expect((await ask()).status).toBe(409);
  });
});


describe("outline tips by email", () => {
  const DAY = 24 * 60 * 60 * 1000;
  const project = async (email: string, tid: string, name: string) =>
    (await (await as(email, `/t/${tid}/projects`, "POST", { name })).json()) as { key: string };
  // Each pass is on its own UTC day, as the real once-a-day claim needs
  const pass = (days: number) => sweepOutlineNudges({ repo, d: { mailer } as never, cfg }, new Date(Date.now() + days * DAY));
  const tips = (email: string) => mailer.sent.filter((m) => m.to === email && /^Outline tips/.test(m.subject));

  it("emails a free account's tips about 3 and 7 days after the last change, then stops", async () => {
    const { tid } = await prospect("n@example.com");
    const a = await project("n@example.com", tid, "Intake forms");
    expect(await pass(2)).toMatchObject({ sent: 0 });
    expect(await pass(3.1)).toMatchObject({ sent: 1 });
    const mail = tips("n@example.com")[0]!;
    expect(mail.as).toBe("trial");
    expect(mail.replyTo).toBe("hello@neon1.tech");
    expect(mail.subject).toContain(a.key);
    expect(mail.text).toMatch(/add /i);
    expect(mail.text).toContain(`/1NEON/o/`);
    expect(await pass(5)).toMatchObject({ sent: 0 });
    expect(await pass(7.1)).toMatchObject({ sent: 1 });
    expect(tips("n@example.com")[1]!.text).toContain("last reminder");
    expect(await pass(14)).toMatchObject({ sent: 0 });
    expect(tips("n@example.com")).toHaveLength(2);
  });

  it("sends nothing while a request waits, or once the person turns tips off", async () => {
    const { uid, tid } = await prospect("w@example.com");
    const a = await project("w@example.com", tid, "Intake forms");
    expect((await as("w@example.com", `/t/${tid}/requests/assessment`, "PUT", { note: "The intake form matters most; we're on QuickBooks.", projects: [a.key] })).status).toBe(200);
    expect(await pass(3.1)).toMatchObject({ sent: 0 });
    expect((await as("w@example.com", `/t/${tid}/requests/assessment`, "DELETE")).status).toBe(200);
    expect((await as("w@example.com", "/me", "PATCH", { version: (await repo.getUser(uid))!.version, notify: { outline: { email: false, sms: false } } })).status).toBe(200);
    expect(await pass(4.1)).toMatchObject({ sent: 0 });
    expect(tips("w@example.com")).toHaveLength(0);
  });
});


describe("names at sign-up", () => {
  it("refuses neon1's names and hidden characters, for the person and the organization", async () => {
    for (const [field, b] of [["name", { ...form, name: "Pradeep" }], ["name", { ...form, name: "Dana​Kim" }], ["org", { ...form, org: "neon1 Support" }]] as const) {
      const r = await signup(b);
      expect(r.status).toBe(400);
      expect(((await r.json()) as { current: { fields: Record<string, string> } }).current.fields[field]).toBeTruthy();
    }
  });
});


describe("refused addresses", () => {
  const withGuard = async () => {
    const guard = signupGuard();
    await guard.block(form.email, "owner");
    app = createApp({ cfg, repo, directory, mailer, storage, guard });
    return guard;
  };

  it("says why, and keeps nothing", async () => {
    await withGuard();
    const r = await signup(form);
    expect(r.status).toBe(403);
    expect(await r.json()).toMatchObject({ error: "email_refused", message: "This email address has been blocked." });
    expect((await (await signup({ ...form, email: "x@mailinator.com" })).json() as { message: string }).message).toContain("temporary");
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
    expect(directory.users.size).toBe(0);
  });

  it("keeps a review request for a refused address only", async () => {
    const guard = await withGuard();
    const appeal = (email: string) => app.request("/1NEON/api/auth/appeal", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ name: "Dana Kim", email, note: "It's mine" }) });
    expect((await appeal(form.email)).status).toBe(200);
    expect((await guard.overview()).appeals).toMatchObject([{ email: form.email, kind: "blocked", product: "1NEON" }]);
    // An address that isn't refused has nothing to review, and the page mustn't say it was sent
    const other = await appeal("fine@example.com");
    expect(other.status).toBe(409);
    expect(await other.json()).toMatchObject({ error: "appeal_not_saved", message: expect.stringContaining("wasn't saved") });
    expect((await guard.overview()).appeals).toHaveLength(1);
  });

  it("says a request past the day's cap wasn't saved", async () => {
    const guard = await withGuard();
    for (let i = 0; i < 50; i++) {
      await guard.block(`p${i}@example.test`, "owner");
      await guard.appeal({ name: "P", email: `p${i}@example.test` }, "1NEON");
    }
    const r = await app.request("/1NEON/api/auth/appeal", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ name: "Dana Kim", email: form.email }) });
    expect(r.status).toBe(409);
    expect((await guard.overview()).appeals).toHaveLength(50);
  });
});


describe("a free account's invitations", () => {
  const invite = (tid: string, ...emails: string[]) => as(form.email, `/t/${tid}/members/invite`, "POST", { people: emails.map((email) => ({ email, access: "viewer" })) });
  const empty = async (tid: string) => {
    for (const m of (await repo.listMembers(tid)).filter((x) => x.access === "viewer" && x.status !== "deactivated")) expect((await as(form.email, `/t/${tid}/members/${m.userId}`, "PATCH", { version: m.version, status: "deactivated" })).status).toBe(200);
  };

  // A free account whose admin has confirmed it's them
  const confirmed = async () => {
    const { tid, uid } = await prospect();
    const user = (await repo.getUser(uid))!;
    await repo.saveUser({ ...user, strongAuth: true, version: user.version + 1 }, user.version);
    return { tid };
  };

  it("stop at ten a day, whoever has left since", async () => {
    const { tid } = await confirmed();
    const batch = (n: number, count: number) => Array.from({ length: count }, (_, i) => `v${n}-${i}@example.com`);
    expect((await invite(tid, ...batch(1, 5))).status).toBe(201);
    // Someone already here gets no email, so doesn't count
    expect((await invite(tid, ...batch(1, 5))).status).toBe(201);
    await empty(tid);
    expect((await invite(tid, ...batch(2, 5))).status).toBe(201);
    await empty(tid);
    const sent = mailer.sent.length;
    const refused = await invite(tid, "one-more@example.com");
    expect(refused.status).toBe(429);
    expect(await refused.json()).toMatchObject({ error: "too_many_invites" });
    expect(await repo.userIdForEmail("one-more@example.com")).toBeUndefined();
    expect(mailer.sent.length).toBe(sent);
    // What was refused doesn't use up the month
    expect((await repo.table.get("COUNTER", `INVITE#${tid}#${new Date().toISOString().slice(0, 7)}`))!.n).toBe(10);
  });

  it("count only what was sent when two are pressed at once", async () => {
    const { tid } = await confirmed();
    const pressed = await Promise.all([1, 2].map(() => invite(tid, "a@example.com", "b@example.com")));
    expect(pressed.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await repo.table.get("COUNTER", `INVITE#${tid}#${new Date().toISOString().slice(0, 7)}`))!.n).toBe(2);
  });

  it("count resends too, and never hold neon1 back", async () => {
    const { tid } = await confirmed();
    await repo.table.increment("COUNTER", `INVITE#${tid}#${new Date().toISOString().slice(0, 7)}`, 29);
    expect((await invite(tid, "a@example.com")).status).toBe(201);
    const m = (await repo.listMembers(tid)).find((x) => x.email === "a@example.com")!;
    await repo.saveMember({ ...m, invite: { state: "failed", queuedAt: m.invitedAt! }, version: m.version + 1 }, { version: m.version });
    expect((await as(form.email, `/t/${tid}/members/${m.userId}/resend`, "POST")).status).toBe(429);
    expect((await as(OP, `/t/${tid}/members/${m.userId}/resend`, "POST")).status).toBe(200);
  });

  it("leave no person behind when one fails, so the address can still sign up", async () => {
    const guest = "new@example.com";
    const { tid } = await confirmed();
    const write = repo.table.write.bind(repo.table);
    let failed = false;
    repo.table.write = async (ops) => {
      if (!failed && ops.some((o) => "put" in o && o.put.type === "member" && o.put.email === guest)) { failed = true; throw new ConflictError(undefined); }
      return write(ops);
    };
    expect((await invite(tid, guest)).status).toBe(409);
    expect(failed).toBe(true);
    expect(await repo.userIdForEmail(guest)).toBeUndefined();
    expect((await signup({ ...form, email: guest })).status).toBe(200);
    expect(await repo.table.get(SIGNUP_PK, guest)).toBeTruthy();
    // Invited again, it goes through
    expect((await invite(tid, guest)).status).toBe(201);
  });
});


describe("someone invited who also signs up", () => {
  const HERE = "203.0.113.7", ELSEWHERE = "198.51.100.9";
  /** neon1 makes a client organization and invites Dana to it; her user ID and the organization's */
  async function invited(email = form.email, slug = "harbor-dental") {
    const org = await (await as(OP, "/orgs", "POST", { name: "Harbor Dental", slug })).json() as { id: string };
    expect((await as(OP, `/t/${org.id}/members/invite`, "POST", { people: [{ email, name: "D. Kim", access: "editor" }] })).status).toBe(201);
    return { tid: org.id, uid: (await repo.userIdForEmail(email))! };
  }
  const me = async (ip = HERE, email = form.email) => (await as(email, "/me", "GET", undefined, ip)).json() as Promise<{ user: User; orgs: { id: string; name: string }[]; invitations?: { tenantId: string }[]; signup?: unknown }>;
  const setUp = (ip = HERE, email = form.email) => as(email, "/me/signup", "POST", {}, ip);
  const accept = (tid: string, email = form.email) => as(email, `/me/invitations/${tid}/accept`, "POST", {});

  it("makes nothing at sign-in, then their own organization when they press the button, and the invitation stands", async () => {
    const { tid, uid } = await invited();
    expect((await signup(form)).status).toBe(200);
    // Signing in is an existing person's: the waiting sign-up isn't carried out by it
    const tokens = { sub: "sub-dana", email: form.email, emailVerified: true, method: "code", jti: "j-dana" };
    const signedIn = createApp({ cfg, repo, directory, mailer, storage, auth: { answer: async () => ({ next: { step: "done" }, verified: tokens }), stepEmail: async () => form.email, identify: async () => undefined, logout: async () => "/" } as never });
    const done = await signedIn.request("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": HERE }, body: JSON.stringify({ op: "answer", kind: "code", value: "12345678" }) });
    expect(await done.json()).toEqual({ step: "done" });
    expect(await repo.membershipsOf(uid)).toHaveLength(1);
    const before = await me();
    expect(before.orgs).toEqual([]);
    expect(before.signup).toEqual({ name: "Kim Dental" });
    expect(before.invitations!.map((i) => i.tenantId)).toEqual([tid]);

    const r = await setUp();
    expect(r.status).toBe(201);
    const { slug } = await r.json() as { slug: string };
    const after = await me();
    expect(after.user).toMatchObject({ id: uid, name: "Dana Kim" });
    expect(after.orgs).toMatchObject([{ name: "Kim Dental", slug, access: "admin" }]);
    expect(after.signup).toBeUndefined();
    expect(after.invitations!.map((i) => i.tenantId)).toEqual([tid]);
    const own = after.orgs[0]!.id;
    expect((await repo.listMembers(own)).map((m) => m.email).sort()).toEqual([form.email, OP].sort());
    expect((await repo.listAudit(own, 20)).filter((e) => e.action === "prospect.signedup" && e.actorId === uid)).toHaveLength(1);
    expect((await repo.getTenant(own))!.prospect).toMatchObject({ terms: expect.any(String), kind: "small" });
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
    // Both can be theirs
    expect((await accept(tid)).status).toBe(200);
    expect((await me()).orgs).toHaveLength(2);
  });

  it("offers and makes nothing from answers sent on another network", async () => {
    const { uid } = await invited();
    await signup(form, ELSEWHERE);
    expect(await me()).not.toHaveProperty("signup");
    expect((await setUp()).status).toBe(404);
    expect(await repo.membershipsOf(uid)).toHaveLength(1);
    // Their own answers count even when someone else's came later
    await signup({ ...form, org: "Dana's Own" });
    await signup({ ...form, org: "Not Kim Dental" }, ELSEWHERE);
    expect((await me()).signup).toEqual({ name: "Dana's Own" });
    expect((await setUp()).status).toBe(201);
    expect((await me()).orgs.map((o) => o.name)).toEqual(["Dana's Own"]);
  });

  it("offers nothing from an answer older than a day, or for an address blocked since", async () => {
    await invited();
    await signup(form);
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600_000).toISOString() }, guard: { always: true } }]);
    expect(await me()).not.toHaveProperty("signup");
    expect((await setUp()).status).toBe(404);
    await repo.table.write([{ put: row, guard: { always: true } }]);
    app = createApp({ cfg, repo, directory, mailer, storage, guard: { check: async () => "blocked" } as never });
    expect(await me()).not.toHaveProperty("signup");
    expect((await setUp()).status).toBe(404);
  });

  it("makes one organization when pressed twice at once", async () => {
    const { uid } = await invited();
    await signup(form);
    const both = await Promise.all([setUp(), setUp()]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 404]);
    expect(await repo.membershipsOf(uid)).toHaveLength(2);
  });

  it("makes nothing once they have joined, also when they accept as it's made", async () => {
    const { tid, uid } = await invited();
    await signup(form);
    const write = repo.table.write.bind(repo.table);
    let raced = false;
    repo.table.write = async (ops) => {
      if (!raced && ops.some((o) => "put" in o && o.put.type === "tenant")) { raced = true; expect((await accept(tid)).status).toBe(200); }
      return write(ops);
    };
    expect((await setUp()).status).toBe(404);
    expect(raced).toBe(true);
    expect(await repo.membershipsOf(uid)).toHaveLength(1);
    expect(await me()).not.toHaveProperty("signup");
  });

  it("keeps the name of someone who had joined before, and lets them start again once they've left", async () => {
    const { tid, uid } = await invited();
    expect((await accept(tid)).status).toBe(200);
    const m = (await repo.getMember(tid, uid))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    await signup(form);
    expect((await setUp()).status).toBe(201);
    expect((await repo.getUser(uid))!.name).toBe("D. Kim");
  });

  it("answers the form the same for a new, an invited, and a joined address, and keeps nothing for one who joined", async () => {
    const { tid } = await invited();
    await invited("joined@example.com", "harbor-two");
    const joined = (await repo.membershipsOf((await repo.userIdForEmail("joined@example.com"))!))[0]!;
    expect((await accept(joined.tenantId, "joined@example.com")).status).toBe(200);
    expect(tid).not.toBe(joined.tenantId);
    const start = async () => ({ next: { step: "code" } });
    const signedOut = createApp({ cfg, repo, directory, mailer, storage, auth: { start } as never });
    const answer = async (email: string) => {
      const r = await signedOut.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": HERE }, body: JSON.stringify({ ...form, email }) });
      return [r.status, await r.text(), Object.fromEntries(r.headers)];
    };
    const first = await answer("new@example.com");
    expect(await answer(form.email)).toEqual(first);
    expect(await answer("joined@example.com")).toEqual(first);
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeDefined();
    expect(await repo.table.get(SIGNUP_PK, "joined@example.com")).toBeUndefined();
  });

  it("keeps their sign-in account when the sign-up runs out", async () => {
    // Their sign-in account was missing, so the sign-up is what made it
    await invited();
    directory.users.delete(form.email);
    await signup(form);
    const row = (await repo.table.get(SIGNUP_PK, form.email))!;
    expect(row.made).toBe(true);
    await repo.table.write([{ put: { ...row, at: new Date(Date.now() - 25 * 3600_000).toISOString() }, guard: { always: true } }]);
    expect(await sweepSignups({ repo, d: { directory } as never })).toEqual({ removed: 0 });
    expect(directory.users.has(form.email)).toBe(true);
    expect(await repo.table.get(SIGNUP_PK, form.email)).toBeUndefined();
  });

  it("still can't have texts sent while a client's invitation waits", async () => {
    const { tid } = await invited();
    expect((await (await as(form.email, "/me/phone/verify", "POST", {})).json() as { error: string }).error).toBe("prospect_limit");
    expect((await accept(tid)).status).toBe(200);
    expect((await (await as(form.email, "/me/phone/verify", "POST", {})).json() as { error: string }).error).not.toBe("prospect_limit");
  });
});
