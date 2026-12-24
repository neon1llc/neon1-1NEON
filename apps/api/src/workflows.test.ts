// apps/api/src/workflows.test.ts - An organization's workflows: the three issued with 1NEON, choosing one by
// project, by type, or for everything, its own lanes, where projects land when lanes change, and All clients
// staying on neon1's own lanes whatever a client does.


import { BUILT_IN_WORKFLOWS, CORE, DEFAULT_STAGES, ESTABLISHED, FULL, QUICK_LIST, flowOf, placeIn, stagesFor, workflowsOf, type Blueprint, type Project, type Tenant, type Workflow } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
});

async function call(method: string, path: string, body?: unknown, as = OP) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
const org = async () => (await repo.getTenant(s.acme.id))!;
const save = async (workflows: Workflow[], scheme: { default?: string; types: Record<string, string> }, blueprints?: Blueprint[]) => call("PUT", `/t/${s.acme.id}/workflows`, { version: (await org()).version, workflows, scheme, blueprints });
const make = async (body: Record<string, unknown>) => (await call("POST", `/t/${s.acme.id}/projects`, { name: "Lane check", template: "blank", ...body })).json as Project;


describe("the workflows issued with 1NEON", () => {
  it("are Core, Established, Full, and Quick list, each closing a project and each lane in a NEON phase", () => {
    expect(BUILT_IN_WORKFLOWS.map((w) => w.id)).toEqual([CORE, ESTABLISHED, FULL, QUICK_LIST]);
    expect(BUILT_IN_WORKFLOWS[0]!.stages.map((x) => x.name)).toEqual(["Needs", "Execute", "Observe", "Normalize", "Closed"]);
    for (const w of BUILT_IN_WORKFLOWS) {
      expect(w.stages.some((x) => (x.step ?? x.id) === "closed")).toBe(true);
      // Quick list is the one with no phases to pass: one open lane, then Done
      if (w.id === QUICK_LIST) continue;
      expect(w.stages.some((x) => (x.step ?? x.id) === "decide")).toBe(true);
      for (const layer of ["needs", "execution", "observation", "next"]) expect(w.stages.some((x) => x.layer === layer)).toBe(true);
    }
    expect(BUILT_IN_WORKFLOWS.find((w) => w.id === QUICK_LIST)!.stages.map((x) => x.name)).toEqual(["To do", "Done"]);
  });

  it("leave an organization that has chosen nothing on Established, lane for lane", async () => {
    const t = await org();
    expect(flowOf(t, { template: "quick_fix" }).id).toBe(ESTABLISHED);
    expect(stagesFor(t)).toEqual(t.stages);
    expect(workflowsOf(t).map((w) => w.name)).toEqual(["Core", "Established", "Full", "Quick list"]);
  });

  it("place a lane on another workflow by its step, else its phase", () => {
    const full = BUILT_IN_WORKFLOWS[2]!.stages, core = BUILT_IN_WORKFLOWS[0]!.stages;
    expect(placeIn(DEFAULT_STAGES, full.find((x) => x.id === "proposal")).id).toBe("propose");
    expect(placeIn(DEFAULT_STAGES, full.find((x) => x.id === "kickoff")).id).toBe("build");
    expect(placeIn(DEFAULT_STAGES, full.find((x) => x.id === "closeout")).id).toBe("handover");
    expect(placeIn(core, DEFAULT_STAGES.find((x) => x.id === "listen")).id).toBe("needs");
    expect(placeIn(core, DEFAULT_STAGES.find((x) => x.id === "closed")).id).toBe("closed");
    // Open work never lands in the closing lane, even when it's the only one in its phase
    const quick = BUILT_IN_WORKFLOWS[3]!.stages;
    expect(placeIn(quick, DEFAULT_STAGES.find((x) => x.id === "handover")).id).toBe("todo");
    expect(placeIn(quick, DEFAULT_STAGES.find((x) => x.id === "closed")).id).toBe("done");
  });
});


