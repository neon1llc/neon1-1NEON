// apps/api/src/signs.test.ts - Every route is counted by the deployed handler (lib/signs.ts), with nothing about the caller in the count.


import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { SSMClient } from "@aws-sdk/client-ssm";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ROUTES } from "./lib/allowed.ts";


vi.mock("./store/dynamo.ts", async (real) => ({ ...(await real<object>()), DynamoTable: (await import("./store/memory.ts")).MemoryTable }));

// Made up: the real rules are private. Every request holds the one sign, so each is written at once
const RULES = JSON.stringify({ v: 1, sees: { "1neon": [] }, signs: [{ w: 50, is: { "user-agent": "." } }] });
const written: { Key?: Record<string, unknown> }[] = [];
const counts = () => written.filter((input) => JSON.stringify(input.Key ?? {}).includes("SIGNS#"));
const event = (method: string, rawPath: string) => ({
  version: "2.0", rawPath, rawQueryString: "", isBase64Encoded: false, body: "{}",
  headers: { host: "x", "content-type": "application/json", "user-agent": "Someone", "cloudfront-viewer-address": "203.0.113.9:4000" },
  requestContext: { http: { method, path: rawPath, sourceIp: "198.51.100.1" } },
});


beforeEach(() => {
  vi.resetModules();
  written.length = 0;
  for (const what of ["log", "warn", "error"] as const) vi.spyOn(console, what).mockImplementation(() => undefined);
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  vi.spyOn(DynamoDBClient.prototype, "send").mockImplementation((async (command: { input: object }) => (written.push(command.input), {})) as never);
  vi.spyOn(SSMClient.prototype, "send").mockImplementation((async ({ input }: { input: { Names: string[] } }) => ({
    Parameters: input.Names.filter((name) => name.endsWith("/request_signs")).map((Name) => ({ Name, Value: RULES })),
  })) as never);
  for (const [k, v] of Object.entries({ APP_ENV: "dev", TABLE_NAME: "t", USER_POOL_ID: "us-east-1_test", USER_POOL_CLIENT_ID: "c", AUTH_DOMAIN: "a.example", MAIL_FROM: "a@neon1.tech", DOCS_BUCKET: "d", AWS_REGION: "us-east-1", REQUEST_SIGNS_PARAM: "/1neon/dev/request_signs" })) vi.stubEnv(k, v);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});


it("counts every route, and a path that is none", async () => {
  // A second apart, since a flood's counts are written together
  vi.useFakeTimers({ toFake: ["Date"], now: Date.parse("2027-01-01T05:00:00Z") });
  const { handler } = await import("./handlers/api.ts");
  const missed: string[] = [];
  for (const route of [...Object.keys(ROUTES), "GET /no-such-route"]) {
    const [method, path] = route.split(" ") as [string, string], before = counts().length;
    await handler(event(method, `/1NEON/api${path.replace(/:\w+/g, "guess")}`) as never, {} as never);
    if (counts().length !== before + 1) missed.push(route);
    vi.setSystemTime(Date.now() + 1_000);
  }
  expect(missed).toEqual([]);
  expect(counts()[0]!.Key).toEqual({ PK: { S: "SIGNS#2027-01-01T05" }, SK: { S: "SIGNS" } });
  for (const detail of ["203.0.113.9", "198.51.100.1", "Someone", "/1NEON"]) expect(JSON.stringify(counts())).not.toContain(detail);
});

it("leaves the schedule uncounted, and counts nothing without a setting", async () => {
  const { handler } = await import("./handlers/api.ts");
  await handler({ source: "aws.events", pass: "none" } as never, { getRemainingTimeInMillis: () => 0 } as never);
  expect(counts()).toEqual([]);
  vi.resetModules();
  vi.stubEnv("REQUEST_SIGNS_PARAM", "");
  const { handler: plain } = await import("./handlers/api.ts");
  await plain(event("GET", "/1NEON/api/health") as never, {} as never);
  expect(counts()).toEqual([]);
});
