// apps/api/src/lib/monitoring-session.ts - End session-bound site visit links before 1NEON sign-out.


import { fail } from "./http.ts";
import type { Kit } from "./kit.ts";
import { newMonitoringStatement, signStatement } from "../monitoring.ts";


/** Keep sign-out fail-closed until the collector has ended the session-bound link */
export async function endMonitoringSession(k: Kit, jti: string) {
  const { d, repo } = k;
  if (d.cfg.env !== "dev" || !d.cfg.monitoringSecret || !d.cfg.monitoringCollectorUrl) return;
  const session = await repo.getSession(jti);
  const user = session ? await repo.getUser(session.userId) : undefined;
  if (!user) return;
  const statement = newMonitoringStatement({ email: user.email.toLowerCase(), allowedByDefault: false, action: "end-session", sessionId: jti });
  await sendMonitoringStatement(d.cfg.monitoringCollectorUrl, await signStatement(statement, d.cfg.monitoringSecret));
}


/** Send only HMAC-authorized statements to the collector */
export async function sendMonitoringStatement(endpoint: string, token: string) {
  const response = await fetch(`${endpoint.replace(/\/$/, "")}/v1/device`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ statement: token }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) fail(503, "monitoring_unavailable", "Site visit settings couldn't be updated. Try again.");
}
