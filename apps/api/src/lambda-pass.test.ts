// apps/api/src/lambda-pass.test.ts - What counts as forgotten when neon1-verify answers.


import { LambdaClient } from "@aws-sdk/client-lambda";
import { afterEach, expect, it, vi } from "vitest";
import { LambdaPass } from "./services.ts";

const answers = (body: object, extra: object = {}) => vi.spyOn(LambdaClient.prototype, "send").mockImplementation((async () => ({ Payload: new TextEncoder().encode(JSON.stringify(body)), ...extra })) as never);
afterEach(() => vi.restoreAllMocks());

it("is done only when the service says so, or when the address could never have had a pass", async () => {
  const pass = new LambdaPass("verify");
  answers({ ok: true });
  await expect(pass.forget("a@example.com")).resolves.toBeUndefined();
  answers({ ok: false, reason: "busy" });
  await expect(pass.forget("a@example.com")).rejects.toThrow("pass not forgotten");
  answers({}, { FunctionError: "Unhandled" });
  await expect(pass.forget("a@example.com")).rejects.toThrow("verify failed");
  answers({ ok: false, reason: "input" });
  await expect(pass.forget("not an address")).resolves.toBeUndefined();
});
