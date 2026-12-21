// apps/api/src/devmail.ts - Dev mail that only automation reads stays out of real inboxes. In dev, mail to a test
// inbox's plus-aliases (dev-guard.ts TEST_INBOXES) is kept in the table for three days instead of being sent, and
// a signed-in test identity reads its own with GET /dev/mail. Built only with MACHINE_SIGNIN=1, like machine.ts.


import type { Mailer } from "./services.ts";
import type { TableStore } from "./store/types.ts";
import { TEST_INBOXES } from "./dev-guard.ts";
import { fail, who } from "./lib/http.ts";
import type { App, Kit } from "./lib/kit.ts";


// Kept long enough for a scenario run and its re-runs; DynamoDB's TTL removes them after
const KEEP_SECONDS = 3 * 24 * 3600;
// A DynamoDB item holds 400 KB; bodies are cut well short of that
const MAX_BODY = 120_000;
const pk = (to: string) => `DEVMAIL#${to.toLowerCase()}`;


/** A plus-alias of a test inbox: mail only automation reads. The bare inboxes themselves still get real mail */
export function machineInbox(email: string) {
  const e = email.trim().toLowerCase();
  return e.includes("+") && TEST_INBOXES.includes(e.replace(/\+[^@]*@/, "@"));
}

/** Keeps mail to machine inboxes in the table and sends everything else on */
export function sinkMailer(table: TableStore, mailer: Mailer, now = () => Date.now()): Mailer {
  return {
    async send(to, subject, text, html, replyTo, signal, attachments, as) {
      if (!machineInbox(to)) return mailer.send(to, subject, text, html, replyTo, signal, attachments, as);
      const at = new Date(now()).toISOString();
      await table.write([{
        put: {
          PK: pk(to),
          SK: `${at}#${crypto.randomUUID()}`,
          ttl: Math.floor(now() / 1000) + KEEP_SECONDS,
          at, subject, replyTo, as,
          text: text.slice(0, MAX_BODY),
          html: html.slice(0, MAX_BODY),
          attachments: (attachments ?? []).map((a) => a.name),
        },
        guard: { create: true },
      }]);
    },
  };
}


/** GET /dev/mail?to=<address>: newest first, for that identity itself or an operator */
export function devMailRoutes(app: App, k: Kit) {
  app.get("/dev/mail", async (c) => {
    const { user, actor } = who(c);
    const to = (c.req.query("to") ?? user.email).trim().toLowerCase();
    if (!machineInbox(to)) fail(404, "not_found", "No kept mail for that address.");
    if (to !== user.email.toLowerCase() && !actor.operator) fail(403, "forbidden", "Only that identity or an operator can read its mail.");
    const rows = await k.repo.table.query(pk(to), undefined, { limit: Math.min(Number(c.req.query("limit")) || 20, 50), reverse: true });
    const mail = rows.map((r) => ({ at: r.at, subject: r.subject, text: r.text, html: r.html, replyTo: r.replyTo, attachments: r.attachments, links: [...String(r.html ?? "").matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]) }));
    return c.json({ to, mail });
  });
}
