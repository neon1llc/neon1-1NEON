// apps/api/src/matris.test.ts - The MATRIS fixture (fixtures/matris.ts) against the real API: every page's
// reads succeed for every role, and the edge cases it exists for are really there. Memory table only.


import { beforeAll, describe, expect, it } from "vitest";
import { PRIORITY_ORDER, deliverableProgress, isOverdue, relationsOf, runView, triageOf } from "@1neon/domain";
import { createApp } from "./app.ts";
import { MATRIS_SLUG, PEOPLE, matrisEmail, seedMatris } from "./fixtures/matris.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OPS = ["pradeep@neon1.tech", "neon1llc.test@gmail.com"];
const as = (key: string) => matrisEmail(OPS[1]!, PEOPLE.find((p) => p.key === key)!.tag);
let repo: Repo;
let app: ReturnType<typeof createApp>;
let m: Awaited<ReturnType<typeof seedMatris>>;
let base: string;

beforeAll(async () => {
  repo = new Repo(new MemoryTable());
  m = await seedMatris(repo, { operators: OPS });
  base = `/t/${m.tenant.id}`;
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: OPS, devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
});

// Call the API as one person
async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  let json: unknown;
  try { json = text ? JSON.parse(text) : undefined; } catch { json = text; }
  return { status: r.status, json };
}


