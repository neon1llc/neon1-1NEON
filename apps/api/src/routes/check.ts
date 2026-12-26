// apps/api/src/routes/check.ts - What the site's forms call for the human check: a challenge, the address check,
// and the emailed code. Each route names its one operation and passes on only the fields it lists. All answer 404
// when the service is off, which is how a page knows to send as before.
import { z } from "zod";
import { body, fail } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { originCheck } from "../lib/formgate.ts";
import { Check, ask, keep, refuse, sender, type Verifier } from "../lib/verify.ts";
import { siteCodeEmail } from "../emails.ts";

const Address = z.string().trim().max(200);

export function checkRoutes(app: App, k: Kit) {
  const { d } = k;
  const service = (): Verifier => d.verify ?? fail(404, "not_found", "Not found.");

  app.get("/check/challenge/:action", async (c) => {
    const action = c.req.param("action");
    if (!["contact", "code", "bug", "feedback"].includes(action)) fail(404, "not_found", "No such form.");
    const { ip, device } = sender(c);
    const r = await ask(service(), "gate.issue", { action, ip, device });
    if (!r.ok) refuse(r);
    return c.json({ challenge: r.challenge });
  });

  // As the address is typed into the email step: limited and paced by the service
  app.post("/check/address", async (c) => {
    originCheck(c, k);
    const m = await body(c, z.object({ email: Address }));
    const r = await ask(service(), "email.precheck", { email: m.email, ip: sender(c).ip });
    if (r.reason === "busy") refuse(r);
    return c.json({ ok: r.ok, message: r.message, suggest: r.suggest });
  });

  // A code to the address, unless this browser already proved it
  app.post("/check/code", async (c) => {
    originCheck(c, k);
    const verify = service();
    const m = await body(c, z.object({ email: Address, check: Check }));
    const who = sender(c);
    const gate = await ask(verify, "gate.verify", { ...m.check, ...who, action: "code" });
    if (!gate.ok || !gate.pass) refuse(gate);
    const r = await ask(verify, "code.start", { pass: gate.pass, email: m.email, ip: who.ip, device: who.device });
    if (r.reason === "busy") refuse(r);
    if (r.known) return c.json({ ok: true, known: true });
    if (!r.ok || !r.send) return c.json({ ok: false, message: r.message, reason: r.reason });
    const mail = siteCodeEmail({ code: r.send.code });
    await d.mailer.send(r.send.to, mail.subject, mail.text, mail.html, undefined, undefined, undefined, mail.as);
    // The ticket goes to the page and the code to the inbox, never the other way round
    return c.json({ ok: true, ticket: r.ticket });
  });

  app.post("/check/confirm", async (c) => {
    originCheck(c, k);
    const m = await body(c, z.object({ email: Address, code: z.string().trim().max(12), ticket: z.string().max(64) }));
    const r = await ask(service(), "code.confirm", { email: m.email, code: m.code, ticket: m.ticket, device: sender(c).device });
    if (r.reason === "busy") refuse(r);
    if (!r.ok) return c.json({ ok: false, reason: r.reason, message: r.message });
    keep(c, r);
    return c.json({ ok: true });
  });
}
