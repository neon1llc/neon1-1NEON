// apps/api/src/offline/make.ts - Makes the named data files (`npm run offline:make -- [name...]`). Each is what the real
// API wrote as invented people used it, so a file never holds a record 1NEON couldn't have made itself. Remaking one gives
// its records new IDs: do it when what 1NEON stores changes, not on every run.


import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import type { User } from "@1neon/domain";
import { loadCase } from "../cases/load.ts";
import { OPERATOR, replayCase } from "../cases/replay.ts";
import { MemoryStorage } from "../services.ts";
import { Repo } from "../store/repo.ts";
import { DATA_DIR, emptyData, saveData, type Data } from "./data.ts";
import { offlineSite, type Site } from "./site.ts";
import { OfflineTable } from "./table.ts";
import { must } from "./must.ts";


/** A sign-in account for each of these addresses */
function accountsFor(d: Data, emails: string[]) {
  for (const e of emails) if (!d.accounts.has(e.toLowerCase())) d.accounts.set(e.toLowerCase(), { sub: randomUUID(), passkeys: [] });
}

/** Data with nobody in it but neon1's operator */
async function base(about: string, now: string): Promise<Data> {
  const d = emptyData(about, now, [OPERATOR]);
  const table = new OfflineTable();
  const op: User = { id: "u_operator", email: OPERATOR, name: "Pradeep Tathineni", title: "Engineer", phone: "", operator: false, strongAuth: false, theme: "providence", menu: "default", version: 1, createdAt: now, updatedAt: now, updatedBy: "u_operator" };
  await new Repo(table).createUser(op);
  d.rows = table.snapshot();
  accountsFor(d, [OPERATOR]);
  d.people.push({ email: OPERATOR, name: op.name, what: "neon1's operator, who sees every organization" });
  return d;
}

type Reply = Record<string, never> & { id: string; version: number };

/** Someone signed in, who can call the API; a refusal stops the recipe */
async function as(site: Site, email: string) {
  const cookie = await site.signIn(email);
  return async (method: string, path: string, body?: object): Promise<Reply> => {
    const r = await site.fetch(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!r.ok) throw new Error(`${method} ${path} as ${email}: ${r.status} ${await r.text()}`);
    return (await r.json()) as Reply;
  };
}

/** An organization with its people invited, and those named here signed in once. Returns IDs by email */
async function organization(site: Site, name: string, people: { email: string; name: string; title: string; access: string }[], joined: string[]) {
  const op = await as(site, OPERATOR);
  const org = await op("POST", "/orgs", { name });
  await op("POST", `/t/${org.id}/members/invite`, { people });
  await site.advance("1h");
  for (const email of joined) await (await as(site, email))("GET", "/me");
  const ids = new Map((await site.repo.listMembers(org.id)).map((m) => [m.email, m.userId]));
  return { op, org, ids };
}


