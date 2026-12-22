// apps/api/src/workdue.test.ts - The due-soon email and Home's assigned work: who gets it, when, and what it names.

import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { sweepWorkDue, workDueEmail, dueWords } from "./routes/workdue.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Config } from "./config.ts";

const OP = "pradeep@neon1.tech";
const cfg: Config = { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let mailer: MemoryMailer;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  mailer = new MemoryMailer();
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage() });
});

// Weekday mornings in New York: Monday March 1, 2027 onward (Friday is the 5th)
const at = (day: number, hour = 15) => new Date(Date.UTC(2027, 2, day, hour));
const day = (n: number) => `2027-03-${String(n).padStart(2, "0")}`;
const pass = (when: Date) => sweepWorkDue({ repo, d: { mailer } as never, cfg }, when);

/** A client member of the organization, and an open project of it */
async function setup() {
  const member = (await repo.listMembers(s.acme.id)).find((m) => m.status === "joined" && !m.email.includes("neon1.tech") && m.access !== "viewer")!;
  const project = (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!;
  const base = (await repo.listItems(project.tenantId, project.id))[0]!;
  // The seed's own dated work would add rows to every email
  for (const p of await repo.listProjects(s.acme.id)) for (const i of await repo.listItems(p.tenantId, p.id)) await repo.table.write([{ delete: { PK: `T#${p.tenantId}#P#${p.id}`, SK: `ITEM#${i.id}` } }]);
  let n = 0;
  const give = async (due: string | undefined, over: Record<string, unknown> = {}) => {
    const item = { ...base, id: `i_due${++n}`, kind: "task" as const, title: `Task ${n}`, status: "open", assigneeId: member.userId, dueDate: due, fields: {}, version: 1, parentId: undefined, ...over };
    await repo.table.write([repo.itemOp(item as never, { create: true })]);
    return item;
  };
  return { member, project, give };
}

const sentTo = (email: string) => mailer.sent.filter((m) => m.to === email && m.subject.startsWith("Work due"));

describe("the due-soon email", () => {
  it("names overdue work and work due tomorrow, and leaves the rest of the week out", async () => {
    const { member, give } = await setup();
    await give(day(1));
    await give(day(3));
    await give(day(5));
    expect(await pass(at(2))).toMatchObject({ sent: 1 });
    const [mail] = sentTo(member.email);
    expect(mail!.text).toContain("Task 1");
    expect(mail!.text).toContain("Task 2");
    expect(mail!.text).not.toContain("Task 3");
    expect(mail!.text).toContain("Overdue 1 day");
    expect(mail!.text).toContain("Due tomorrow");
    expect(mail!.subject).toBe("Work due: Harborline Outfitters");
  });

  it("goes once a day per person, however many passes run", async () => {
    const { member, give } = await setup();
    await give(day(3));
    await pass(at(2));
    await pass(at(2, 16));
    await sweepWorkDue({ repo, d: { mailer } as never, cfg }, at(2, 17), { only: (await repo.getTenant(s.acme.id))! });
    expect(sentTo(member.email)).toHaveLength(1);
    await pass(at(3));
    expect(sentTo(member.email)).toHaveLength(2);
  });

  it("holds outside weekday sending hours, and Friday looks ahead to Monday", async () => {
    const { member, give } = await setup();
    await give(day(8));
    await pass(at(2, 3));
    await pass(at(6, 15));
    await pass(at(7, 15));
    expect(sentTo(member.email)).toHaveLength(0);
    await pass(at(5));
    expect(sentTo(member.email)).toHaveLength(1);
  });

  it("leaves out finished, undated, unassigned, other people's, and closed or paused projects' work", async () => {
    const { member, project, give } = await setup();
    await give(day(3), { status: "done" });
    await give(undefined);
    await give(day(3), { assigneeId: undefined });
    await give(day(3), { assigneeId: "someone-else" });
    await pass(at(2));
    expect(sentTo(member.email)).toHaveLength(0);
    await give(day(3));
    await repo.saveProject({ ...project, paused: { at: at(1).toISOString(), by: "u", reason: "other" } as never, version: project.version + 1 }, { version: project.version });
    await pass(at(2, 16));
    expect(sentTo(member.email)).toHaveLength(0);
  });

  it("respects the person's choice, a suspended organization or account, and never reaches neon1", async () => {
    const { member, give } = await setup();
    await give(day(3));
    const u = (await repo.getUser(member.userId))!;
    await repo.table.write([{ put: { PK: `USER#${u.id}`, SK: "PROFILE", ...u, notify: { workdue: { email: false, sms: false } }, type: "user" }, guard: { always: true } }]);
    await pass(at(2));
    expect(sentTo(member.email)).toHaveLength(0);
    await repo.table.write([{ put: { PK: `USER#${u.id}`, SK: "PROFILE", ...u, notify: {}, type: "user" }, guard: { always: true } }]);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, suspended: { at: at(1).toISOString(), why: "super" } as never, version: t.version + 1 }, t.version);
    await pass(at(2, 16));
    expect(sentTo(member.email)).toHaveLength(0);
    expect(mailer.sent.filter((m) => m.to === OP)).toHaveLength(0);
  });

  it("is given back when the mail service refuses, so the next pass tries again", async () => {
    const { member, give } = await setup();
    await give(day(3));
    const real = mailer.send.bind(mailer);
    mailer.send = (async () => { throw new Error("refused"); }) as never;
    await pass(at(2));
    mailer.send = real;
    await pass(at(2, 16));
    expect(sentTo(member.email)).toHaveLength(1);
  });
});

describe("how it reads", () => {
  it("says how late or soon", () => {
    expect(dueWords("2027-03-01", "2027-03-03")).toBe("Overdue 2 days");
    expect(dueWords("2027-03-03", "2027-03-03")).toBe("Due today");
    expect(dueWords("2027-03-04", "2027-03-03")).toBe("Due tomorrow");
    expect(dueWords("2027-03-08", "2027-03-05")).toBe("Due Monday");
  });

  it("is one headline and a link to the item", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const { project, give } = await setup();
    const i = await give(day(3));
    const mail = workDueEmail(t, [{ p: project, i: i as never }], day(2), "https://example.invalid/1NEON/");
    expect(mail.text).toContain("1 item is due");
    expect(mail.text).toContain(`/o/${t.slug}/projects/FLOW-1/execute#item-${i.id}`);
  });
});

describe("Home's assigned work", () => {
  it("lists the caller's late and soon work, soonest first, with the true total and the projects it is on", async () => {
    const { member, give } = await setup();
    const today = new Date().toISOString().slice(0, 10);
    const plus = (n: number) => new Date(Date.parse(`${today}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    for (const n of [5, -2, 20, 1, 0, 3, 2]) await give(plus(n));
    const res = await app.request(`/1NEON/api/t/${s.acme.id}/workspace`, { headers: { "x-1neon": "1", "x-dev-user": member.email } });
    const body = (await res.json()) as { assigned: { rows: { dueDate: string }[]; total: number; projects: string[] }; waitingTotal: number };
    expect(body.assigned.total).toBe(6);
    expect(body.assigned.rows.map((r) => r.dueDate)).toEqual([plus(-2), plus(0), plus(1), plus(2), plus(3)]);
    expect(body.assigned.projects).toEqual(["FLOW-1"]);
    // Everything assigned still waits on them, the later one included
    expect(body.waitingTotal).toBeGreaterThanOrEqual(7);
  });
});