describe("MATRIS fixture", () => {
  it("is one client organization with everyone Pradeep named", async () => {
    expect(m.tenant.slug).toBe(MATRIS_SLUG);
    const members = await repo.listMembers(m.tenant.id);
    for (const p of PEOPLE) expect(members.find((x) => x.email === as(p.key))?.access, p.key).toBe(p.access);
    expect(members.find((x) => x.email === as("sirus"))?.suspended?.why).toBe("abuse");
  });

  it("reads cleanly on every signed-in page, for every role that can sign in", async () => {
    const people = [OPS[1]!, ...["jorgeus", "neil", "felicity", "lennon", "sirus", "ines"].map(as)];
    const pages = ["/me", base, `${base}/workspace`, `${base}/projects`, `${base}/notifications`, `${base}/upcoming`, `${base}/calendar`, `${base}/docs`, `${base}/members`, `${base}/activity`, `${base}/insights`, `${base}/chat`, `${base}/agreement`, `${base}/requests`, `${base}/keep`, `${base}/recommission`];
    for (const who of people) {
      for (const path of pages) {
        const r = await call(who, "GET", path);
        expect([200, 403], `${who} ${path}: ${JSON.stringify(r.json).slice(0, 200)}`).toContain(r.status);
      }
      // Every live project opens
      for (const p of Object.values(m.projects).filter((x) => !x.deletedAt)) {
        const r = await call(who, "GET", `${base}/projects/${p.id}`);
        expect(r.status, `${who} ${p.key}: ${JSON.stringify(r.json).slice(0, 300)}`).toBe(200);
      }
    }
    // super's own views
    for (const path of ["/all/projects", "/chat/inbox", "/suspensions", "/prospects"]) expect((await call(OPS[1]!, "GET", path)).status, path).toBe(200);
  }, 120_000);

  it("holds the edge cases it exists for", async () => {
    // An overdue proposal waiting on Felicity, the decision maker
    expect(JSON.stringify((await call(as("felicity"), "GET", `${base}/workspace`)).json)).toContain("SRC-1");
    // The board is over its Build limit
    const build = Object.values(m.projects).filter((p) => p.stageId === "build" && !p.archived && !p.deletedAt);
    expect(build.length).toBeGreaterThan(m.tenant.stages.find((s) => s.id === "build")!.wipLimit!);
    // Every way of working is present
    for (const lens of ["page", "board", "timeline", "steps"]) expect(Object.values(m.projects).some((p) => p.lens === lens), lens).toBe(true);
    // Sirus reads but can't post, and his request to come back is waiting for super
    expect((await call(as("sirus"), "POST", `${base}/chat`, { body: "hello" })).status).toBeGreaterThanOrEqual(400);
    expect(JSON.stringify((await call(OPS[1]!, "GET", "/suspensions")).json)).toContain("Sirus Hill");
    // A page saved to Files is one file the page and Files both show
    const pf = ((await call(OPS[1]!, "GET", `${base}/docs`)).json as { docs: { name: string; pageId?: string }[] }).docs.find((d) => d.pageId);
    expect(pf?.name).toBe("Field crew onboarding guide.md");
    // Only the ready files carry bytes to upload
    expect(m.files.length).toBeGreaterThanOrEqual(5);
  });

  it("plans TANK-1 into a running part and the next, tasks in each", async () => {
    const tank = m.projects["TANK-1"]!;
    const read = (await call(as("lennon"), "GET", `${base}/projects/${tank.id}/parts`)).json as { parts: { state: string; progress: { total: number } }[] };
    expect(read.parts.map((s) => s.state)).toEqual(["current", "upcoming"]);
    for (const s of read.parts) expect(s.progress.total).toBeGreaterThan(0);
  });

  it("holds risks in each work state, with ratings, mitigation, ownership, and an outcome link", async () => {
    const morph = m.projects["MORPH-1"]!;
    const apoc = m.projects["APOC-1"]!;
    const morphRisks = (await repo.listItems(m.tenant.id, morph.id)).filter((i) => i.kind === "risk");
    expect(morphRisks.map((i) => i.status).sort()).toEqual(["doing", "done", "open"]);
    expect(morphRisks.find((i) => i.status === "open")).toMatchObject({ assigneeId: expect.any(String), fields: { likelihood: "high", impact: "high", mitigation: expect.any(String) } });
    expect(morphRisks.find((i) => i.status === "done")?.fields.became).toBeTruthy();
    expect((await repo.listItems(m.tenant.id, apoc.id)).some((i) => i.kind === "risk")).toBe(true);
  });

  it("holds the work-planning states: labels, deliverables, sub-items, relations, requests, archive, and saved views", async () => {
    const tank = m.projects["TANK-1"]!;
    const morph = m.projects["MORPH-1"]!;
    const today = new Date().toISOString().slice(0, 10);
    const items = await repo.listItems(m.tenant.id, tank.id);
    const labels = await repo.listLabels(m.tenant.id, tank.id);
    const delivs = await repo.listDeliverables(m.tenant.id, tank.id);
    const rels = await repo.listRelations(m.tenant.id, tank.id);
    const work = items.filter((i) => i.kind === "task");

    // Six labels over several colors, two nested under one group
    expect(labels).toHaveLength(6);
    expect(new Set(labels.map((l) => l.color)).size).toBeGreaterThanOrEqual(5);
    expect(labels.filter((l) => l.parentId)).toHaveLength(2);
    // Every state and priority, with dates spread, overdue open work, cancelled work, due-only and undated items
    for (const st of ["backlog", "open", "doing", "done", "cancelled"]) expect(work.some((i) => i.status === st), st).toBe(true);
    for (const p of PRIORITY_ORDER) expect(work.some((i) => (i.priority ?? "none") === p), p).toBe(true);
    expect(work.filter((i) => isOverdue(i, today)).length).toBeGreaterThanOrEqual(3);
    expect(work.filter((i) => i.status === "cancelled").length).toBeGreaterThanOrEqual(3);
    expect(work.filter((i) => i.dueDate && !i.startDate).length).toBeGreaterThanOrEqual(3);
    expect(work.filter((i) => !i.dueDate && !i.startDate).length).toBeGreaterThanOrEqual(3);
    expect(work.some((i) => !i.assigneeId)).toBe(true);
    expect(new Set(work.map((i) => i.assigneeId).filter(Boolean)).size).toBeGreaterThanOrEqual(4);
    // Sub-items two levels deep, with estimates and logged hours
    const byId = new Map(items.map((i) => [i.id, i]));
    expect(items.some((i) => i.parentId && byId.get(byId.get(i.parentId)?.parentId ?? "")?.id)).toBe(true);
    expect(work.some((i) => i.estimateHours && i.loggedHours)).toBe(true);
    // Three deliverables: one overdue and still open, one finished; items in the existing parts
    expect(delivs).toHaveLength(3);
    const prog = (d: (typeof delivs)[number]) => deliverableProgress(d, items);
    expect(delivs.some((d) => d.dueDate! < today && prog(d).done < prog(d).total)).toBe(true);
    expect(delivs.some((d) => prog(d).total > 0 && prog(d).done === prog(d).total)).toBe(true);
    const parts = await repo.listParts(m.tenant.id, tank.id);
    for (const s of parts) expect(items.some((i) => i.partId === s.id && i.parentId), s.name).toBe(true);
    // Relations of every type, read from both sides
    expect(new Set(rels.map((r) => r.kind))).toEqual(new Set(["blocks", "relates_to", "duplicate_of"]));
    const views = new Set(rels.flatMap((r) => [relationsOf(r.from, rels), relationsOf(r.to, rels)]).flat().map((r) => r.type));
    for (const t of ["blocks", "blocked_by", "relates_to", "duplicate_of", "duplicated_by"]) expect(views.has(t as never), t).toBe(true);
    // Requests in each triage state, the decline with its reason and the duplicate pointing at an original
    const reqs = items.filter((i) => i.kind === "request");
    const states = reqs.map((r) => triageOf(r, today));
    expect(states.filter((s) => s === "pending")).toHaveLength(3);
    for (const s of ["accepted", "declined", "snoozed", "duplicate"]) expect(states.filter((x) => x === s), s).toHaveLength(1);
    expect(reqs.find((r) => r.triage?.state === "declined")?.triage?.note).toBeTruthy();
    expect(byId.get(reqs.find((r) => r.triage?.state === "duplicate")!.triage!.duplicateOf!)?.kind).toBe("request");
    // A project with nothing planned reads empty everywhere
    const roof = m.projects["ROOF-1"]!;
    expect(await repo.listItems(m.tenant.id, roof.id)).toHaveLength(0);
    expect(await repo.listDeliverables(m.tenant.id, roof.id)).toHaveLength(0);
    expect(await repo.listParts(m.tenant.id, roof.id)).toHaveLength(0);
    // Two archived: one done, one cancelled
    expect(items.filter((i) => i.archivedAt).map((i) => i.status).sort()).toEqual(["cancelled", "done"]);
    // PWR-1: what TANK-1 does not hold
    const pwr = m.projects["PWR-1"]!;
    const pi = await repo.listItems(m.tenant.id, pwr.id);
    const pl = await repo.listLabels(m.tenant.id, pwr.id);
    const pd = await repo.listDeliverables(m.tenant.id, pwr.id);
    const pp = await repo.listParts(m.tenant.id, pwr.id);
    const pr = await repo.listRelations(m.tenant.id, pwr.id);
    expect(Math.max(...pl.map((l) => l.name.length))).toBeGreaterThanOrEqual(36);
    expect(Math.max(...pi.map((i) => i.labelIds?.length ?? 0))).toBeGreaterThanOrEqual(4);
    // A chain of three blocks: each task is the target of one and the source of the next
    const chain = pr.filter((r) => r.kind === "blocks");
    expect(chain.some((r) => chain.some((q) => q.to === r.from) && chain.some((q) => q.from === r.to))).toBe(true);
    const days = new Map<string, number>();
    for (const i of pi.filter((x) => x.dueDate)) days.set(i.dueDate!, (days.get(i.dueDate!) ?? 0) + 1);
    expect(Math.max(...days.values())).toBeGreaterThanOrEqual(7);
    // Deliverables at 100%, partway, 0%, and with no work at all
    const pdp = pd.map((d) => deliverableProgress(d, pi));
    expect(pdp.some((x) => x.total > 0 && x.done === x.total)).toBe(true);
    expect(pdp.some((x) => x.done > 0 && x.done < x.total)).toBe(true);
    expect(pdp.some((x) => x.total > 0 && x.done === 0)).toBe(true);
    expect(pdp.some((x) => x.total === 0)).toBe(true);
    // Parts over, running, next, and empty, none overlapping
    expect(pp.some((s) => s.endDate < today)).toBe(true);
    expect(pp.some((s) => s.startDate <= today && s.endDate >= today)).toBe(true);
    expect(pp.some((s) => s.startDate > today && pi.some((i) => i.partId === s.id))).toBe(true);
    expect(pp.some((s) => !pi.some((i) => i.partId === s.id))).toBe(true);
    // Work with no date, owner, label, part, or deliverable; a done task put away
    expect(pi.some((i) => i.kind === "task" && !i.dueDate && !i.assigneeId && !i.labelIds?.length && !i.partId && !i.deliverableId)).toBe(true);
    expect(pi.filter((i) => i.archivedAt)).toHaveLength(1);
    // The smaller set on MORPH-1
    expect(await repo.listLabels(m.tenant.id, morph.id)).toHaveLength(3);
    // The plan's own, the pilot (a dated outcome, as milestones are retired), and three whose dates held or moved
    expect(await repo.listDeliverables(m.tenant.id, morph.id)).toHaveLength(5);
    expect((await repo.listRelations(m.tenant.id, morph.id)).length).toBeGreaterThan(0);

    // Each operator keeps three personal saved views that run against the items
    for (const u of [m.neon1, m.pradeep]) {
      const saved = (await repo.listViews(m.tenant.id, u.id)).filter((v) => v.visibility === "personal");
      expect(saved.map((v) => v.name).sort()).toEqual(["Battery risks", "Overdue", "Waiting on client by deliverable"]);
      for (const v of saved) expect(runView(v, v.projectId === pwr.id ? pi : items, today).length, v.name).toBeGreaterThan(0);
    }
    // Three views are shared with a project; each finds work, two through the None filters
    const shared = (await repo.listAllViews(m.tenant.id)).filter((v) => v.visibility === "shared");
    expect(shared.map((v) => `${v.name}:${v.userId === m.pradeep.id ? "pradeep" : "neon1"}`).sort()).toEqual(["Loose work:neon1", "No deliverable, high or urgent:pradeep", "Not in a part yet:pradeep"]);
    for (const v of shared) expect(runView(v, v.projectId === pwr.id ? pi : items, today).flatMap((g) => g.items).length, v.name).toBeGreaterThan(0);

    // Every role that can sign in reads all of it without errors (views are neon1's alone)
    for (const who of [OPS[1]!, ...["jorgeus", "neil", "felicity", "lennon", "sirus", "ines"].map(as)]) {
      for (const p of [tank, morph, pwr]) {
        for (const path of ["labels", "deliverables", "parts", "relations", "progress", "items"]) {
          const r = await call(who, "GET", `${base}/projects/${p.id}/${path}`);
          expect([200, 404], `${who} ${p.key} ${path}: ${JSON.stringify(r.json).slice(0, 200)}`).toContain(r.status);
          expect(r.status, `${who} ${p.key} ${path}`).toBeLessThan(500);
        }
      }
      expect((await call(who, "GET", `${base}/views`)).status, `${who} views`).toBeLessThan(500);
    }
    expect(((await call(OPS[1]!, "GET", `${base}/views`)).json as { views: unknown[] }).views.length).toBeGreaterThanOrEqual(2);
  });
});

