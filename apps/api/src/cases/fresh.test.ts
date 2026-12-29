// apps/api/src/cases/fresh.test.ts - Verify a case can be seeded beside an older copy of itself.
import { describe, expect, it } from "vitest";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { freshCase } from "./fresh.ts";
import { loadCase } from "./load.ts";
import { replayCase } from "./replay.ts";

describe("seeding a case beside an older copy", () => {
  // One starts with a person signing up, the other with neon1 making the organization
  it.each(["BLK-E02", "SEC-E05"])("makes a whole second organization for %s", async (id) => {
    const repo = new Repo(new MemoryTable());
    const all = await loadCase(id);
    const c = { ...all, events: all.events.slice(0, 12) };
    const first = await replayCase(await freshCase(c, repo), { repo });
    const second = await replayCase(await freshCase(c, repo), { repo });
    expect(second.totals).toEqual(first.totals);
    const copies = (await repo.listTenants()).filter((t) => t.name === c.header.org.name);
    expect(copies).toHaveLength(2);
    expect(new Set(copies.map((t) => t.slug)).size).toBe(2);
  });

  it("changes nothing in a case's people on an empty table", async () => {
    const c = await loadCase("BLK-E02");
    expect(await freshCase(c, new Repo(new MemoryTable()))).toEqual(c);
  });

  it("records a sign-in where the case has one", async () => {
    const all = await loadCase("BLK-E02");
    const report = await replayCase({ ...all, events: all.events.slice(0, 2) }, { repo: new Repo(new MemoryTable()) });
    expect(report.events[1]?.events.actual).toContain("member.signedin");
  });
});
