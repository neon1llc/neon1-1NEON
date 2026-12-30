// apps/api/src/lib/messagemail.ts - The email a project message sends to everyone else on the project, with
// the message in the mail and, where reply-by-email is set up, a Reply-To that posts the answer back.
import { factMail, gist, subjectOf } from "@neon1llc/tokens/email/fact-mail";


/** To one person on the project: who wrote and the words themselves, which are the mail */
export function messageMail(o: { by: string; org: string; projectKey: string; projectName: string; body: string; url: string; replyTo?: string; settingsUrl?: string }) {
  return {
    subject: subjectOf(o.projectKey, `${o.by} wrote`),
    ...factMail({
      kicker: "project message",
      title: `${o.by} wrote`,
      sub: `${o.projectKey} ${o.projectName}`,
      preheader: gist(o.body, 90),
      blocks: [["", o.body]],
      facts: [],
      action: { label: "Open the project's updates", url: o.url },
      ...(o.replyTo ? { before: ["Reply to this email to answer everyone on the project."] } : {}),
      why: `You're a member of ${o.org} on 1NEON.`,
      settingsUrl: o.settingsUrl,
    }),
    replyTo: o.replyTo,
    as: "portal" as const,
  };
}
