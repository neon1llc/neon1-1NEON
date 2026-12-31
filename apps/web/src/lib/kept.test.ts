// apps/web/src/lib/kept.test.ts - A read that's asked again: the mark goes along, and "unchanged" gives back what was held.


import { beforeEach, expect, it, vi } from "vitest";


vi.stubGlobal("location", { pathname: "/1NEON/o/acme/workspace" });
vi.stubGlobal("dispatchEvent", () => true);
const { api, HttpError } = await import("./api.ts");

const sent: string[] = [];
let answers: Response[] = [];
beforeEach(() => {
  sent.length = 0;
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    sent.push(new Headers(init.headers).get("x-1neon")!.split(";")[1] ?? "");
    return answers.shift()!;
  });
});

const full = (mark: string, body: unknown) => new Response(JSON.stringify(body), { headers: { "x-1neon-mark": mark } });
const same = (mark: string) => new Response(null, { status: 204, headers: { "x-1neon-mark": mark } });
const refused = (status: number) => new Response('{"error":"x","message":"No."}', { status });


it("gives back the very answer it holds while the server says it stands", async () => {
  answers = [full("a", [1]), same("a"), full("b", [1, 2]), same("b")];
  const first = await api("/t/1/projects");
  expect(await api("/t/1/projects")).toBe(first);
  expect(await api("/t/1/projects")).toEqual([1, 2]);
  expect(await api("/t/1/projects")).toEqual([1, 2]);
  expect(sent).toEqual(["", "a", "a", "b"]);
});

it("asks for the whole answer when what it asked about was replaced meanwhile", async () => {
  answers = [full("a", [1]), same("old"), full("c", [3])];
  await api("/t/1/calendar");
  expect(await api("/t/1/calendar")).toEqual([3]);
  expect(sent).toEqual(["", "a", ""]);
});

it.each([401, 403, 404])("holds nothing after a %i", async (status) => {
  answers = [full("a", [1]), refused(status), full("a", [1])];
  const path = `/t/${status}/requests`;
  await api(path);
  await expect(api(path)).rejects.toBeInstanceOf(HttpError);
  await api(path);
  expect(sent).toEqual(["", "a", ""]);
});

it("sends no mark with a change, and holds no answer that came without one", async () => {
  answers = [full("a", [1]), new Response("{}"), new Response("{}"), new Response("{}")];
  await api("/t/1/upcoming");
  await api("/t/1/upcoming", { method: "POST", body: {} });
  await api("/t/1/chat");
  await api("/t/1/chat");
  expect(sent).toEqual(["", "", "", ""]);
});
