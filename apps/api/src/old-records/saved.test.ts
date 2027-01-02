// apps/api/src/old-records/saved.test.ts - What earlier versions saved still opens, still changes, and still goes away.
// saved/ holds one file for each released version, made by that version's own code (docs/old-records.md).

import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetClock } from "../offline/clock.ts";
import { readData } from "../offline/data.ts";
import type { Row } from "../store/types.ts";
import { lost } from "./compare.ts";
import { BACK, expected } from "./expected.ts";
import { ADA, BEN, bankDispute, CAM, FAY, IVY, JOY, project } from "./journey.ts";
import { answersFor, GONE, NOT_READ, READS, routesHere, type Saved } from "./reads.ts";
import { OP, world, type Reply } from "./world.ts";

// Set when an older version is trying a newer one's records (scripts/old-records.mjs back)
const back = Boolean(process.env.OLD_RECORDS_BACK);
const folder = new URL("./saved/", import.meta.url);
const files = readdirSync(folder).map((name) => readFileSync(new URL(name, folder), "utf8"));
const versions = files.map((text) => ({ text, ...(JSON.parse(text) as Saved) }));
const network = globalThis.fetch;
beforeEach(() => { for (const how of ["log", "warn", "error", "info"] as const) vi.spyOn(console, how).mockImplementation(() => {}); });
afterEach(() => { resetClock(); globalThis.fetch = network; vi.restoreAllMocks(); });

const key = (r: Row) => `${r.PK} ${r.SK}`;
/** Every field of a row that another copy of it lacks, however deep. Entries of a list are held against those with their id */
const missing = (was: unknown, now: unknown, at = ""): string[] => {
  if (!was || typeof was !== "object" || !now || typeof now !== "object") return [];
  const named = (x: unknown, i: string) => (Array.isArray(was) ? (now as { id?: string }[]).find((y) => y?.id === (x as { id?: string } | null)?.id) : (now as Record<string, unknown>)[i]);
  return Object.entries(was).filter(([, x]) => x !== undefined).flatMap(([i, x]) => {
    const same = named(x, i), place = Array.isArray(was) ? at : `${at}.${i}`;
    return same === undefined ? [place] : missing(x, same, place);
  });
};
/** Each row that is gone, and each field a row no longer has */
const dropped = (before: Row[], after: Row[]) => {
  const now = new Map(after.map((r) => [key(r), r]));
  return before.flatMap((r) => { const same = now.get(key(r)); return same ? missing(r, same).map((f) => `${key(r)} lost ${f}`) : [`${key(r)} is gone`]; });
};
/** What was paid on an invoice, each payment in cents */
const payments = async (p: ReturnType<typeof project>, invoice: string): Promise<number[]> => (await p.read()).items.filter((i: Reply) => i.kind === "payment" && i.fields.invoiceId === invoice).map((i: Reply) => i.fields.amountCents);
const fingerprint = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 12);

it.skipIf(back)("asks every address the API reads from", () => {
  expect(routesHere()).toEqual([...Object.keys(READS), ...NOT_READ].sort());
  expect(GONE.filter((r) => routesHere().includes(r))).toEqual([]);
});

