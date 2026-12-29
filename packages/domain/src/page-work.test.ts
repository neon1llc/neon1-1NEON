// packages/domain/src/page-work.test.ts - Counting one writer's lines on a page.


import { expect, it } from "vitest";
import { addPageWork, pageCounts } from "./changes.ts";


const none = { added: [], changed: [], removed: 0 };
const page = (entries: [string, string][]) => new Map(entries);


it("counts a restyled line, which gets a new ID, as no change", () => {
  const work = addPageWork(none, page([["1", "Agenda"]]), page([["2", "Agenda"]]));
  expect(pageCounts(work)).toEqual([]);
});


it("says 'or more' past the limit and doesn't call the writer's own lines removed", () => {
  const many = page(Array.from({ length: 250 }, (_, i) => [`${i}`, `line ${i}`] as [string, string]));
  const pasted = addPageWork(none, page([]), many);
  expect(pageCounts(pasted)).toEqual(["added 100 or more lines"]);
  expect(pageCounts(addPageWork(pasted, many, page([["0", "line 0"]])))).toEqual(["added 1 line"]);
});
