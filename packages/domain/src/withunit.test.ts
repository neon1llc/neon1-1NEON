// packages/domain/src/withunit.test.ts - A measure keeps its value, unit, and singular form readable.


import { describe, expect, it } from "vitest";
import { withUnit } from "./withunit.ts";


describe("withUnit()", () => {
  it("formats currency, percentages, and grouped values", () => {
    expect(withUnit(1450, "USD")).toBe("$1,450");
    expect(withUnit(12.345, "%")).toBe("12.35%");
    expect(withUnit(1250, "hours")).toBe("1,250 hours");
  });

  it("keeps negative signs and trims the unit", () => {
    expect(withUnit(-1, " days ")).toBe("-1 day");
    expect(withUnit(-2500, "$")).toBe("-$2,500");
  });

  it("uses singular unit wording for one and leaves an absent value absent", () => {
    expect(withUnit(1, "boxes")).toBe("1 box");
    expect(withUnit(1, "calories")).toBe("1 calorie");
    expect(withUnit(undefined, "hours")).toBeUndefined();
  });
});