describe("choosing a workflow", () => {
  it("for one project at creation, and it starts in that workflow's first lane", async () => {
    const p = await make({ flow: CORE });
    expect(p.flow).toBe(CORE);
    expect(p.stageId).toBe("needs");
    expect((await call("POST", `/t/${s.acme.id}/projects`, { name: "x", template: "blank", flow: "nope" })).status).toBe(400);
  });

  it("for one project later, landing in the lane for the same step or phase, and back", async () => {
    const p = await make({});
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const moved = (await call("POST", `${path}/move`, { version: p.version, stageId: "build", reason: "test" })).json as Project;
    const core = (await call("PATCH", path, { version: moved.version, flow: CORE })).json as Project;
    expect([core.flow, core.stageId]).toEqual([CORE, "execute"]);
    const back = (await call("PATCH", path, { version: core.version, flow: null })).json as Project;
    expect([back.flow, back.stageId]).toEqual([undefined, "build"]);
  });

  it("by the client's admin while in Needs, and by neon1 alone once work runs", async () => {
    const ADMIN = "priya@harborlineoutfitters.example";
    const p = await make({});
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const picked = await call("PATCH", path, { version: p.version, flow: CORE }, ADMIN);
    expect(picked.status).toBe(200);
    const moved = (await call("POST", `${path}/move`, { version: (picked.json as Project).version, stageId: "execute", reason: "test" })).json as Project;
    expect((await call("PATCH", path, { version: moved.version, flow: null }, ADMIN)).status).toBe(403);
    expect((await call("PATCH", path, { version: moved.version, flow: null })).status).toBe(200);
  });

  it("by project type and as the default, moving the projects it covers", async () => {
    const quick = await make({ template: "quick_fix" });
    const blank = await make({});
    expect((await save(workflowsOf(await org()), { default: ESTABLISHED, types: { quick_fix: CORE } })).status).toBe(200);
    expect((await repo.getProject(s.acme.id, quick.id))!.stageId).toBe("needs");
    expect((await repo.getProject(s.acme.id, blank.id))!.stageId).toBe(blank.stageId);
    expect(flowOf(await org(), { template: "quick_fix" }).id).toBe(CORE);
    // The quick fix's own automation follows the step in Core's lanes
    expect((await save(workflowsOf(await org()), { default: FULL, types: {} })).status).toBe(200);
    expect((await repo.getProject(s.acme.id, quick.id))!.stageId).toBe("decision");
  });
});


