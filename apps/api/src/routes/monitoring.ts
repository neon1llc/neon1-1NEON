// apps/api/src/routes/monitoring.ts - Account controls and signed session statements for site visits.


import { z } from "zod";
import { body, fail, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { allowedByDefault as defaultOn, newMonitoringStatement, signStatement } from "../monitoring.ts";


const Request = z.object({ action: z.enum(["connect", "turn-off"]), explicit: z.boolean().optional() });


/** Add the site-monitoring preference without touching account-safety device records */
export function monitoringRoutes(app: App, k: Kit) {
  const { d, repo } = k;

  app.get("/me/monitoring", async (c) => {
    const { user, jti } = who(c);
    const country = c.req.header("cloudfront-viewer-country");
    const gpc = c.req.header("sec-gpc") === "1";
    const allowedByDefault = d.cfg.env === "dev" && defaultOn(country, gpc, Boolean(user.siteMonitoringOffAt));
    const token = d.cfg.monitoringSecret && jti ? await signStatement(newMonitoringStatement({ email: user.email.toLowerCase(), allowedByDefault, action: "status", sessionId: jti }), d.cfg.monitoringSecret) : undefined;
    return c.json({ available: d.cfg.env === "dev" && Boolean(d.cfg.monitoringSecret && d.cfg.monitoringCollectorUrl), allowedByDefault, optedOut: Boolean(user.siteMonitoringOffAt), name: user.name, email: user.email, ...(token ? { token } : {}) });
  });

  app.post("/me/monitoring", async (c) => {
    const { user, jti } = who(c);
    if (d.cfg.env !== "dev" || !d.cfg.monitoringSecret || !d.cfg.monitoringCollectorUrl) fail(404, "not_found", "This setting isn't available here.");
    const input = await body(c, Request);
    if (!jti) fail(401, "signed_out", "Sign in to continue.");

    const country = c.req.header("cloudfront-viewer-country");
    const gpc = c.req.header("sec-gpc") === "1";
    const allowedByDefault = input.action === "connect" && !input.explicit && defaultOn(country, gpc, Boolean(user.siteMonitoringOffAt));
    if (input.action === "connect" && !input.explicit && !allowedByDefault) fail(403, "explicit_choice_required", "Choose connect to turn this on.");

    const next = input.action === "connect"
      ? { ...user, siteMonitoringOffAt: undefined, version: user.version + 1, updatedAt: now(), updatedBy: user.id }
      : { ...user, siteMonitoringOffAt: now(), version: user.version + 1, updatedAt: now(), updatedBy: user.id };
    await repo.saveUser(next, user.version);

    const statement = newMonitoringStatement({
      email: user.email.toLowerCase(),
      allowedByDefault,
      action: input.action,
      ...(input.action === "connect" ? { sessionId: jti, explicit: input.explicit === true } : {}),
    });
    const token = await signStatement(statement, d.cfg.monitoringSecret);
    if (input.action === "turn-off") {
      await sendStatement(d.cfg.monitoringCollectorUrl, token);
      return c.json({ connected: false, optedOut: true });
    }
    return c.json({ token, collectorUrl: d.cfg.monitoringCollectorUrl, name: user.name, email: user.email, allowedByDefault });
  });
}


/** Keep sign-out fail-closed until the collector has ended the session-bound link */
export async function endMonitoringSession(k: Kit, jti: string) {
  const { d, repo } = k;
  if (d.cfg.env !== "dev" || !d.cfg.monitoringSecret || !d.cfg.monitoringCollectorUrl) return;
  const session = await repo.getSession(jti);
  const user = session ? await repo.getUser(session.userId) : undefined;
  if (!user) return;
  const statement = newMonitoringStatement({ email: user.email.toLowerCase(), allowedByDefault: false, action: "end-session", sessionId: jti });
  await sendStatement(d.cfg.monitoringCollectorUrl, await signStatement(statement, d.cfg.monitoringSecret));
}


async function sendStatement(endpoint: string, token: string) {
  const response = await fetch(`${endpoint.replace(/\/$/, "")}/v1/device`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ statement: token }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) fail(503, "monitoring_unavailable", "Site visit settings couldn't be updated. Try again.");
}