describe.each(versions.flatMap((saved) => (back ? [false] : [false, true]).map((switches) => ({ ...saved, switches, how: switches ? "with both switches on" : "as released" }))))("records saved by $version, $how", (saved) => {
  const { ids } = saved;
  const id = (name: string) => ids[name]!;
  const open = () => world(readData(JSON.stringify(saved.data)), saved.switches);

  it("open for everyone they opened for, saying what they said, and for nobody new", async () => {
    const now = await answersFor(await open(), ids);
    const fine = back ? (x: string) => BACK.some((r) => r.test(x)) : expected(saved.version);
    const out = Object.entries(saved.answers).flatMap(([who, before]) => Object.entries(before).flatMap(([path, was]) => (path in now[who]! ? lost(was, now[who]![path], `${who} ${path}`) : [`${who} ${path} is refused`])));
    expect(out.filter((x) => !fine(x))).toEqual([]);
    expect(Object.entries(now).flatMap(([who, all]) => Object.keys(all).filter((path) => !(path in saved.answers[who]!)).map((path) => `${who} ${path}`))).toEqual([]);
  }, 60_000);

  it("take an everyday change of each kind, and lose nothing by it", async () => {
    const w = await open(), before = w.site.table.snapshot(), records = [...w.site.data.records].map(([k, r]) => [k, fingerprint(r)]);
    const org = id("org"), a = project(w, org, id("approved"), ADA), m = project(w, org, id("money"), ADA), c = project(w, id("cardOrg"), id("charges"), FAY);
    const paid = async (name: string) => (await payments(m, id(name))).reduce((n, x) => n + x, 0);

    // Money: pay, issue, void, dispute, answer, and what the bank says of payments made before
    await m.paid(id("part"), 35_000);
    expect(await paid("part")).toBe(60_000);
    await m.act(OP, id("draft"), "issue");
    await m.act(OP, id("taxed"), "issue");
    await m.act(OP, id("disputed"), "dispute/resolve", { note: "One hour comes off.", creditCents: 15_000 });
    await m.act(BEN, id("open"), "dispute", { cents: 10_000, reason: "An hour too many" });
    await m.act(OP, id("discount"), "void", { reason: "The wrong discount" });
    await m.online(id("answered"), "card");
    expect(await paid("answered")).toBe(90_000);
    await m.online(id("credited"), "card");
    expect(await paid("credited")).toBe(75_000);
    await w.site.money.settle(id("bankPage"), true);
    expect(await paid("bank")).toBe(120_000);
    await bankDispute(w, id("heldPage"), 130_000, "won");
    expect(await paid("held")).toBe(130_000);
    await c.act(OP, id("scheduledDisputed"), "dispute/resolve", { note: "The page is there." });
    await w.ok(FAY, "POST", `${c.at}/invoices/${id("scheduled")}/autopay/off`, { version: await c.v(id("scheduled")) });

    // Approvals, and the work they allowed
    await w.ok(ADA, "POST", `${a.at}/items/${id("changeOpen")}/approve-change`, { version: await a.v(id("changeOpen")), initials: "AL" });
    await w.ok(ADA, "POST", `${a.at}/items/${id("step")}/accept`, { version: await a.v(id("step")), signature: a.sign() });
    await a.edit(CAM, id("task"), { title: "Send both spreadsheets" });
    await w.ok(CAM, "POST", `${a.at}/items/${id("task")}/comments`, { body: "Sent." });
    await a.add(OP, "change", "Another shelf", { fields: { cost: "$100", amount: 100 } });
    const fix = project(w, id("cardOrg"), id("quickFix"), FAY);
    await w.ok(FAY, "POST", `${fix.at}/items/${id("fixStep")}/accept`, { version: await fix.v(id("fixStep")), signature: fix.sign() });

    // Projects and the organization
    await project(w, org, id("paused"), ADA).does(OP, "/resume");
    await project(w, org, id("waiting"), ADA).does(OP, "/waiting/clear");
    await w.ok(ADA, "PUT", `/t/${org}/billing/details`, { poNumber: "PO-119", payablesEmail: "payables@larchlantern.example" });
    await w.ok(ADA, "PUT", `/t/${org}/agreement/choices`, { caseStudies: "later", naming: "no", authorized: true });
    await w.ok(OP, "POST", `/t/${org}/chat`, { text: "All set." });
    const me = await w.ok(IVY, "GET", "/me");
    await w.ok(IVY, "PATCH", "/me", { version: me.user.version, name: "Ivy R. Stone" });
    const free = await w.ok(IVY, "GET", `/t/${id("freeOrg")}/projects/${id("freeProject")}`);
    await w.ok(IVY, "PATCH", `/t/${id("freeOrg")}/projects/${id("freeProject")}`, { version: free.project.version, name: "Reading club, spring" });

    // Work that goes on again is no longer waiting or paused, and an issued invoice no longer needs what its draft saw
    // Going back, v0.35.2 doesn't know the hour a bank took money back. Without it, the day after is used (disputes.ts)
    expect(dropped(before, w.site.table.snapshot()).map((x) => x.replace(/[0-9a-z]{20,}/g, "*")).filter((x) => !/ lost \.(waiting|paused|fields\.sawIssued)$/.test(x) && !(back && x.endsWith(" lost .fields.reversals.taken")))).toEqual([]);
    // The locked copies of what was signed and billed are as they were
    expect(records.filter(([k, f]) => fingerprint(w.site.data.records.get(k!)) !== f)).toEqual([]);
  }, 60_000);

  it("come back from an archive and a reset, and finish a sign-up", async () => {
    const w = await open();
    for (const name of ["deletedOrg", "resetOrg"]) {
      // Only a reset has rows enough to put back to need the worker
      const worker = saved.switches && name === "resetOrg";
      const r = await w.call(OP, "POST", `/archives/${id(name)}/${id(`${name}Stamp`)}/restore${saved.switches ? "?job=1" : ""}`, {});
      expect(r.status, JSON.stringify(r.body)).toBe(worker ? 202 : 200);
      if (worker) await vi.waitFor(async () => expect((await w.ok(OP, "GET", `/orgs/${id(name)}/jobs/${r.body.job}`)).state).toBe("done"), 5000);
      const { items } = await w.ok(OP, "GET", `/t/${id(name)}/projects/${id(`${name}Project`)}`);
      expect(items.filter((i: Reply) => i.kind === "invoice").map((i: Reply) => i.status)).toEqual(["paid"]);
      expect(items.filter((i: Reply) => i.kind === "payment").map((i: Reply) => i.fields.amountCents)).toEqual([61_000]);
    }
    w.site.data.accounts.set(JOY, { sub: "made-up-joy", passkeys: [] });
    expect((await w.ok(JOY, "GET", "/me")).orgs.map((o: Reply) => o.name)).toEqual(["Millbrook Yarn"]);
  }, 60_000);

  it("go through 45 days of the scheduled work: charges, notices, and what is due to be cleared", async () => {
    const w = await open(), c = project(w, id("cardOrg"), id("charges"), FAY), before = w.site.table.snapshot();
    expect((await w.site.advance("45d")).failed).toEqual([]);
    w.again();
    const paid = (name: string) => payments(c, id(name));
    // Charged once. The disputed part waits for an answer, and the one to be paid another way isn't charged
    expect({ scheduled: await paid("scheduled"), disputed: await paid("scheduledDisputed"), answered: await paid("scheduledAnswered"), off: await paid("off") }).toEqual({ scheduled: [51_000], disputed: [40_000], answered: [53_000], off: [] });
    const m = project(w, id("org"), id("money"), ADA);
    expect(await payments(m, id("missed"))).toEqual([21_000]);
    // The deleted organization's 30 days are over, and the reset's. A free account nobody came back to is over too. Nothing of a client's goes
    const left = w.site.table.snapshot(), gone = dropped(before, left).filter((x) => x.endsWith(" is gone"));
    expect(left.filter((r) => JSON.stringify(r).includes(id("deletedOrgProject"))).map(key)).toEqual([]);
    for (const name of ["org", "cardOrg"]) expect(gone.filter((x) => x.startsWith(`T#${id(name)}`) && !/NOTIF|ttl/i.test(x)), name).toEqual([]);
  }, 120_000);
});
