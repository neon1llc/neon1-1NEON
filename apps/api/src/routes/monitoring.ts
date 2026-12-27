// apps/api/src/routes/monitoring.ts - Account controls and signed session statements for site visits.


import { z } from "zod";
import { body, fail, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { allowedByDefault as defaultOn, newMonitoringStatement, signStatement } from "../monitoring.ts";
import { sendMonitoringStatement } from "../lib/monitoring-session.ts";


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
    const input = await body(c, z.object({ action: z.string().regex(/^(connect|turn-off)$/), explicit: z.boolean().optional() }));
    const action = input.action as "connect" | "turn-off";
    if (!jti) fail(401, "signed_out", "Sign in to continue.");

    const country = c.req.header("cloudfront-viewer-country");
    const gpc = c.req.header("sec-gpc") === "1";
    const allowedByDefault = action === "connect" && !input.explicit && defaultOn(country, gpc, Boolean(user.siteMonitoringOffAt));
    if (action === "connect" && !input.explicit && !allowedByDefault) fail(403, "explicit_choice_required", "Choose connect to turn this on.");

    const next = action === "connect"
      ? { ...user, siteMonitoringOffAt: undefined, version: user.version + 1, updatedAt: now(), updatedBy: user.id }
      : { ...user, siteMonitoringOffAt: now(), version: user.version + 1, updatedAt: now(), updatedBy: user.id };
    await repo.saveUser(next, user.version);

    const statement = newMonitoringStatement({
      email: user.email.toLowerCase(),
      allowedByDefault,
      action,
      ...(action === "connect" ? { sessionId: jti, explicit: input.explicit === true } : {}),
    });
    const token = await signStatement(statement, d.cfg.monitoringSecret);
    if (action === "turn-off") {
      await sendMonitoringStatement(d.cfg.monitoringCollectorUrl, token);
      return c.json({ connected: false, optedOut: true });
    }
    return c.json({ token, collectorUrl: d.cfg.monitoringCollectorUrl, name: user.name, email: user.email, allowedByDefault });
  });
}
