// apps/web/src/work/playback.test.tsx - The date line's short form for a phone: one line of what changed on the day
// shown, a count of the rest, and the whole list still in the page for the tap that opens it.


import type { Playback } from "@1neon/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DateLine } from "./playback.tsx";


const pb: Playback = {
  from: "2026-12-01", to: "2026-12-10", why: "began", cards: [], born: {}, lanes: [], firstLane: "s1", lane: "s1", inferred: 0,
  steps: [{ at: "2026-12-04T15:00:00.000Z", day: "2026-12-04", id: "a", set: { status: "done" }, was: { status: "open" }, lines: ["status To do → Done"], by: "Priya" }],
  moments: [{ at: "2026-12-04T14:00:00.000Z", day: "2026-12-04", kind: "decision", line: "Chose the weekly count", target: "p" }],
};
const line = (day: string) => renderToStaticMarkup(<DateLine pb={pb} day={day} go={() => {}} close={() => {}} lanes={[]} names={new Map([["a", "Count the shelf"]])} />);

describe("the date line on a phone", () => {
  it("says the day's first change in one line and counts the rest", () => {
    const html = line("2026-12-04");
    expect(html).toContain('<span class="pb-one-t">Decision: Chose the weekly count</span><span class="pb-one-n">+1 more</span>');
    expect(html).toContain('aria-expanded="false" aria-controls="pb-day"');
    // The whole list is there, closed
    expect(html).toContain("Count the shelf");
    expect(html).not.toContain("data-open");
  });

  it("shows the plain words, with nothing to open, on a day with no change", () => {
    const html = line("2026-12-06");
    expect(html).not.toContain("pb-one");
    expect(html).toContain('data-open="true"');
    expect(html).toContain("Nothing was recorded on this day.");
  });
});
