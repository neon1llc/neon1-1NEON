// apps/web/src/lib/api.test.ts - Every request ends: reads and writes both carry a deadline, and a
// write with no answer becomes Unconfirmed, is announced for a re-read, and is never sent twice.


import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";


// The API client reads the page address when it loads; events go to a stand-in for the window
const events = new EventTarget();
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/workspace" });
vi.stubGlobal("dispatchEvent", (e: Event) => events.dispatchEvent(e));
let api: typeof import("./api.ts");
beforeAll(async () => {
  api = await import("./api.ts");
});
afterEach(() => vi.restoreAllMocks());


/** A server that never answers: the request settles only when its signal aborts */
function silentServer() {
  const calls: RequestInit[] = [];
  vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
    calls.push(init);
    return new Promise((_, fail) => init.signal?.addEventListener("abort", () => fail(init.signal!.reason)));
  });
  return calls;
}

/** Deadlines the test fires by hand, recording how long each one was set for */
function manualDeadlines() {
  const set: { ms: number; ctl: AbortController }[] = [];
  vi.spyOn(AbortSignal, "timeout").mockImplementation((ms: number) => {
    const ctl = new AbortController();
    set.push({ ms, ctl });
    return ctl.signal;
  });
  return set;
}


describe("api deadlines", () => {
  it("gives a write its own bounded deadline", async () => {
    const calls = silentServer();
    const deadlines = manualDeadlines();
    const pending = api.api("/t/1/projects", { method: "POST", body: { name: "x" } });
    await Promise.resolve();
    expect(calls).toHaveLength(1);
    expect(calls[0]!.signal).toBeDefined();
    expect(deadlines.map((d) => d.ms)).toEqual([api.WRITE_DEADLINE]);
    deadlines[0]!.ctl.abort(new DOMException("timed out", "TimeoutError"));
    await expect(pending).rejects.toBeInstanceOf(api.Unconfirmed);
  });

  it("announces an unconfirmed write once and never sends it again", async () => {
    const calls = silentServer();
    const deadlines = manualDeadlines();
    const heard: unknown[] = [];
    const listen = (e: Event) => heard.push((e as CustomEvent).detail);
    events.addEventListener("1neon:unconfirmed", listen);
    const pending = api.api("/t/1/items/9/approve", { method: "POST", body: { version: 1 } });
    await Promise.resolve();
    deadlines[0]!.ctl.abort(new DOMException("timed out", "TimeoutError"));
    await pending.catch(() => undefined);
    events.removeEventListener("1neon:unconfirmed", listen);
    expect(heard).toEqual([{ method: "POST", path: "/t/1/items/9/approve" }]);
    expect(calls).toHaveLength(1);
  });

  it("treats a dropped connection on a write as unconfirmed too", async () => {
    vi.stubGlobal("fetch", async () => { throw new TypeError("Failed to fetch"); });
    await expect(api.api("/t/1/members/invite", { method: "POST", body: {} })).rejects.toBeInstanceOf(api.Unconfirmed);
  });

  it("keeps reads as ordinary failures the page can retry", async () => {
    silentServer();
    const deadlines = manualDeadlines();
    const pending = api.api("/me");
    await Promise.resolve();
    expect(deadlines.map((d) => d.ms)).toEqual([20_000]);
    deadlines[0]!.ctl.abort(new DOMException("timed out", "TimeoutError"));
    const e = await pending.catch((x: unknown) => x);
    expect(e).not.toBeInstanceOf(api.Unconfirmed);
  });

  it("still returns answered writes normally", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ id: "p1" }), { status: 200 }));
    await expect(api.api("/t/1/projects", { method: "POST", body: {} })).resolves.toEqual({ id: "p1" });
  });
});

describe("apiOnce", () => {
  it("sends the same requestId for a double press and after a lost reply, and a new one once answered", async () => {
    const ids: string[] = [];
    let lost = true;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      ids.push(JSON.parse(String(init.body)).requestId);
      if (lost) throw new TypeError("network");
      return new Response("{}");
    });
    const send = () => api.apiOnce("/orgs", { name: "Larkspur" });
    await Promise.allSettled([send(), send()]);
    lost = false;
    await send();
    await send();
    expect(new Set(ids.slice(0, 3)).size).toBe(1);
    expect(ids[3]).not.toBe(ids[0]);
  });
});