describe("MATRIS copies work between its projects", () => {
  it("holds a copy in TANK-1 with both projects' activity lines, and copies another across by its roles", async () => {
    const projects = await repo.listProjects(m.tenant.id);
    const tank = projects.find((p) => p.key === "TANK-1")!, pwr = projects.find((p) => p.key === "PWR-1")!;
    const title = "Photograph the meter readings before the tests";
    expect((await repo.listItems(m.tenant.id, tank.id)).filter((i) => i.title === title).length).toBe(1);
    expect((await repo.listAudit(m.tenant.id, 500)).filter((e) => e.action === "item.duplicated").map((e) => e.summary).sort()).toEqual([`PWR-1: duplicated "${title}" to TANK-1`, `TANK-1: duplicated from PWR-1: "${title}"`]);
    const src = (await repo.listItems(m.tenant.id, pwr.id)).find((i) => i.title === title)!;
    const path = `${base}/projects/${pwr.id}/items/${src.id}/duplicate`;
    expect((await call(as("ines"), "POST", path, { version: src.version, toProjectId: tank.id })).status).toBe(403);
    const r = await call(as("felicity"), "POST", path, { version: src.version, toProjectId: tank.id });
    expect(r.status).toBe(201);
    expect(await repo.getItem(m.tenant.id, pwr.id, src.id)).toMatchObject({ version: src.version });
  });
});


