// apps/api/src/lib/alert.ts - How mail that only neon1 receives (the contact form, bug and feedback reports, assessment
// and call requests, chat alerts) leaves the API: through neon1's alert service when one is set up, else straight
// out. A service that is down, slow, or can't send its email is passed over the same way, so a person's message is never lost to it. The service adds a phone push by severity; its title and text say who,
// which organization, and what, with a link, and never carry anyone's message.
import type { Deps } from "./kit.ts";
import type { Attachment } from "./mime.ts";


/** The sender names neon1-notify takes. It refuses any other, and the alert would then come as plain mail with no push */
export type AlertSender = "alerts" | "reach" | "requests" | "bugs" | "feedback";


/** One alert to neon1: what its email says, who gets it, and how loud it is */
export interface Alert {
  /** Whether this comes from a test run, which reaches nobody: every caller has to say. With the alert service set up, a
   * test run's alert is still logged there, marked test and routed nowhere, so a replay can follow it into admin's feed */
  testRun: boolean;
  // Names the thing said, so a retry isn't a second alert
  dedupeKey?: string;
  severity: "important" | "info";
  // Words for the phone push: who and what, never anyone's message text
  title: string;
  text: string;
  source: string;
  url?: string;
  quiet?: boolean;
  to: string[];
  mail: { subject: string; text: string; html: string; replyTo?: string; as: AlertSender; attachments?: Attachment[]; replyThread?: { kind: "chat"; ref: string } };
  // Narrows what the service sends; later retries of a kept message are email only, so the phone isn't pushed each time
  channels?: ("email" | "push")[];
  // Without the service, send a push too (chat alerts always did; the others did not)
  directPush?: boolean;
}


// Bytes as base64 for the service's JSON payload
const b64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");


// The service answers in a second or two. Past this the mail goes straight out, with time left in the outbox's 5 seconds a send
const SERVICE_MS = 3_500;


/** Send the alert. When neither the service nor the mailer takes the email it throws, so the caller's retry or error path
 * still runs; a failed push never does. When the service
 * took the alert and only its email failed, it throws a NotifyError. A service that sent the email but answered too late means neon1 gets it twice */
export async function alertNeon1(d: Pick<Deps, "mailer" | "pusher" | "notifier">, a: Alert, signal?: AbortSignal) {
  if (a.testRun) {
    // Logged marked test, with no channels and no email: words only, as noticeSuspension does. A failure never reaches the caller
    await d.notifier?.notify({ severity: a.severity, title: a.title, text: a.text, source: a.source, channels: [], test: true }, signal)
      .catch((e) => console.error(JSON.stringify({ level: "error", message: "test alert not logged", source: a.source, error: String(e).slice(0, 200) })));
    return;
  }
  let taken: Error | undefined;
  if (d.notifier) try {
    const limit = AbortSignal.timeout(SERVICE_MS);
    const r = await d.notifier.notify({
      severity: a.severity, title: a.title, text: a.text, source: a.source, ...(a.url ? { url: a.url } : {}), ...(a.quiet ? { quiet: true } : {}), ...(a.dedupeKey ? { dedupeKey: a.dedupeKey } : {}), ...(a.channels ? { channels: a.channels } : {}),
      email: {
        to: a.to, subject: a.mail.subject, text: a.mail.text, html: a.mail.html, as: a.mail.as,
        ...(a.mail.replyTo ? { replyTo: a.mail.replyTo } : {}), ...(a.mail.replyThread ? { replyThread: a.mail.replyThread } : {}),
        ...(a.mail.attachments?.length ? { attachments: a.mail.attachments.map((f) => ({ name: f.name, type: f.type, b64: b64(f.bytes), ...(f.cid ? { cid: f.cid } : {}) })) } : {}),
      },
    }, signal ? AbortSignal.any([signal, limit]) : limit);
    if (r.delivered.email === "error" || r.delivered.email.startsWith("skipped:no_allowed")) throw taken = Object.assign(new Error("alert email not sent"), { name: "NotifyError" });
    return;
  } catch (e) {
    // The caller's own time is up: its retry sends it
    if (signal?.aborted) throw e;
    console.error(JSON.stringify({ level: "error", message: "alert service failed; emailing directly", source: a.source, error: (e as Error).name || "Error" }));
  }
  try {
    for (const to of a.to) await d.mailer.send(to, a.mail.subject, a.mail.text, a.mail.html, a.mail.replyTo, signal, a.mail.attachments, a.mail.as);
  } catch (e) {
    throw taken ?? e;
  }
  if (a.directPush && d.pusher) await d.pusher.send(a.title, a.text, { url: a.url, quiet: a.quiet, signal });
}
