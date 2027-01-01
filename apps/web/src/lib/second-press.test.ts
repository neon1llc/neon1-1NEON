// apps/web/src/lib/second-press.test.ts - A double press on something that closes does nothing more.


import { expect, it, vi } from "vitest";
import { secondPress } from "./second-press.ts";


const el = () => {
  const self = { shown: true, closest: () => self, getClientRects: () => (self.shown ? [1] : []) };
  return self;
};
const press = (target: unknown, detail: number, timeStamp: number, clientX = 10) => {
  const e = { target, detail, timeStamp, clientX, clientY: 10, preventDefault: vi.fn(), stopPropagation: vi.fn() };
  secondPress(e as unknown as MouseEvent);
  return e.preventDefault.mock.calls.length > 0;
};


it("drops the second press only when the first one's control has gone", () => {
  const send = el(), card = el();
  expect(press(send, 1, 1000)).toBe(false);
  expect(press(send, 2, 1100)).toBe(false);
  send.shown = false;
  expect(press(card, 2, 1200)).toBe(true);
  // A later press is its own
  expect(press(card, 1, 3000)).toBe(false);
});


it("counts a quick tap in the same spot, but not one elsewhere, later, or from the keyboard", () => {
  for (const [detail, at, x, dropped] of [[1, 150, 12, true], [1, 600, 12, false], [1, 150, 200, false], [0, 150, 10, false]] as const) {
    const send = el(), card = el();
    press(send, 1, 10_000);
    send.shown = false;
    expect(press(card, detail, 10_000 + at, x)).toBe(dropped);
  }
});
