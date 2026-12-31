// apps/api/src/mail-reply.ts - An emailed reply handed over by neon1-notify, posted in its chat or project. What the two agree on is
// contracts/notify-1neon.json.


import { oncePerMail } from "./lib/reply.ts";
import type { Kit } from "./lib/kit.ts";
import { chatReplyByEmail } from "./routes/chat.ts";
import { projectReplyByEmail } from "./routes/stream.ts";


/** What neon1-notify sends: a chat reply names the organization, a project reply its address token */
export interface MailReply { op?: string; tenantId?: string; ref?: string; text?: string; from?: string; id?: string }

/** Post one reply and say whether it went in. Lambda may run the same mail again, so each message posts once */
export function mailReply(k: Pick<Kit, "repo" | "d" | "cfg">, e: MailReply) {
  return oncePerMail(k.repo, e.id, async () => {
    // A reply to a project message's email posts in that project's Updates, as the person it was sent to
    if (e.op === "project-reply" && e.ref && e.text && e.from) {
      const result = await projectReplyByEmail(k, e.ref, e.text, e.from);
      console.log(JSON.stringify({ level: "info", message: "project reply by email", posted: result.posted, ...(result.posted ? {} : { reason: result.reason }) }));
      return result;
    }
    if (e.op !== "chat-reply" || !e.tenantId || !e.text || !e.from) throw new Error("bad neon1-notify event");
    const result = await chatReplyByEmail({ ...k, drainNow: async () => undefined }, e.tenantId, e.text, e.from);
    console.log(JSON.stringify({ level: "info", message: "chat reply by email", posted: result.posted, ...(result.posted ? {} : { reason: result.reason }) }));
    return result;
  });
}
