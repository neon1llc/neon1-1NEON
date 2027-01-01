// apps/web/src/pages/invite-people.test.ts - Addresses pasted into the invitation box.


import { describe, expect, it } from "vitest";
import { addresses } from "./invite-people.tsx";


describe("pasted addresses", () => {
  it("takes the address from a mail program's name and brackets", () => {
    expect(addresses('Elena Park <Elena.Park@m.example>, "Park, Sam" <s@m.example>; <t@m.example>')).toEqual(["elena.park@m.example", "s@m.example", "t@m.example"]);
    expect(addresses("a@m.example <b@m.example>")).toEqual(["a@m.example", "b@m.example"]);
  });

  it("keeps a mistyped one, so the send can say which it is", () => {
    expect(addresses("dana.example.com, ok@m.example ok@m.example")).toEqual(["dana.example.com", "ok@m.example"]);
  });
});
