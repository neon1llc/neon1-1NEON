// apps/api/src/money-reads-home.test.ts - Exercise Home's request plan without loading a browser or contacting the API.


import { QueryClient } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";


// The real cache coalesces the frame and session prefetch. Record only the paths that would go on the wire
const read = vi.hoisted(() => vi.fn(async (path: string) => path));
vi.mock("../../web/src/lib/reads.ts", () => ({ read }));
vi.mock("../../web/src/lib/api.ts", () => ({}));

type Access = "admin" | "editor" | "viewer";
type Start = (client: QueryClient, me: { operator: boolean; user: { id: string; home: Record<string, { shown: string[] }> } },
  org: { id: string; access: Access }, location: { search: string; hash: string }) => void;


async function requests(access: Access, operator = false, shown: string[] = [], search = "", hash = "") {
  // Load the web module at runtime so its DOM types stay in the web project
  const { startHomeReads } = await vi.importActual<{ startHomeReads: Start }>("../../web/src/lib/home-reads.ts");
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 10_000, retry: false } } });
  const me = { operator, user: { id: "member", home: { here: { shown }, elsewhere: { shown: ["pace"] } } } };
  read.mockClear();
  for (let i = 0; i < 2; i++) startHomeReads(client, me, { id: "here", access }, { search, hash });
  const paths = read.mock.calls.map(([path]) => path).sort();
  client.clear();
  return paths;
}


// What every Home asks for: the page's own reads, and the frame's (members, notifications, projects, status)
const HOME = ["/status", "/t/here", "/t/here/calendar", "/t/here/members", "/t/here/notifications", "/t/here/projects"];


it.each(["admin", "editor", "viewer"] as const)("opens default Home without querying hidden charts for %s", async (access) => {
  expect(await requests(access)).toEqual([
    ...HOME, ...(access === "viewer" ? [] : ["/t/here/requests"]), "/t/here/workspace",
  ].sort());
});


it.each(["pace", "health", "delivery"])("starts the saved %s chart with the operator's other reads", async (card) => {
  expect(await requests("admin", true, [card])).toEqual([...HOME, "/t/here/insights", "/t/here/workspace"].sort());
});


it("starts a chart linked from outside Home even when hidden in the saved layout", async () => {
  expect(await requests("viewer", false, [], "", "#insights")).toContain("/t/here/insights");
});


it("prefetches only the full waiting list on View all", async () => {
  expect(await requests("admin", true, ["pace"], "?needs=all")).toEqual([...HOME, "/t/here/insights", "/t/here/workspace?waiting=all"].sort());
});
