// apps/web/src/live/seed.ts - The live playback's starting point: neon1, and a new client, the
// made-up organization of the scenario in play (scenario.ts). The whole project starts with its
// decision maker signed up and nothing else; each short demo starts where its one thing begins (an
// invitation waiting in her inbox, or her account with no second step yet).


import { changeRecord, DEFAULT_STAGES, formatClientId, Item, itemChanges, newId, Project, type Member, type Tenant, type User } from "@1neon/domain";
import { inviteEmail } from "../../../api/src/emails.ts";
import type { MemoryMailer } from "../../../api/src/local.ts";
import type { Repo } from "../../../api/src/store/repo.ts";
import type { LiveSession } from "./signin.ts";
import { COLLEAGUE, OWNER, S } from "./scenario.ts";
import { PLAY } from "./where.ts";


// The people in the story, by email
export const PRADEEP = "hello@neon1.tech";
// The client's decision maker and the teammate she invites (scenario.ts)
export { COLLEAGUE, OWNER };


/**
 * neon1 and the client. Returns the session a short demo starts with (the owner's, not yet confirmed),
 * or nothing for the whole project, which signs in by picking a person
 */
export async function liveSeed(repo: Repo, mailer: MemoryMailer): Promise<LiveSession | undefined> {
  const invite = PLAY.show === "invite";
  const short = PLAY.show !== "project";
  const t0 = new Date(Date.now() - 86_400_000).toISOString();
  const user = (email: string, name: string, title: string, fresh = false): User => ({
    id: newId("u"), email, name, title, phone: "", operator: false,
    // The whole project's owner is set up already; a short demo's owner has no second step yet,
    // and an invitee hasn't seen the welcome tour
    strongAuth: !short, theme: "providence", menu: "default", tour: fresh ? undefined : "done",
    version: 1, createdAt: t0, updatedAt: t0, updatedBy: "seed",
  });
  const pradeep = { ...user(PRADEEP, "neon1", "Engineer"), strongAuth: true };
  // Starting a free account: only neon1 exists, so the sign-up makes the visitor's account from nothing and
  // Pradeep joins it as he does in real use. Nobody is signed in
  if (PLAY.show === "free") {
    await repo.createUser(pradeep);
    const t: Tenant = { id: newId("t"), slug: "neon1", clientId: formatClientId(await repo.nextClientNumber()), name: "neon1", place: "Albany, NY", status: "active", stages: DEFAULT_STAGES, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id };
    await repo.createTenant(t);
    await repo.saveMember({ tenantId: t.id, userId: pradeep.id, email: pradeep.email, name: pradeep.name, title: pradeep.title, access: "admin", status: "joined", invitedBy: pradeep.id, invitedAt: t0, joinedAt: t0, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id }, { create: true });
    return undefined;
  }
  // An invitee has no name yet, so the welcome asks for it the first time she signs in
  const owner = { ...user(OWNER, S.owner.name, S.owner.title, invite), ...(invite ? { name: "" } : {}) };
  for (const u of [pradeep, owner]) await repo.createUser(u);
  // An organization with the default stages and where it's based (so Home doesn't stop to ask for it)
  const org = async (name: string, slug: string, place: string): Promise<Tenant> => {
    const t: Tenant = { id: newId("t"), slug, clientId: formatClientId(await repo.nextClientNumber()), name, place, status: "active", stages: DEFAULT_STAGES, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id };
    await repo.createTenant(t);
    return t;
  };
  const neon1 = await org("neon1", "neon1", "Albany, NY");
  const client = await org(S.org.name, S.org.slug, S.org.place);
  // Both of them are in the client's organization; the owner is its admin (invited, not yet joined, in the invite demo)
  const member = async (t: Tenant, u: User, access: Member["access"], joined = true) => {
    const seen = joined ? new Date().toISOString() : undefined;
    await repo.saveMember({ tenantId: t.id, userId: u.id, email: u.email, name: u.name, title: u.title, access, status: joined ? "joined" : "invited", invitedBy: pradeep.id, invitedAt: t0, joinedAt: joined ? t0 : undefined, lastSeenAt: seen, seenAt: seen, version: 1, createdAt: t0, updatedAt: t0, updatedBy: pradeep.id }, { create: true });
  };
  await member(neon1, pradeep, "admin");
  await member(client, pradeep, "admin");
  await member(client, owner, "admin", !invite);
  // The invitation, waiting in her inbox, written by the same template real invites use
  if (invite) {
    const mail = inviteEmail({ orgName: client.name, inviter: pradeep.name, url: `${location.origin}/1NEON/live/?email=${encodeURIComponent(OWNER)}` });
    await mailer.send(OWNER, mail.subject, mail.text, mail.html);
  }
  // Asking Trin needs work to ask about, and a page needs a project: one mid-build, with something late, something blocked, and something nobody owns
  if (PLAY.show === "trin" || PLAY.show === "page") await trinWork(repo, client, pradeep.id, owner.id);
  // Playing a project back needs a record to play: six weeks of work, each edit written the way a real save writes it
  if (PLAY.show === "playback") await storyWork(repo, client, pradeep, owner);
  // A short demo that starts signed in starts in a session that hasn't confirmed it's her
  if (short && !invite) {
    await repo.saveSession("live-seed", owner.id, false);
    return { id: "live-seed", email: OWNER };
  }
  return undefined;
}