const RECIPES: Record<string, () => Promise<Data>> = {
  // Someone who signed themselves up a few minutes ago
  async "new-organization"() {
    const d = await base("A new organization: Fern Hollow Books signed up a few minutes ago and has done nothing yet.", "2027-03-02T15:00:00Z");
    const site = await offlineSite(d);
    const email = "mina.okafor@fernhollow.example";
    const r = await site.fetch("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ email, name: "Mina Okafor", kind: "small", org: "Fern Hollow Books", place: "Asheville, NC", terms: true, elapsed: 9000 }) });
    if (!r.ok) throw new Error(`sign-up: ${r.status} ${await r.text()}`);
    await (await as(site, email))("GET", "/me");
    await site.advance("5m");
    d.people.push({ email, name: "Mina Okafor", what: "signed up Fern Hollow Books, its only admin" });
    return site.snapshot();
  },

  // Three clients' work under way, from the cases in docs/cases up to the middle of June
  async busy() {
    const now = "2027-06-15T14:00:00Z";
    const d = await base("A busy practice: three organizations with projects, decisions, files, and invoices in every state, on June 15, 2027.", "2027-01-01T12:00:00Z");
    const table = new OfflineTable();
    table.restore(d.rows);
    const repo = new Repo(table), storage = new MemoryStorage();
    for (const id of ["BLK-E08", "NET-E04", "CDA-E07"]) {
      const c = await loadCase(id);
      const report = await replayCase({ ...c, events: c.events.filter((e) => e.at < now) }, { repo, storage });
      console.log(`  ${id}: ${report.totals.events} events, ${report.totals.gap} known gaps`);
      // Each case starts in January, so the next one's reminders begin again from there
      for (const row of table.snapshot()) if (row.PK === "CONFIG") await table.write([{ delete: { PK: row.PK, SK: row.SK }, guard: { always: true } }]);
      const members = new Set((await Promise.all((await repo.listTenants()).map((t) => repo.listMembers(t.id)))).flat().map((m) => m.email.toLowerCase()));
      const cast = c.header.cast.filter((p) => p.key !== "op" && members.has(p.email.toLowerCase()));
      accountsFor(d, cast.map((p) => p.email));
      d.people.push(...cast.map((p) => ({ email: p.email.toLowerCase(), name: p.name, what: `${p.access ?? "no access"} at ${c.header.org.name}` })));
    }
    const site = await offlineSite({ ...d, now, rows: table.snapshot(), files: storage.files as Data["files"] });
    // The first pass catches up on what fell due; a second hour leaves nothing waiting
    await site.advance("1h");
    return site.snapshot();
  },

  // One invoice nobody has paid, past its due date with its reminders sent, and one not due yet
  async "overdue-invoice"() {
    const d = await base("An overdue invoice: Larkspur Dental owes a deposit that was due two weeks ago, and has a second invoice not due yet.", "2027-03-01T15:00:00Z");
    const site = await offlineSite(d);
    const [admin, editor] = ["ruth.calloway@larkspur.example", "devon.pike@larkspur.example"];
    const { op, org } = await organization(site, "Larkspur Dental", [
      { email: admin, name: "Ruth Calloway", title: "Practice manager", access: "admin" },
      { email: editor, name: "Devon Pike", title: "Front desk", access: "editor" },
    ], [admin, editor]);
    const p = await op("POST", `/t/${org.id}/projects`, { name: "Online booking", template: "blank", flow: "core", summary: "Patients book and move their own visits." });
    const invoice = async (call: typeof op, type: string, text: string, unitCents: number, termsDays: number) => {
      const made = await call("POST", `/t/${org.id}/projects/${p.id}/invoices`, { type, lines: [{ text, qty: 1, unitCents }], termsDays });
      await call("POST", `/t/${org.id}/projects/${p.id}/invoices/${made.id}/issue`, { version: made.version });
    };
    await invoice(op, "deposit", "Deposit: a quarter of the fixed price", 240_000, 14);
    await site.advance("26d");
    await invoice(await as(site, OPERATOR), "progress", "First working version", 360_000, 30);
    await site.advance("2d");
    d.people.push({ email: admin, name: "Ruth Calloway", what: "admin at Larkspur Dental, who can pay" }, { email: editor, name: "Devon Pike", what: "editor at Larkspur Dental" });
    return site.snapshot();
  },

  // One person in each standing an organization can have
  async "several-members"() {
    const d = await base("Several members: Copper Kettle Catering has an admin, an approver, an editor, a viewer, someone invited, someone suspended, and someone whose access was turned off.", "2027-04-05T14:00:00Z");
    const site = await offlineSite(d);
    const at = (who: string) => `${who}@copperkettle.example`;
    const people = [
      { email: at("nora.whitlock"), name: "Nora Whitlock", title: "Owner", access: "admin", what: "admin" },
      { email: at("samir.haddad"), name: "Samir Haddad", title: "Finance lead", access: "editor", what: "editor who decides for the project" },
      { email: at("june.alvarado"), name: "June Alvarado", title: "Kitchen manager", access: "editor", what: "editor" },
      { email: at("theo.brandt"), name: "Theo Brandt", title: "Bookkeeper", access: "viewer", what: "viewer" },
      { email: at("ines.moreau"), name: "Ines Moreau", title: "Event planner", access: "editor", what: "invited, and hasn't signed in yet" },
      { email: at("cal.rivers"), name: "Cal Rivers", title: "Driver", access: "viewer", what: "suspended" },
      { email: at("pat.donnelly"), name: "Pat Donnelly", title: "Former chef", access: "editor", what: "access turned off" },
    ];
    const { op, org, ids } = await organization(site, "Copper Kettle Catering", people.map(({ what: _what, ...p }) => p), people.map((p) => p.email).filter((e) => !e.startsWith("ines.")));
    const p = await op("POST", `/t/${org.id}/projects`, { name: "Order board", template: "blank", flow: "core", summary: "One board for every event's order, from quote to van." });
    const project = await site.repo.getProject(org.id, p.id);
    // Who approves is the client's to say
    const nora = await as(site, at("nora.whitlock"));
    await nora("PATCH", `/t/${org.id}/projects/${p.id}`, { version: must(project).version, people: [{ userId: ids.get(at("samir.haddad")), role: "decision_maker" }, { userId: ids.get(at("june.alvarado")), role: "tech_contact" }] });
    await op("POST", `/orgs/${org.id}/members/${ids.get(at("cal.rivers"))}/suspend`, { note: "Asked to pause the account." });
    const former = await site.repo.getMember(org.id, must(ids.get(at("pat.donnelly"))));
    await nora("PATCH", `/t/${org.id}/members/${must(former).userId}`, { version: must(former).version, status: "deactivated" });
    await site.advance("1h");
    d.people.push(...people.map(({ email, name, what }) => ({ email, name, what })));
    return site.snapshot();
  },
};

/** The data files' names, and how to make one */
export const recipes = Object.keys(RECIPES);
export const make = (name: string) => must(RECIPES[name])();


if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const asked = process.argv.slice(2);
  const unknown = asked.filter((n) => !RECIPES[n]);
  if (unknown.length) throw new Error(`no recipe for ${unknown.join(", ")}. There are: ${recipes.join(", ")}`);
  for (const name of asked.length ? asked : recipes) {
    console.log(name);
    const data = await make(name);
    // Mail sent before the file begins keeps its words, not its layout, which is most of a file's size
    for (const m of data.mail) m.html = "";
    saveData(join(DATA_DIR, `${name}.json`), data);
    console.log(`  ${data.rows.length} records, ${data.people.length} people, ${data.mail.length} messages, ${data.files.size} files`);
  }
}
