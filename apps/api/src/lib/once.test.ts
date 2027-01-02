// apps/api/src/lib/once.test.ts - Repeated creates reuse the first result and claim.

import { describe, expect, it, vi } from "vitest";
import type { Repo } from "../store/repo.ts";
import type { WriteOp } from "../store/types.ts";
import { once, replayKey } from "./once.ts";


function repoWith(idempotent: (scope: string, key: string) => Promise<{ projectId: string } | undefined>) {
  return {
    idempotent: vi.fn(idempotent),
    idempotencyOp: vi.fn((scope: string, key: string, by: string, made: string) => ({
      put: { PK: scope, SK: key, by, projectId: made },
    } as unknown as WriteOp)),
  } as unknown as Repo;
}


describe("one create per request id", () => {
  it("makes without a claim when no request id was sent", async () => {
    const repo = repoWith(async () => undefined);
    const find = vi.fn(async () => undefined);
    const make = vi.fn(async (claim: (made: string) => WriteOp[]) => {
      expect(claim("new-project")).toEqual([]);
      return "created";
    });

    await expect(once(repo, "scope", "person", undefined, find, make)).resolves.toBe("created");
    expect(repo.idempotent).not.toHaveBeenCalled();
  });

  it("returns the stored result for a repeat", async () => {
    const repo = repoWith(async () => ({ projectId: "first-project" }));
    const make = vi.fn(async () => "second-project");

    await expect(once(repo, "scope", "person", "request", async (id) => id, make)).resolves.toBe("first-project");
    expect(make).not.toHaveBeenCalled();
  });

  it("claims a new result under the person and the request id", async () => {
    const repo = repoWith(async () => undefined);
    await once(repo, "scope", "person", "request", async (id) => id, async (claim) => { expect(claim("new-project")).toHaveLength(1); return "created"; });
    expect(repo.idempotencyOp).toHaveBeenCalledWith("scope", "person.request", "person", "new-project");
  });

  it("answers with the winner's result when two copies arrive at once", async () => {
    let reads = 0;
    const repo = repoWith(async () => (++reads === 1 ? undefined : { projectId: "winner" }));
    const make = vi.fn(async () => { throw new Error("write lost"); });

    await expect(once(repo, "scope", "person", "request", async (id) => id, make)).resolves.toBe("winner");
    expect(repo.idempotent).toHaveBeenCalledTimes(2);
  });

  it("keeps replay keys stable and distinct", () => {
    expect(replayKey("request")).toBe(replayKey("request"));
    expect(replayKey("request")).not.toBe(replayKey("another request"));
  });
});
