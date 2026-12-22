import { describe, expect, it } from "vitest";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


describe("demo seed", () => {
  it("keeps SEC-1's plan, shared view, and dispute-ready invoice", async () => {
    const repo = new Repo(new MemoryTable());
    const seeded = await seed(repo);
    const project = (await repo.listProjects(seeded.acme.id)).find((p) => p.key === "SEC-1")!;
    const [deliverables, parts, items, views] = await Promise.all([
      repo.listDeliverables(seeded.acme.id, project.id),
      repo.listParts(seeded.acme.id, project.id),
      repo.listItems(seeded.acme.id, project.id),
      repo.listAllViews(seeded.acme.id),
    ]);

    expect(deliverables).toHaveLength(2);
    expect(parts).toHaveLength(3);
    expect(parts.every((p) => p.startDate <= p.endDate)).toBe(true);
    for (let i = 1; i < parts.length; i++) expect(parts[i - 1]!.endDate < parts[i]!.startDate).toBe(true);
    for (const part of parts) expect(items.some((item) => item.kind === "task" && item.partId === part.id)).toBe(true);
    expect(items.filter((item) => item.kind === "task").map((item) => item.status)).toEqual(expect.arrayContaining(["done", "doing", "blocked", "open"]));
    expect(items.filter((item) => ["task", "milestone", "change"].includes(item.kind)).every((item) => deliverables.some((d) => d.id === item.deliverableId))).toBe(true);

    const view = views.find((v) => v.name === "Waiting on the vendor");
    expect(view).toMatchObject({ visibility: "shared", projectId: project.id, filter: { statuses: ["blocked"], archived: "hide" } });
    expect(items.some((item) => item.kind === "invoice" && item.status === "issued" && item.fields.type === "progress" && !item.fields.dispute)).toBe(true);
  });
});
