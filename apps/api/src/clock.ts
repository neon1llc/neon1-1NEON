// apps/api/src/clock.ts - Dev's test clock, after Stripe's test clocks: a test organization's own time, moved forward
// on demand so scenario steps that wait days (quiet-prospect and inactivity emails, decision and invoice reminders,
// held assessment requests, timed suspensions ending, archives past their keep date) happen in seconds. Advancing runs those passes for that organization alone, as of its
// clock; the regular passes keep real time. A machine session's requests there run on it too (nowFor). Only a machine session (machine.ts) in an organization marked test may
// read or move it, and only forward. Built only with MACHINE_SIGNIN=1, like replay.ts (check-prod-build.mjs).
// Usage: POST /t/:tid/dev/clock {advance: "3d"} -> {offsetMs, now, ran}; GET /t/:tid/dev/clock -> {offsetMs, now}


import type { Tenant } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { body, fail, who, type Env } from "./lib/http.ts";
import type { App, Kit } from "./lib/kit.ts";
import { machineSessionKey } from "./replay.ts";
import { clockStore } from "./lib/time.ts";
import { sweepQuietProspects } from "./routes/prospects.ts";
import { sweepDormant } from "./routes/suspensions.ts";
import { sweepOutlineNudges } from "./routes/nudges.ts";
import { sweepWorkDue } from "./routes/workdue.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "./routes/reminders.ts";
import { sweepAutopay } from "./charges.ts";
import { sweepRequests } from "./routes/requests.ts";
import { liftDue } from "./routes/clients.ts";
import { sweepArchives } from "./routes/archive.ts";


// The clock's row, beside the organization's own
const clockKey = (tid: string) => ({ PK: `T#${tid}`, SK: "CLOCK#" });
// Far enough for any scenario (a year and a bit), near enough that a typo can't run an organization off the calendar
// Three years: long enough for a scenario that runs from sign-up through a renewal and a second year
const MAX_OFFSET_MS = 1100 * 86_400_000;
const UNIT_MS = { m: 60_000, h: 3_600_000, d: 86_400_000 } as const;

/** "90m", "6h", "3d" in milliseconds */
export function parseAdvance(s: string): number | undefined {
  const m = /^(\d{1,4})([mhd])$/.exec(s.trim());
  return m ? Number(m[1]) * UNIT_MS[m[2] as keyof typeof UNIT_MS] : undefined;
}

/** How far ahead this organization's clock runs, in milliseconds */
export async function clockOffset(k: Pick<Kit, "repo">, tid: string) {
  const row = await k.repo.table.get(clockKey(tid).PK, clockKey(tid).SK);
  return typeof row?.offsetMs === "number" ? row.offsetMs : 0;
}

/** Every time-driven pass, for one organization, as of `at`. Each is its own try, so one failure doesn't hide the rest */
export async function runPasses(k: Kit, t: Tenant, at: Date, drain = true) {
  const pass = (p: Promise<unknown>) => p.catch((e: unknown) => ({ error: (e as Error).name || "Error" }));
  const ran = {
    requests: await pass(sweepRequests(k, { at, only: t.id })),
    quiet: await pass(sweepQuietProspects(k, at, { only: t })),
    dormant: await pass(sweepDormant(k, at, { only: t })),
    nudges: await pass(sweepOutlineNudges(k, at, { only: t })),
    reminders: await pass(sweepDecisionReminders(k, at, { only: t })),
    // A saved method's charge comes due on this clock too, before anything is called overdue
    autopay: await pass(sweepAutopay(k, at, { only: t })),
    overdue: await pass(sweepOverdueInvoices(k, at, { only: t })),
    workdue: await pass(sweepWorkDue(k, at, { only: t })),
    // A timed suspension or turn-off ends, and an archive past its keep date is purged, as of this clock too
    lifted: await pass(liftDue(k, at, { only: t })),
    archives: await pass(sweepArchives(k, { at, only: t.id })),
  };
  // Mail the passes queued goes now, not at the next minute
  if (drain) await k.drainNow([]).catch(() => undefined);
  return ran;
}


