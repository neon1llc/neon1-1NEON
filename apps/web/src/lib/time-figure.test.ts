// apps/web/src/lib/time-figure.test.ts - The headline time covers every option or isn't shown.


import type { ProposalSnapshot } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { timeFigure } from "./time-figure.ts";


const options = (...timelines: (string | undefined)[]) => timelines.map((timeline) => ({ fields: { timeline } })) as unknown as ProposalSnapshot["options"];

describe("time to finish", () => {
  it("shows only when every option has one", () => {
    expect(timeFigure(options("2 weeks", undefined))).toBeUndefined();
    expect(timeFigure(options("2 weeks", ""))).toBeUndefined();
    expect(timeFigure(options("2 weeks", "4 weeks"))).toBe("2 to 4 weeks");
    expect(timeFigure(options("2 weeks", "2 weeks"))).toBe("2 weeks");
  });
});
