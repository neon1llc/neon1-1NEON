// apps/web/src/lib/crash.test.ts - Which errors are no fault of a page, so nothing is reported.

import { describe, expect, it, vi } from "vitest";

// Both files read the page as they load, and this test has none
vi.stubGlobal("location", { hostname: "localhost", origin: "http://localhost", pathname: "/1NEON/", search: "", hash: "" });
vi.stubGlobal("addEventListener", () => {});
const { HttpError } = await import("./api.ts");
const { crashPlace, expected, hosts, place } = await import("./crash.ts");

it("the demo sends no crash report, and the live site does", () => {
  expect(hosts(true)).toEqual([]);
  expect(hosts(false)).toEqual(["dev.neon1.tech", "neon1.tech"]);
});

it("names the page by its pattern, even when the crash broke the lists' own tools", () => {
  expect(place()).toBe("/");
  crashPlace(() => [{ route: {} }, { route: { path: "/" } }, { route: { path: "o/:slug" } }, { route: {} }, { route: { path: "workspace" } }]);
  const map = vi.spyOn(Array.prototype, "map").mockImplementation(() => { throw new TypeError("broken"); });
  const filter = vi.spyOn(Array.prototype, "filter").mockImplementation(() => { throw new TypeError("broken"); });
  const named = place();
  map.mockRestore(); filter.mockRestore();
  expect(named).toBe("/o/:slug/workspace");
});

describe("errors that are not a crash", () => {
  it("leaves out a refused request, a dropped connection, and code that didn't download", () => {
    expect(expected(new HttpError(403, { error: "forbidden", message: "No." }))).toBe(true);
    expect(expected(new TypeError("Failed to fetch"))).toBe(true);
    expect(expected(new TypeError("Load failed"))).toBe(true);
    expect(expected(new TypeError("Importing a module script failed."))).toBe(true);
  });
  it("keeps a real fault", () => {
    expect(expected(new TypeError("undefined is not an object"))).toBe(false);
    expect(expected(undefined)).toBe(false);
  });
});