describe("confirm it's you", () => {
  const refusal = () => new Response(JSON.stringify({ error: "fresh_auth_required", message: "Confirm it's you" }), { status: 403 });
  /** A page that answers the ask, and a server that refuses until the person has confirmed */
  function page(answer?: boolean, refusals = 1) {
    const sent: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(String(init.body));
      return sent.length <= refusals ? refusal() : new Response(JSON.stringify({ ok: true }));
    });
    const asks: import("./api.ts").ConfirmAsk[] = [];
    const listen = (e: Event) => {
      const ask = (e as CustomEvent<import("./api.ts").ConfirmAsk>).detail;
      asks.push(ask);
      if (answer === undefined || !ask.settle) return;
      ask.taken = true;
      queueMicrotask(() => ask.settle!(answer));
    };
    events.addEventListener("1neon:confirm", listen);
    return { sent, asks, done: () => events.removeEventListener("1neon:confirm", listen) };
  }
  const approve = () => api.api("/t/1/items/9/approve", { method: "POST", body: { version: 1 } });

  it("sends a refused approval once more, unchanged, when the person confirms", async () => {
    const p = page(true);
    await expect(approve()).resolves.toEqual({ ok: true });
    expect(p.sent).toEqual(['{"version":1}', '{"version":1}']);
    p.done();
  });

  it("sends nothing more when they close it, or when no page can ask", async () => {
    for (const answer of [false, undefined]) {
      const p = page(answer);
      await expect(approve()).rejects.toMatchObject({ status: 403 });
      expect(p.sent).toHaveLength(1);
      p.done();
    }
  });

  it("asks again but never sends a third time if the server still refuses", async () => {
    const p = page(true, 9);
    await expect(approve()).rejects.toMatchObject({ status: 403 });
    expect(p.sent).toHaveLength(2);
    expect(p.asks).toHaveLength(2);
    p.done();
  });

  it("never sends again a change that names no version of what was seen", async () => {
    const p = page(true);
    await expect(api.api("/t/1/billing/method", { method: "DELETE", once: true })).rejects.toMatchObject({ status: 403 });
    expect(p.sent).toHaveLength(1);
    expect(p.asks).toHaveLength(1);
    p.done();
  });

  it("lets a refused read fail at once", async () => {
    const p = page(true);
    await expect(api.api("/t/1/export")).rejects.toMatchObject({ status: 403 });
    expect(p.sent).toHaveLength(1);
    p.done();
  });
});


describe("a sign-in try refused only for now", () => {
  const refused = (status: number, error: string) => new api.HttpError(status, { error, message: "Try again in a minute." });

  it("is one too many, or one 1NEON couldn't count: the step stays and its words are shown", () => {
    expect(api.askedToWait(refused(429, "too_many"))).toBe(true);
    expect(api.askedToWait(refused(503, "signin_busy"))).toBe(true);
  });

  it("is no other refusal or failure", () => {
    expect(api.askedToWait(refused(503, "authenticator_unavailable"))).toBe(false);
    // A busy table after the answer was taken: the step is spent, so trying it again can't work
    expect(api.askedToWait(refused(503, "busy"))).toBe(false);
    expect(api.askedToWait(refused(500, "signin_busy"))).toBe(false);
    expect(api.askedToWait(refused(401, "signed_out"))).toBe(false);
    expect(api.askedToWait(new TypeError("Failed to fetch"))).toBe(false);
  });

  it("is what the sign-in page checks before it gives up on a step", async () => {
    const { readFileSync } = await import("node:fs");
    const page = readFileSync(new URL("../components/shell.tsx", import.meta.url), "utf8");
    expect(page).toMatch(/else if \(askedToWait\(e\)\) \{[^}]*setTooMany\(e\.body\.message\);/);
  });
});

describe("a versioned write pressed twice", () => {
  it("is sent once, while other writes go as made", async () => {
    const sent = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", sent);
    const twice = (body: object) => Promise.all([api.api("/t/1/x", { method: "POST", body }), api.api("/t/1/x", { method: "POST", body })]);
    await twice({ version: 1 });
    expect(sent).toHaveBeenCalledTimes(1);
    await twice({ name: "a" });
    expect(sent).toHaveBeenCalledTimes(3);
    await api.api("/t/1/x", { method: "POST", body: { version: 1 } });
    expect(sent).toHaveBeenCalledTimes(4);
  });
});
