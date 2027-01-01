// apps/web/src/lib/second-press.test.ts - The second half of a double press never reaches something else.


import { beforeEach, expect, it, vi } from "vitest";
import { secondPress } from "./second-press.ts";


// What is topmost at the place of the first press
let there: unknown;
beforeEach(() => vi.stubGlobal("document", { elementFromPoint: () => there }));

const el = (mark = "") => {
  const self = { className: mark, closest: () => self, matches: (s: string) => s === mark, contains: (o: unknown) => o === self };
  return self;
};
const press = (target: unknown, detail: number, timeStamp: number, clientX = 10) => {
  const e = { target, detail, timeStamp, clientX, clientY: 10, preventDefault: vi.fn(), stopPropagation: vi.fn() };
  secondPress(e as unknown as MouseEvent);
  return e.preventDefault.mock.calls.length > 0;
};


it("drops the second press when what was pressed first is no longer there", () => {
  const send = el(), card = el();
  there = send;
  expect(press(send, 1, 1000)).toBe(false);
  expect(press(send, 2, 1100)).toBe(false);
  // Closed, moved, or covered by a dialog or a menu
  there = card;
  expect(press(card, 2, 1200)).toBe(true);
  // A later press is its own
  expect(press(card, 1, 3000)).toBe(false);
});


it("lets a quick press on a neighbor through while the first is still in its place", () => {
  const one = el(), two = el();
  there = one;
  press(one, 1, 5000);
  expect(press(two, 1, 5100)).toBe(false);
});


it("lets the tour's Next be pressed again though each step draws its own", () => {
  const next = el(".driver-popover-footer button"), fresh = el(".driver-popover-footer button");
  there = fresh;
  press(next, 1, 7000);
  expect(press(fresh, 2, 7100)).toBe(false);
});


it("keeps a button that turns into its opposite from undoing itself", () => {
  const keep = el("[data-once]");
  there = keep;
  press(keep, 1, 8000);
  expect(press(keep, 2, 8100)).toBe(true);
  expect(press(keep, 1, 9000)).toBe(false);
});


it("counts a quick tap in the same spot, but not one elsewhere, later, or from the keyboard", () => {
  for (const [detail, at, x, dropped] of [[1, 150, 12, true], [1, 600, 12, false], [1, 150, 200, false], [0, 150, 10, false]] as const) {
    const send = el(), card = el();
    there = send;
    press(send, 1, 10_000);
    there = card;
    expect(press(card, detail, 10_000 + at, x)).toBe(dropped);
  }
});


it("never holds back the press a label passes on to its field", () => {
  const box = el(), words = Object.assign(el(), { closest: () => words, control: box });
  there = words;
  press(words, 1, 30_000);
  expect(press(box, 1, 30_000)).toBe(false);
});


it("remembers where a tick box was pressed again, so a row that moves is not ticked by the second half", () => {
  const box = Object.assign(el(), { closest: () => words }), other = el();
  const words = Object.assign(el(), { control: box });
  there = box;
  press(box, 1, 40_000);
  press(box, 1, 50_000);
  there = other;
  expect(press(other, 2, 50_100)).toBe(true);
});


it("keeps the last real press when a click with no count comes between", () => {
  const label = el(), box = el();
  there = label;
  press(label, 1, 20_000);
  expect(press(box, 0, 20_000)).toBe(false);
  expect(press(label, 2, 20_100)).toBe(false);
});
