// apps/api/src/devpaymethod.ts - Dev's stand-in for Stripe's hosted page that saves a card, so a replay (which can't
// drive that page) can save a test card and get past the quick-fix approval gate (409 pay_method_needed). Only a
// machine session (machine.ts) in an organization marked test may call it, only on a Stripe test-mode key, and it
// records the card through saveMethod, the path the real return uses, so payMethod and the audit events match a real save.
// Built only with MACHINE_SIGNIN=1, like clock.ts (check-prod-build.mjs).
// Usage: POST /t/:tid/dev/pay-method {hash, consent: true} -> {method: {label, kind, last4}}; hash is the authorization's, from GET /billing/method


import { AUTOPAY_EDITION, methodLabel, type Tenant } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { saveMethod } from "./charges.ts";
import { body, fail, who, type Env } from "./lib/http.ts";
import type { App, Kit } from "./lib/kit.ts";
import { machineSessionKey } from "./replay.ts";
import { authorizationHash } from "./routes/billing.ts";


export function payMethodRoutes(app: App, k: Kit) {
  app.post("/t/:tid/dev/pay-method", async (c: Context<Env>) => {
    const t = c.get("tenant") as Tenant;
    const { jti, user, actor } = who(c);
    const machine = jti ? await k.repo.table.get(machineSessionKey(jti).PK, machineSessionKey(jti).SK) : undefined;
    if (!machine || t.test !== true) fail(404, "not_found", "Not found.");
    // The same caller as the real save: an admin of the client, in their own session
    if (actor.operator || c.get("access") !== "admin") fail(403, "admin_only", "An admin of the organization saves its card.");
    const input = await body(c, z.object({ hash: z.string(), consent: z.literal(true) }));
    const pay = k.d.payments;
    if (!pay?.saveTestCard) fail(503, "payments_off", "Saving a card isn't set up here.");
    // A live key never gets a test card
    if (!pay.testMode) fail(409, "live_key", "This stand-in runs only on a Stripe test-mode key.");
    if (input.hash !== (await authorizationHash())) fail(409, "authorization_changed", "The payment authorization changed since you opened it. Read it again, then save.");
    const by = { id: user.id, name: user.name || user.email, email: user.email, edition: AUTOPAY_EDITION, hash: input.hash };
    const m = await pay.saveTestCard({ customer: t.payMethod?.customer, tenantId: t.id, orgName: t.name, email: user.email, by });
    const kept = await saveMethod(k, m, by);
    return c.json({ method: kept ? { label: methodLabel(kept), kind: kept.kind, last4: kept.last4 } : null });
  });
}
