// packages/domain/src/change-effect.test.ts - What the words beside a change's initials say it does to the price, each
// case checked against the code the price itself comes from (workPrice, quickFixCap, hoursStanding)

import { describe, expect, it } from "vitest";
import { changeEffectWords, changePriceEffect, hoursStanding, quickFixCap, workPrice } from "./billing.ts";
import type { Item } from "./model.ts";

const day = (n: number) => new Date(Date.UTC(2027, 0, n)).toISOString();
const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>, at: string): Item => ({ id, kind, status, title: id, body: "", createdAt: at, updatedAt: at, fields, version: 1 }) as unknown as Item;
const decide = (id: string, n: number, terms: Record<string, unknown>, more: Record<string, unknown> = {}) => rec(id, "decision", "approved", { optionId: `o-${id}`, terms: { title: id, ...terms }, approvedAt: day(n), ...more }, day(n));
const change = (fields: Record<string, unknown>, n = 5) => rec("c1", "change", "open", fields, day(n));
const agreed = (n: number) => ({ agreed: { by: "u", name: "Priya Raman", initials: "PR", at: day(n) } });
const FIXED = { pricing: "fixed", cost: "$4,800 fixed" };
// 10 to 16 hours at $120: $1,200 to $1,920
const HOURLY = { pricing: "estimate" as const, rateCents: 12_000, hoursLow: 10, hoursHigh: 16 };
const says = (c: Item, items: Item[], o = {}) => changeEffectWords(changePriceEffect(c, [...items, c]), o);


describe("what a change does to the price, said beside the initials", () => {
  it("an amount is added to the price at once, fixed or estimate, by exactly what the price moves", () => {
    for (const terms of [FIXED, HOURLY]) {
      const d = decide("d1", 1, terms), c = change({ cost: "About 3 more hours", amount: 400 });
      expect(says(c, [d])).toBe("Your initials add $400 to the price.");
      const before = workPrice([d, c])!.agreed, after = workPrice([d, { ...c, fields: { ...c.fields, ...agreed(6) } }])!.agreed;
      expect(after - before).toBe(40_000);
    }
  });

  it("hours in words on an estimate are worked inside it, and its high end doesn't move", () => {
    const d = decide("d1", 1, HOURLY), c = change({ cost: "About 3 more hours" });
    expect(says(c, [d])).toBe("About $360 more as these hours are worked, inside the estimate. Its high end of $1,920 doesn't move until you approve a revised option.");
    expect(says(change({ cost: "3 to 5 hours" }), [d])).toContain("About $360 to $600 more");
    // The demo shows no rate, so no dollars are worked out from it
    expect(says(c, [d], { plain: true })).toBe("These hours are billed as they're worked, inside the estimate. Its high end doesn't move until you approve a revised option.");
    // Approved, with every hour of the estimate and the change's three logged: what can be billed stops at the high end
    const done = [d, { ...c, fields: { ...c.fields, ...agreed(6) } }, rec("t1", "time", "done", { date: "2027-01-08", hours: 19 }, day(8))];
    expect(hoursStanding(HOURLY, done)).toMatchObject({ billable: 16, earnedCents: 192_000, over: 3 });
    expect(workPrice(done)!.agreed).toBe(192_000);
  });

  it("a cost in words alone is in no figure until a revised option", () => {
    const d = decide("d1", 1, FIXED);
    for (const cost of ["About 3 more hours", "$400 more", "One more license"]) {
      const c = change({ cost });
      expect(says(c, [d])).toBe("Not in the price yet. neon1 prices it in a revised option for you to approve.");
      expect(workPrice([d, { ...c, fields: { ...c.fields, ...agreed(6) } }])!.agreed).toBe(480_000);
    }
    // On an estimate too, when the words name no hours
    expect(says(change({ cost: "One more license" }), [decide("d1", 1, HOURLY)])).toBe("Not in the price yet. neon1 prices it in a revised option for you to approve.");
  });

  it("time alone leaves the price as it is", () => {
    const d = decide("d1", 1, FIXED), c = change({ time: "One more week" });
    expect(says(c, [d])).toBe("Your initials agree to the new time. The price doesn't change.");
    expect(workPrice([d, { ...c, fields: { ...c.fields, ...agreed(6) } }])!.agreed).toBe(480_000);
  });

  it("names the phase it adds to when more than one is in force", () => {
    const one = decide("Assessment", 1, FIXED), two = decide("Build", 10, { pricing: "fixed", cost: "$9,000 fixed" }, { adds: "Assessment" });
    expect(says(change({ cost: "$400", amount: 400, phase: "Assessment" }, 12), [one, two])).toBe("Your initials add $400 to the price of Assessment.");
    expect(says(change({ cost: "$400", amount: 400, phase: "Build" }, 12), [one, two])).toBe("Your initials add $400 to the price of Build.");
    expect(says(change({ cost: "A second report", phase: "Build" }, 12), [one, two])).toBe("Not in the price of Build yet. neon1 prices it in a revised option for you to approve.");
  });

  it("a quick fix's amount is added to its quote, as its charge cap counts it", () => {
    const d = decide("d1", 1, { pricing: "fixed", cost: "$250 fixed" }), c = change({ cost: "$140", amount: 140 });
    expect(says(c, [d], { quick: true })).toBe("Your initials add $140 to the quote.");
    expect(quickFixCap([d, { ...c, fields: { ...c.fields, ...agreed(6) } }])! - quickFixCap([d, c])!).toBe(14_000);
  });

  it("says nothing for a change approved before the price in force, which already counts it", () => {
    const c = change({ cost: "$400", amount: 400, ...agreed(2) }, 1), d = decide("d1", 3, FIXED);
    expect(changePriceEffect(c, [d, c])).toEqual({ kind: "inside" });
    expect(says(c, [d])).toBe("");
    expect(workPrice([d, c])!.agreed).toBe(480_000);
  });

  it("with no price in numbers in force, says only what the initials agree to", () => {
    expect(says(change({ cost: "$400", amount: 400 }), [])).toBe("Your initials agree to $400 for this change.");
    expect(says(change({ time: "One more week", cost: "About 3 more hours" }), [decide("d1", 1, { cost: "To be agreed" })])).toBe("Your initials agree to the time and cost above.");
  });
});
