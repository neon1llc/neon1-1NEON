// apps/api/src/reread.test.ts - A start-time read that failed is tried again until it works, once a minute at most.
import { describe, expect, it, vi } from "vitest";
import { UNREAD, untilRead, type Unread } from "./lib/reread.ts";

describe("a setting that couldn't be read at start", () => {
  it("is read again a minute later, and handed over once it reads", async () => {
    let clock = 0;
    const read = vi.fn<() => Promise<string | Unread>>().mockResolvedValueOnce(UNREAD).mockResolvedValue("keys");
    const got = vi.fn();
    const again = untilRead<string>(UNREAD, read, got, { now: () => clock });
    await again();
    expect(read).not.toHaveBeenCalled();
    clock = 60_000;
    await again();
    expect(read).toHaveBeenCalledTimes(1);
    expect(got).not.toHaveBeenCalled();
    clock = 90_000;
    await again();
    expect(read).toHaveBeenCalledTimes(1);
    clock = 120_000;
    await again();
    expect(got).toHaveBeenCalledWith("keys");
    clock = 600_000;
    await again();
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("is never read again when the first read worked, even when it found nothing set", async () => {
    const read = vi.fn(async () => "keys");
    const again = untilRead<string | undefined>(undefined, read, vi.fn(), { now: () => 10 ** 9 });
    await again();
    expect(read).not.toHaveBeenCalled();
  });

  it("shares one read between requests that arrive together, and treats a thrown read as unread", async () => {
    let clock = 0;
    const read = vi.fn(async (): Promise<string | Unread> => { throw new Error("ThrottlingException"); });
    const still = vi.fn();
    const again = untilRead<string>(UNREAD, read, vi.fn(), { now: () => clock, still });
    clock = 60_000;
    await Promise.all([again(), again(), again()]);
    expect(read).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 8; i++) { clock += 60_000; await again(); }
    // The start's own failure plus nine more: the tenth in a row is said again
    expect(still).toHaveBeenCalledTimes(1);
    expect(still).toHaveBeenCalledWith(10);
  });
});