/** The scenario's project in Build, at risk, for Trin to read: work done, and three things stuck */
async function trinWork(repo: Repo, t: Tenant, by: string, owner: string) {
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
  const p = Project.parse({ tenantId: t.id, id: newId("p"), key: S.template.key, name: S.project.name, summary: S.project.today, outcome: S.project.outcome, template: S.template.id, stageId: "build", stageEnteredAt: day(-16), health: "at_risk", rank: "a0", targetDate: day(S.project.dueDays).slice(0, 10), people: [{ userId: owner, role: "decision_maker" }], version: 1, createdAt: day(-40), updatedAt: day(-2), updatedBy: by });
  await repo.saveProject(p, { create: true });
  let rank = 0;
  const item = (kind: Item["kind"], title: string, extra: Partial<Item> = {}) => repo.saveItem(Item.parse({ tenantId: t.id, projectId: p.id, id: newId("i"), kind, title, body: "", status: "open", rank: `a${++rank}`, fields: {}, version: 1, createdAt: day(-20), updatedAt: day(-2), updatedBy: by, ...extra }), { create: true });
  await item("task", "Match every item across the systems once", { status: "done", assigneeId: by, body: S.learned[0]?.[1] ?? "" });
  await item("file_request", S.fileAsk.title, { assigneeId: owner, dueDate: day(-3).slice(0, 10), body: S.fileAsk.body });
  await item("task", "Fill in the items with no ID on file", { dueDate: day(4).slice(0, 10), body: "The item map lists them. Someone who knows the stock fills in each one." });
  await item("task", "Dry run on a week of real exports", { status: "blocked", assigneeId: by, body: "Waiting on the week of exports, so the matching can be tested against the real thing." });
}


/** The scenario's project six weeks in, with the record of how it got there: every entry is built by the same code a real save uses */
async function storyWork(repo: Repo, t: Tenant, neon1: User, owner: User) {
  const day = (n: number, hour = 15) => new Date(Math.floor(Date.now() / 86_400_000) * 86_400_000 + n * 86_400_000 + hour * 3_600_000).toISOString();
  const names = new Map([[neon1.id, neon1.name], [owner.id, owner.name]]);
  const p = Project.parse({ tenantId: t.id, id: newId("p"), key: S.template.key, name: S.project.name, summary: S.project.today, outcome: S.project.outcome, template: S.template.id, stageId: "verify", stageEnteredAt: day(-4), health: "on_track", rank: "a0", targetDate: day(S.project.dueDays).slice(0, 10), people: [{ userId: owner.id, role: "decision_maker" }], version: 1, createdAt: day(-42), updatedAt: day(-2), updatedBy: neon1.id });
  await repo.saveProject(p, { create: true });
  const lane = (id: string) => DEFAULT_STAGES.find((s) => s.id === id)?.name ?? id;
  const ops = [
    repo.auditOp({ tenantId: t.id, actorId: neon1.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${lane("decide")}` }, day(-36)),
    repo.auditOp({ tenantId: t.id, actorId: neon1.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${lane("build")}` }, day(-30)),
    repo.auditOp({ tenantId: t.id, actorId: neon1.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${lane("verify")}` }, day(-4)),
  ];
  let rank = 0;
  // A card as it began, then each edit in order: the record gets the edit's own words, and the card ends as the last edit left it
  const card = (kind: Item["kind"], title: string, born: number, first: Partial<Item>, edits: [at: number, by: User, change: Partial<Item>][]) => {
    let item = Item.parse({ tenantId: t.id, projectId: p.id, id: newId("i"), kind, title, body: "", status: "open", rank: `a${++rank}`, fields: {}, version: 1, createdAt: day(born), updatedAt: day(born), updatedBy: neon1.id, ...first });
    for (const [at, by, change] of edits) {
      const next = Item.parse({ ...item, ...change, version: item.version + 1, updatedAt: day(at), updatedBy: by.id, ...(change.status === "done" ? { completedAt: day(at) } : {}) });
      const record = changeRecord(`${p.key}: updated ${kind.replace("_", " ")} "${next.title}"`, itemChanges(item, next, (id) => names.get(id) ?? "someone"));
      if (record) ops.push(repo.auditOp({ tenantId: t.id, actorId: by.id, action: `${kind}.updated`, target: item.id, ...record }, day(at)));
      item = next;
    }
    ops.push(repo.itemOp(item, { create: true }));
  };
  card("task", "Match every item across the systems once", -40, { assigneeId: neon1.id }, [[-29, neon1, { status: "doing" }], [-21, neon1, { status: "done" }]]);
  card("file_request", S.fileAsk.title, -38, { assigneeId: owner.id, dueDate: day(-24).slice(0, 10), body: S.fileAsk.body }, [[-25, owner, { dueDate: day(-17).slice(0, 10) }], [-18, owner, { status: "done" }]]);
  card("task", "Fill in the items with no ID on file", -38, {}, [[-20, neon1, { assigneeId: owner.id }], [-16, owner, { status: "doing" }], [-9, owner, { status: "done" }]]);
  card("task", "Dry run on a week of real exports", -36, { assigneeId: neon1.id, dueDate: day(-10).slice(0, 10) }, [[-17, neon1, { status: "blocked" }], [-15, neon1, { status: "doing" }], [-11, neon1, { dueDate: day(-6).slice(0, 10) }], [-6, neon1, { status: "done" }]]);
  card("milestone", "First week runs without retyping", -36, { dueDate: day(-5).slice(0, 10) }, [[-5, neon1, { status: "done" }]]);
  card("task", "Compare a second week against the old way", -8, { assigneeId: neon1.id, dueDate: day(3).slice(0, 10) }, [[-3, neon1, { status: "doing" }]]);
  card("task", "Write down who does what each Monday", -8, {}, []);
  await repo.table.write(ops);
}
