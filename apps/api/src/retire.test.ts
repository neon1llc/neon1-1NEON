// apps/api/src/retire.test.ts - Workbench projects move to Core, milestones become deliverables, and the Build
// rule stops naming milestones, once.


import { Item } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { retireLegacy } from "./retire.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


describe("retireLegacy", () => {
  it("moves a Workbench project to Core and turns a milestone into a deliverable its sub-items count toward", async () => {
    const repo = new Repo(new MemoryTable());
    await seed(repo);
    const t = (await repo.listTenants())[0]!;
    const p = (await repo.listProjects(t.id))[0]!;
    const ts = new Date().toISOString();
    await repo.saveProject({ ...p, workflow: "bench", stageId: "build", version: p.version + 1 }, { version: p.version });
    const base = { tenantId: t.id, projectId: p.id, status: "open", body: "", fields: {}, version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u" };
    const m = Item.parse({ ...base, id: "i_mile", kind: "milestone", title: "Go live", dueDate: "2027-01-15", rank: "a" });
    const kid = Item.parse({ ...base, id: "i_kid", kind: "task", title: "Cut over", parentId: m.id, rank: "b" });
    await repo.saveItem(m, { create: true });
    await repo.saveItem(kid, { create: true });

    expect(await retireLegacy(repo, t)).toMatchObject({ benches: 1, milestones: 1, skipped: [] });
    const after = (await repo.getProject(t.id, p.id))!;
    expect(after).toMatchObject({ workflow: "neon", flow: "core", stageId: "execute" });
    const d = (await repo.listDeliverables(t.id, p.id)).find((x) => x.name === "Go live")!;
    expect(d.dueDate).toBe("2027-01-15");
    expect((await repo.getItem(t.id, p.id, kid.id))!.deliverableId).toBe(d.id);
    expect((await repo.getItem(t.id, p.id, m.id))!.archivedAt).toBeTruthy();
    // A second run changes nothing
    expect(await retireLegacy(repo, t)).toMatchObject({ benches: 0, milestones: 0 });
  });

  it("rewords the stored Build rule that still names milestones, once", async () => {
    const repo = new Repo(new MemoryTable());
    await seed(repo);
    const t0 = (await repo.listTenants())[0]!;
    const stages = t0.stages.map((s) => (s.id === "build" ? { ...s, exit: "All milestone tasks done" } : s));
    await repo.table.write([repo.tenantOp({ ...t0, stages, version: t0.version + 1 }, { version: t0.version })]);
    const t = (await repo.listTenants())[0]!;
    expect(await retireLegacy(repo, t)).toMatchObject({ rules: 1 });
    const after = (await repo.listTenants())[0]!;
    expect(after.stages.find((s) => s.id === "build")!.exit).toBe("All planned work done");
    expect(await retireLegacy(repo, after)).toMatchObject({ rules: 0 });
  });
});
