// apps/api/src/health.test.ts - The health answer that reads the table.


import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const make = () => {
  const table = new MemoryTable();
  const deps: Deps = { cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [], devAuth: true }, repo: new Repo(table), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() };
  const app = createApp(deps);
  return { table, ask: () => app.request("/1NEON/api/health/deep") };
};

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe("GET /health/deep", () => {
  it("answers ok after one eventually consistent read, and says nothing else", async () => {
    const { table, ask } = make();
    const read = vi.spyOn(table, "query");
    const res = await ask();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: true });
    expect(read.mock.calls).toEqual([["HEALTH", "", { limit: 1, eventual: true }]]);
  });

  it("answers 503 when the table can't be read, or takes too long", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const answer of [() => Promise.reject(new Error("down")), () => new Promise<never>(() => undefined)]) {
      vi.useFakeTimers();
      const { table, ask } = make();
      vi.spyOn(table, "query").mockImplementation(answer);
      const asked = ask();
      await vi.advanceTimersByTimeAsync(2_000);
      const res = await asked;
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ ok: false });
      vi.useRealTimers();
    }
  });

  it("reads once however often it is asked, until the answer is 20 seconds old", async () => {
    vi.useFakeTimers();
    const { table, ask } = make();
    const read = vi.spyOn(table, "query");
    await Promise.all([ask(), ask(), ask()]);
    await vi.advanceTimersByTimeAsync(19_000);
    await ask();
    expect(read).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1_000);
    await ask();
    expect(read).toHaveBeenCalledTimes(2);
  });
});
