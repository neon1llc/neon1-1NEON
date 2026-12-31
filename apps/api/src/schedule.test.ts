// apps/api/src/schedule.test.ts - The once-a-minute schedule: which half of the work each event runs, and in what order.

import { beforeEach, expect, it, vi } from "vitest";


const { ran, failing, stub } = vi.hoisted(() => {
  const ran: string[] = [], failing = new Set<string>();
  const stub = (path: () => Promise<object>, ...names: string[]) => async () => ({
    ...(await path()),
    ...Object.fromEntries(names.map((n) => [n, async () => { ran.push(n); if (failing.has(n)) throw new Error("down"); return {}; }])),
  });
  return { ran, failing, stub };
});

vi.mock("./store/dynamo.ts", async (real) => ({ ...(await real<object>()), DynamoTable: (await import("./store/memory.ts")).MemoryTable }));
vi.mock("./outbox.ts", (real) => stub(real as never, "drainOutbox")());
vi.mock("./files.ts", (real) => stub(real as never, "sweepFiles")());
vi.mock("./settle.ts", (real) => stub(real as never, "sweepMissedPayments")());
vi.mock("./charges.ts", (real) => stub(real as never, "sweepAutopay")());
vi.mock("./routes/bug.ts", (real) => stub(real as never, "sweepBugs")());
vi.mock("./routes/requests.ts", (real) => stub(real as never, "sweepRequests")());
vi.mock("./routes/signup.ts", (real) => stub(real as never, "sweepSignups")());
vi.mock("./lib/refusals.ts", (real) => stub(real as never, "recordRefusals")());
vi.mock("./lib/passforget.ts", (real) => stub(real as never, "sweepPassForgets")());
vi.mock("./routes/prospects.ts", (real) => stub(real as never, "finishPurges", "sweepQuietProspects")());
vi.mock("./routes/clients.ts", (real) => stub(real as never, "liftDue")());
vi.mock("./routes/reminders.ts", (real) => stub(real as never, "sweepOverdueInvoices", "sweepDecisionReminders")());
vi.mock("./routes/workdue.ts", (real) => stub(real as never, "sweepWorkDue")());
vi.mock("./routes/suspensions.ts", (real) => stub(real as never, "sweepDormant")());
vi.mock("./routes/nudges.ts", (real) => stub(real as never, "sweepOutlineNudges")());
vi.mock("./routes/archive.ts", (real) => stub(real as never, "sweepArchives", "sweepTestOrgs")());

const MAIL = ["drainOutbox", "sweepFiles", "sweepBugs", "sweepRequests", "sweepSignups", "finishPurges", "recordRefusals", "sweepPassForgets"];
const PASSES = ["liftDue", "sweepMissedPayments", "sweepAutopay", "sweepOverdueInvoices", "sweepDecisionReminders", "sweepWorkDue", "sweepQuietProspects", "sweepDormant", "sweepOutlineNudges", "sweepArchives"];


/** Send the function one schedule event, with 30 seconds to run unless told otherwise */
async function run(event: { pass?: string } = {}, left = 30_000) {
  const { handler } = await import("./handlers/api.ts");
  await handler({ source: "aws.events", ...event }, { getRemainingTimeInMillis: () => left } as never);
  // Its own minute of the hour only
  return ran.filter((n) => n !== "sweepTestOrgs");
}


beforeEach(() => {
  ran.length = 0;
  failing.clear();
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  for (const [k, v] of Object.entries({ APP_ENV: "dev", TABLE_NAME: "t", USER_POOL_ID: "us-east-1_test", USER_POOL_CLIENT_ID: "c", AUTH_DOMAIN: "a.example", MAIL_FROM: "a@neon1.tech", DOCS_BUCKET: "d", AWS_REGION: "us-east-1" })) vi.stubEnv(k, v);
});


it("does everything in one run when the event names no half, recording payments before it charges", async () => {
  expect(await run()).toEqual([...MAIL, ...PASSES]);
});

it("does only the half the event names", async () => {
  expect(await run({ pass: "queue" })).toEqual(MAIL);
  ran.length = 0;
  expect(await run({ pass: "sweeps" })).toEqual(PASSES);
});

it("charges nothing when payments couldn't be recorded first, and goes on with the rest", async () => {
  failing.add("sweepMissedPayments");
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(await run({ pass: "sweeps" })).toEqual(PASSES.filter((n) => n !== "sweepAutopay"));
  // The words production's money alarm looks for (infra/modules/observability)
  expect(log.mock.calls.join()).toContain("payment check");
});

it("goes on with the rest of the queue's work when the outbox fails", async () => {
  failing.add("drainOutbox");
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(await run()).toEqual([...MAIL, ...PASSES]);
  expect(log.mock.calls.join()).toContain('"step":"outbox"');
});

it("says which steps it left out", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
  failing.add("sweepMissedPayments");
  await run({ pass: "sweeps" });
  expect(log.mock.calls.join()).toContain('"message":"scheduled step left out","step":"autopay"');
  ran.length = 0;
  log.mockClear();
  // Two seconds are kept back, so this run has no time for anything
  expect(await run({ pass: "sweeps" }, 2_500)).toEqual([]);
  expect(log.mock.calls.join()).toContain('"step":"payment check"');
});
