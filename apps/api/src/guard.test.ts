// apps/api/src/guard.test.ts - Refused addresses can't sign up or be invited, and can ask for another look.

import { expect, test } from "vitest";
import { signupGuard } from "./lib/guard.ts";

test("the bundled list answers without a table, and the owner's block wins", async () => {
  const guard = signupGuard();
  expect(await guard.check("a@mailinator.com")).toBe("temporary");
  expect(await guard.check("a@neon1.tech")).toBe(undefined);
  await guard.block("some.one@gmail.com", "owner");
  expect(await guard.check("someone+x@gmail.com")).toBe("blocked");
});