describe("MATRIS moves work between its projects", () => {
  it("holds a task already moved in, and moves another across by its roles", async () => {
    const projects = await repo.listProjects(m.tenant.id);
    const tank = projects.find((p) => p.key === "TANK-1")!, pwr = projects.find((p) => p.key === "PWR-1")!;
    const came = (await repo.listItems(m.tenant.id, pwr.id)).find((i) => i.title === "Count the spare door sensors at the depot")!;
    expect((await repo.listComments(m.tenant.id, pwr.id, came.id)).length).toBe(1);
    expect((await repo.listAudit(m.tenant.id, 500)).filter((e) => e.action === "item.moved").map((e) => e.summary).sort()).toEqual([`PWR-1: moved "${came.title}" here from TANK-1`, `TANK-1: moved "${came.title}" to PWR-1`]);

    // Reporting exists only in TANK-1: the move makes it in PWR-1, and a viewer can't move anything
    const report = (await repo.listItems(m.tenant.id, tank.id)).find((i) => i.title === "Monthly openings report")!;
    const path = `${base}/projects/${tank.id}/items/${report.id}/move`;
    expect((await call(as("ines"), "POST", path, { version: report.version, toProjectId: pwr.id })).status).toBe(403);
    expect((await call(as("felicity"), "POST", path, { version: report.version, toProjectId: pwr.id })).status).toBe(200);
    const now = (await repo.getItem(m.tenant.id, pwr.id, report.id))!;
    expect(now.projectId).toBe(pwr.id);
    const labels = await repo.listLabels(m.tenant.id, pwr.id);
    expect(labels.filter((l) => l.name === "Reporting")).toHaveLength(1);
    expect(now.labelIds).toEqual([labels.find((l) => l.name === "Reporting")!.id]);
    expect(await repo.getItem(m.tenant.id, tank.id, report.id)).toBeUndefined();
  });
});
