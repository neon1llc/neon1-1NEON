// apps/web/src/lib/project-spots.test.ts - Search offers a project's cards only when the project shows them

import { describe, expect, it } from "vitest";
import type { DocumentRecord, Item, Project } from "@1neon/domain";
import { projectSpots } from "./project-spots.ts";

const project = { summary: "", outcome: "" } as Project;
const item = (kind: string, more: Partial<Item> = {}) => ({ kind, status: "open", fields: {}, ...more }) as Item;
const look = (items: Item[], more: Partial<Parameters<typeof projectSpots>[0]> = {}) =>
  projectSpots({ project, items, docs: [], over: false, canWrite: false, prospect: false, ...more }).map((s) => s.to);

describe("projectSpots", () => {
  it("gives an empty project only the cards that are always there", () => {
    expect(look([])).toEqual(["overview#card-status", "overview#people", "overview#card-measures", "overview#card-files"]);
  });
  it("adds a group once it holds something, keeping the names links already use", () => {
    const to = look([item("option"), item("risk"), item("request", { dueDate: "2027-01-05" })]);
    expect(to).toContain("needs#options");
    expect(to).toContain("overview#card-due");
    expect(to.some((t) => t.endsWith("#group-risk"))).toBe(true);
    expect(to.some((t) => t.endsWith("#group-task"))).toBe(false);
  });
  it("keeps money from a new account, and due dates from a project that is over", () => {
    const items = [item("invoice"), item("time"), item("request", { dueDate: "2027-01-05" })];
    expect(look(items)).toContain("execute#billing");
    expect(look(items, { prospect: true }).some((t) => t.startsWith("execute#"))).toBe(false);
    expect(look(items, { over: true })).not.toContain("overview#card-due");
  });
  it("lists a layer's files once one is there", () => {
    expect(look([], { docs: [{ layer: "observation" } as DocumentRecord] })).toContain("observe#group-filed");
  });
});
