// apps/web/src/lib/work.test.ts - The planning fetchers ask the right paths and refuse a reply of the wrong shape.


import { beforeEach, describe, expect, it, vi } from "vitest";


// The API client is replaced, so no request leaves the test
const calls: string[] = [];
let reply: unknown = {};
vi.mock("./api.ts", () => ({
  HttpError: class extends Error {},
  api: async (path: string) => { calls.push(path); return reply; },
}));

const work = await import("./work.ts");


beforeEach(() => { calls.length = 0; });


describe("planning reads", () => {
  it("reads each list from its project path and unwraps it", async () => {
    reply = { labels: [{ id: "l1" }] };
    expect(await work.fetchLabels("t1", "p1")).toEqual([{ id: "l1" }]);
    reply = { deliverables: [] };
    expect(await work.fetchDeliverables("t1", "p1")).toEqual([]);
    reply = { parts: [] };
    expect(await work.fetchParts("t1", "p1")).toEqual([]);
    reply = { views: [{ id: "v1" }] };
    expect(await work.fetchViews("t1")).toEqual([{ id: "v1" }]);
    expect(calls).toEqual(["/t/t1/projects/p1/labels", "/t/t1/projects/p1/deliverables", "/t/t1/projects/p1/parts", "/t/t1/views"]);
  });

  it("refuses a reply that isn't the shape the page reads", async () => {
    reply = { labels: "nope" };
    await expect(work.fetchLabels("t1", "p1")).rejects.toThrow();
    reply = { items: {} };
    await expect(work.fetchProgress("t1", "p1")).rejects.toThrow();
  });

  it("keeps a project's reads under the project key, so a write's refresh covers them", () => {
    for (const key of [work.wk.labels("t1", "p1"), work.wk.deliverables("t1", "p1"), work.wk.parts("t1", "p1"), work.wk.progress("t1", "p1")]) {
      expect(key.slice(0, 3)).toEqual(["project", "t1", "p1"]);
    }
  });
});
