// apps/api/src/playback.test.ts - Play it back over the sample organizations, and who may see what: a person's every
// past day holds only cards they can open today, the last day is the board as it is, and no amount is in any of it.
// Memory store, synthetic text. The day-by-day truth is checked in cases/playback.test.ts.


import { boardOn, onBoard, plusDays, type Item, type Playback } from "@1neon/domain";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seedMatris } from "./fixtures/matris.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


const OPS = ["pradeep@neon1.tech", "neon1llc.test@gmail.com"];
const OP = OPS[0]!;
let app: ReturnType<typeof createApp>;
let repo: Repo;
// Every sample organization: neon1's own, the seed's clients and prospect, and MATRIS
let orgs: string[];

beforeAll(async () => {
  repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  const m = await seedMatris(repo, { operators: OPS });
  orgs = [...new Set([s.neon1.id, s.acme.id, s.harbor.id, m.tenant.id])];
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: OPS, devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
});

const send = caller(() => app);
const call = (method: string, path: string, body?: unknown, as = OP) => send(as, method, path, body);
const daysOf = (p: Playback) => { const out: string[] = []; for (let d = p.from; d <= p.to; d = plusDays(d, 1)) out.push(d); return out; };
const face = (c: { id: string; title: string; status: string; dueDate?: string | undefined }) => ({ id: c.id, title: c.title, status: c.status, dueDate: c.dueDate });

describe("GET /t/:tid/projects/:pid/playback", () => {
  it("on every sample project, for neon1 and for each member: only cards they can open, ending on the board as it is, with no amounts", async () => {
    let boards = 0, past = 0;
    for (const tid of orgs) {
      const people = [OP, ...(await repo.listMembers(tid)).filter((m) => m.status === "joined").map((m) => m.email)];
      for (const p of await repo.listProjects(tid)) {
        const path = `/t/${tid}/projects/${p.id}`;
        const outcomes = new Set((await repo.listDeliverables(tid, p.id)).map((d) => d.id));
        for (const who of people) {
          const open = await call("GET", path, undefined, who), seen = await call("GET", `${path}/playback`, undefined, who);
          expect(seen.status, `${p.key} as ${who}`).toBe(open.status);
          if (open.status !== 200) continue;
          const theirs: Item[] = open.json.items, ids = new Set(theirs.map((i) => i.id)), pb: Playback = seen.json;
          boards++;
          expect(JSON.stringify(pb)).not.toMatch(/[$€£]\s?\d/);
          for (const m of pb.moments) expect(ids.has(m.target) || m.target === p.id || outcomes.has(m.target), `${p.key} as ${who}: a moment about ${m.target}`).toBe(true);
          for (const s of pb.steps) expect(ids.has(s.id)).toBe(true);
          for (const day of daysOf(pb)) {
            const cards = boardOn(pb, day).cards;
            past += cards.length;
            for (const c of cards) expect(ids.has(c.id), `${p.key} as ${who} on ${day}: ${c.title}`).toBe(true);
          }
          const now = theirs.filter((i) => onBoard(i.kind) && !i.archivedAt).map(face).sort((a, b) => a.id.localeCompare(b.id));
          expect(boardOn(pb, pb.to).cards.map(face).sort((a, b) => a.id.localeCompare(b.id))).toEqual(now);
          expect(boardOn(pb, pb.to).stageId).toBe(p.stageId);
        }
      }
    }
    expect(boards).toBeGreaterThan(20);
    expect(past).toBeGreaterThan(1000);
  }, 120_000);

  it("drops a deleted card from every past day, with its name and every edit to it", async () => {
    const tid = orgs[1]!, p = (await repo.listProjects(tid))[0]!, path = `/t/${tid}/projects/${p.id}`;
    const made = (await call("POST", `${path}/items`, { kind: "task", title: "Zebra crossing audit" })).json;
    const edited = (await call("PATCH", `${path}/items/${made.id}`, { version: made.version, status: "doing" })).json;
    const before: Playback = (await call("GET", `${path}/playback`)).json;
    expect(before.steps.some((s) => s.id === made.id && s.set.status === "doing" && s.was.status === "open")).toBe(true);
    expect((await call("DELETE", `${path}/items/${made.id}?version=${edited.version}`)).status).toBeLessThan(300);
    const after = JSON.stringify((await call("GET", `${path}/playback`)).json);
    expect(after).not.toContain(made.id);
    expect(after).not.toContain("Zebra");
  });

  it("is refused to someone outside the organization, like the project itself, and changes nothing", async () => {
    const tid = orgs[1]!, p = (await repo.listProjects(tid))[0]!, path = `/t/${tid}/projects/${p.id}`;
    const stranger = "nobody@elsewhere.example";
    expect((await call("GET", `${path}/playback`, undefined, stranger)).status).toBe((await call("GET", path, undefined, stranger)).status);
    expect((await call("GET", `${path}/playback`, undefined, stranger)).status).toBeGreaterThanOrEqual(400);
    expect((await call("GET", `/t/${tid}/projects/pnothing/playback`)).status).toBe(404);
    const rows = (await repo.listAllAudit(tid)).length;
    await call("GET", `${path}/playback`);
    expect((await repo.listAllAudit(tid)).filter((e) => e.tier !== "access").length).toBe(rows);
  });
});
