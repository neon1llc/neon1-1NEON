// apps/api/src/lambda-pass.test.ts - What counts as forgotten when neon1-verify answers.


import { LambdaClient } from "@aws-sdk/client-lambda";
import { afterEach, expect, it, vi } from "vitest";
import { LambdaPass } from "./services.ts";

const answers = (body: object, extra: object = {}) => vi.spyOn(LambdaClient.prototype, "send").mockImplementation((async () => ({ Payload: new TextEncoder().encode(JSON.stringify(body)), ...extra })) as never);
afterEach(() => vi.restoreAllMocks());

it("never holds a sign-in for long when the service hangs", async () => {
  vi.spyOn(LambdaClient.prototype, "send").mockImplementation(((_: unknown, o: { abortSignal: AbortSignal }) => new Promise((_done, stop) => o.abortSignal.addEventListener("abort", () => stop(o.abortSignal.reason)))) as never);
  const from = Date.now();
  await expect(new LambdaPass("verify").remember("a@example.com", "proof")).rejects.toThrow();
  expect(Date.now() - from).toBeLessThan(2000);
});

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