/**
 * Requests run on the clock too: a machine session in a test organization gets its date rules (a pause's notice
 * period, ending, the pay notice) as of that organization's time, and its writes are stamped with that time
 * (lib/time.ts), so the passes that read activity agree. Registered right after the organization is loaded
 */
export function clockMiddleware(k: Pick<Kit, "repo">) {
  return async (c: Context<Env>, next: () => Promise<void>) => {
    const tenant = c.get("tenant") as Tenant | undefined;
    const { jti } = who(c);
    if (tenant?.test === true && jti && await k.repo.table.get(machineSessionKey(jti).PK, machineSessionKey(jti).SK)) {
      const ahead = await clockOffset(k, tenant.id);
      const runs = clockStore();
      if (ahead && runs) return runs.run(ahead, () => next());
    }
    await next();
  };
}


// Test clock routes: read and move a test organization's clock
export function clockRoutes(app: App, k: Kit) {
  // Only a machine session, only in a test organization, and only someone who may run it (neon1, or an admin there)
  const allowed = async (c: Context<Env>) => {
    const tenant = c.get("tenant") as Tenant;
    const { jti, actor } = who(c);
    const machine = jti ? await k.repo.table.get(machineSessionKey(jti).PK, machineSessionKey(jti).SK) : undefined;
    if (!machine || tenant.test !== true) fail(404, "not_found", "Not found.");
    if (!actor.operator && c.get("access") !== "admin") fail(403, "forbidden", "Only neon1 or an admin here can move this clock.");
    return tenant;
  };

  app.get("/t/:tid/dev/clock", async (c) => {
    const t = await allowed(c);
    const offsetMs = await clockOffset(k, t.id);
    return c.json({ offsetMs, now: new Date(Date.now() + offsetMs).toISOString() });
  });

  app.post("/t/:tid/dev/clock", async (c) => {
    const t = await allowed(c);
    const b = await body(c, z.object({ advance: z.string().max(8), quiet: z.boolean().optional() }));
    const step = parseAdvance(b.advance);
    if (!step) fail(400, "invalid", "advance: a whole number of m, h, or d, like 3d.");
    const was = await clockOffset(k, t.id);
    const offsetMs = was + step;
    if (offsetMs > MAX_OFFSET_MS) fail(400, "invalid", "That would run this clock more than 1,100 days ahead.");
    await k.repo.table.write([{ put: { ...clockKey(t.id), offsetMs, by: who(c).user.id, at: new Date().toISOString() }, guard: { always: true } }]);
    const base = Date.now();
    // The passes run once for each day the clock crosses, then at the new time, as the daily schedule would have:
    // a reminder that leads to a suspension a week later needs the days between (a week at a time past 120 days)
    // The request has about 29 seconds, so the days between stop after 15 and the passes then run at the new time
    // The first move (or any marked quiet, as a driver sends until its scenario starts) only puts the organization
    // on its scenario's calendar: nothing happened in the days it skips,
    // so they get no passes, and its activity is marked at the new time (sign-up was stamped in real time, which the
    // inactivity passes would otherwise read as weeks of silence and start deleting a free account)
    const first = was === 0 || b.quiet === true;
    if (first) await k.repo.table.write([{ put: { PK: `T#${t.id}`, SK: "ACTIVE", at: new Date(base + offsetMs).toISOString() }, guard: { always: true } }]);
    const days = first ? 0 : Math.floor(step / 86_400_000);
    const stride = days > 120 ? 7 : 1;
    let ran: Awaited<ReturnType<typeof runPasses>> | undefined;
    let crossed = 0;
    for (let n = stride; n <= days && Date.now() - base < 15_000; n += stride, crossed++) {
      ran = await runPasses(k, (await k.repo.getTenant(t.id)) ?? t, new Date(base + was + n * 86_400_000), false);
    }
    const at = new Date(base + offsetMs);
    // Read again: the passes act on the organization as it is now
    if (!first) ran = await runPasses(k, (await k.repo.getTenant(t.id)) ?? t, at);
    return c.json({ offsetMs, now: at.toISOString(), ran, days, crossed });
  });
}