describe("an organization's own lanes", () => {
  const own: Workflow = { id: "w_shop", name: "Shop floor", stages: [
    { id: "ask", name: "Asked", layer: "needs", exit: "", hidden: false, step: "decide" },
    { id: "doing", name: "Doing", layer: "execution", exit: "", hidden: false, step: "build" },
    { id: "checking", name: "Checking", layer: "observation", exit: "", hidden: false },
    { id: "done", name: "Done", layer: "next", exit: "", hidden: false, step: "closed" },
  ] };

  it("save beside the issued ones, and a project can use them", async () => {
    expect((await save([...workflowsOf(await org()), own], { default: ESTABLISHED, types: {} })).status).toBe(200);
    const t = await org();
    expect(workflowsOf(t).map((w) => w.name)).toEqual(["Core", "Established", "Full", "Quick list", "Shop floor"]);
    // Untouched Core and Full aren't copied into the organization
    expect(t.workflows!.map((w) => w.id)).toEqual(["w_shop"]);
    const p = await make({ flow: "w_shop" });
    expect(p.stageId).toBe("ask");
    // Past the lane that stands for Decide without an approval needs a reason, whatever the lane is called
    expect((await call("POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "doing" })).status).toBe(428);
  });

  it("need a closing lane, unique names and IDs, and Established stays", async () => {
    const all = workflowsOf(await org());
    expect((await save([...all, { ...own, stages: own.stages.slice(0, 3) }], { types: {} })).status).toBe(400);
    expect((await save([...all, { ...own, name: "core" }], { types: {} })).status).toBe(400);
    // The issued ones can't be changed, only copied
    expect((await save(all.map((w) => (w.id === ESTABLISHED ? { ...w, stages: w.stages.map((x) => ({ ...x, name: `${x.name}!` })) } : w)), { types: {} })).status).toBe(400);
    expect((await save(all.map((w) => (w.id === CORE ? { ...w, name: "Mine" } : w)), { types: {} })).status).toBe(400);
  });

  it("take a map for a project type, keep one unmapped, and unmap those whose workflow is gone", async () => {
    const blueprints: Blueprint[] = [
      { id: "m1", name: "Security on the shop floor", flow: "w_shop", type: "security_readiness", lines: { doing: "Locks fitted" } },
      { id: "m2", name: "Spare", lines: { doing: "Kept for later" }, from: FULL },
    ];
    expect((await save([...workflowsOf(await org()), own], { default: ESTABLISHED, types: {} }, blueprints)).status).toBe(200);
    const p = await make({ flow: "w_shop", template: "security_readiness" });
    expect(stagesFor(await org(), p).find((x) => x.id === "doing")!.exit).toBe("Locks fitted");
    // One map for a workflow and type; none on the workflows that come with 1NEON
    expect((await save(workflowsOf(await org()), { types: {} }, [...blueprints, { ...blueprints[0]!, id: "m3", name: "Twice" }])).status).toBe(400);
    expect((await save(workflowsOf(await org()), { types: {} }, [{ ...blueprints[0]!, flow: FULL }])).status).toBe(200);
    expect((await org()).blueprints![0]!.flow).toBeUndefined();
    await save(workflowsOf(await org()), { types: {} }, blueprints);
    expect((await save(workflowsOf(await org()).filter((w) => w.id !== "w_shop"), { types: {} })).status).toBe(200);
    expect((await org()).blueprints!.map((m) => [m.name, m.flow])).toEqual([["Security on the shop floor", undefined], ["Spare", undefined]]);
  });

  it("start a new project from the linked blueprint: its starters and its target date", async () => {
    const bp: Blueprint = { id: "m1", name: "Shop security", flow: "w_shop", type: "security_readiness", lines: {}, targetDays: 30, people: [{ userId: s.dana.id, role: "sponsor" }, { userId: "u_gone", role: "observer" }], starters: [
      { lane: "checking", kind: "check", title: "Locks tried by the night shift" },
      { lane: "ask", kind: "discovery", title: "Who holds the keys?" },
      { lane: "ask", kind: "metric", title: "Doors found open", fields: { unit: "doors", direction: "down" } },
    ] };
    expect((await save([...workflowsOf(await org()), own], { default: ESTABLISHED, types: {} }, [bp])).status).toBe(200);
    const p = await make({ flow: "w_shop", template: "security_readiness" });
    const items = ((await call("GET", `/t/${s.acme.id}/projects/${p.id}`)).json.items as { kind: string; title: string }[]).filter((i) => i.title !== "One real example of how it works today");
    expect(items.map((i) => i.title)).toEqual(["Who holds the keys?", "Doors found open", "Locks tried by the night shift"]);
    // Its people join in their roles; someone no longer in the organization is left out
    expect(p.people).toEqual([{ userId: s.dana.id, role: "sponsor" }]);
    expect(p.targetDate).toBe(new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
    // The same type on a workflow that comes with 1NEON starts as 1NEON wrote it
    const std = await make({ template: "security_readiness" });
    const stdItems = (await call("GET", `/t/${s.acme.id}/projects/${std.id}`)).json.items as { title: string }[];
    expect(stdItems.some((i) => i.title === "MFA on every admin account")).toBe(true);
    expect(std.targetDate).toBeUndefined();
  });

  it("removing a lane or a whole workflow moves its projects to a lane that exists", async () => {
    await save([...workflowsOf(await org()), own], { default: ESTABLISHED, types: {} });
    const p = await make({ flow: "w_shop" });
    const at = (await call("POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "checking", reason: "test" })).json as Project;
    expect(at.stageId).toBe("checking");
    // Without its Checking lane the project goes to that workflow's nearest lane
    const less = { ...own, stages: own.stages.filter((x) => x.id !== "checking") };
    expect((await save([...workflowsOf(await org()).filter((w) => w.id !== "w_shop"), less], { default: ESTABLISHED, types: {} })).status).toBe(200);
    const after = (await repo.getProject(s.acme.id, p.id))!;
    expect(less.stages.some((x) => x.id === after.stageId)).toBe(true);
    // Without the workflow it goes back to the default, in a lane of that
    expect((await save(workflowsOf(await org()).filter((w) => w.id !== "w_shop"), { default: ESTABLISHED, types: {} })).status).toBe(200);
    const last = (await repo.getProject(s.acme.id, p.id))!;
    expect(last.flow).toBeUndefined();
    expect((await org()).stages.some((x) => x.id === last.stageId)).toBe(true);
  });

  it("changed before there were several become a workflow of its own, the default, and can be renamed", async () => {
    const t = await org();
    await repo.saveTenant({ ...t, stages: t.stages.map((x) => (x.id === "listen" ? { ...x, name: "Discover" } : x)), version: t.version + 1 }, t.version);
    const now = await org();
    expect(workflowsOf(now).map((w) => w.name)).toEqual(["Core", "Established", "Full", "Quick list", "Custom"]);
    expect(flowOf(now, { template: "blank" }).id).toBe("w_own");
    expect(workflowsOf(now)[1]!.stages).toEqual(DEFAULT_STAGES);
    const renamed = workflowsOf(now).map((w) => (w.id === "w_own" ? { ...w, name: "Field work" } : w));
    expect((await save(renamed, { default: "w_own", types: {} })).status).toBe(200);
    expect(workflowsOf(await org()).at(-1)).toMatchObject({ name: "Field work" });
    expect((await org()).stages.find((x) => x.id === "listen")!.name).toBe("Discover");
  });
});


describe("All clients", () => {
  it("shows every client's work on neon1's own lanes, whatever the client's are", async () => {
    const p = await make({ flow: FULL });
    await call("POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "kickoff", reason: "test" });
    const t: Tenant = await org();
    await repo.saveTenant({ ...t, stages: t.stages.map((x) => (x.id === "build" ? { ...x, name: "Making", hidden: true } : x)), version: t.version + 1 }, t.version);
    const all = (await call("GET", "/all/projects")).json as { stages: { id: string; name: string }[]; orgs: { stages: { name: string }[] }[]; projects: (Project & { flowName: string; lane: string })[] };
    expect(all.stages).toEqual(DEFAULT_STAGES);
    for (const o of all.orgs) expect(o.stages.map((x) => x.name)).toEqual(DEFAULT_STAGES.map((x) => x.name));
    const mine = all.projects.find((x) => x.id === p.id)!;
    expect([mine.stageId, mine.flowName, mine.lane]).toEqual(["build", "Full", "Kickoff"]);
    for (const x of all.projects) expect(DEFAULT_STAGES.some((d) => d.id === x.stageId)).toBe(true);
  });
});


describe("a quick list", () => {
  it("opens on its tasks, closes without a decision, and is chosen at creation by anyone", async () => {
    const t = await org();
    expect(stagesFor(t, { flow: QUICK_LIST, template: "blank" }).map((x) => x.name)).toEqual(["To do", "Done"]);
    expect(flowOf(t, { flow: QUICK_LIST, template: "blank" }).id).toBe(QUICK_LIST);
  });

  it("starts in To do on its tasks and moves to Done with no decision or reason", async () => {
    const p = await make({ flow: QUICK_LIST });
    expect([p.stageId, p.flow, p.lens]).toEqual(["todo", QUICK_LIST, "work"]);
    const done = await call("POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "done" });
    expect(done.status).toBe(200);
    expect((done.json as Project).stageId).toBe("done");
  });
});
