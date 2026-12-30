// apps/api/src/lib/closingmail.ts - The email a client's people get when their project closes: thanks, what
// was delivered, and where to leave a review. It goes in place of the "moved to Closed" notice.
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";


/** neon1's Google Business Profile review form */
export const REVIEW_URL = "https://g.page/r/CcF72e3zpfFoECE/review";


/** To one of the client's people: the project is finished, what it delivered, and one favor */
export function closingMail(o: { org: string; projectKey: string; projectName: string; delivered: string[]; handover?: string; url: string; settingsUrl?: string }) {
  return {
    subject: subjectOf("Finished", `${o.projectKey} ${o.projectName}`),
    ...factMail({
      kicker: "project closed",
      title: `${o.projectName} is finished`,
      sub: `${o.projectKey} · ${o.org}`,
      preheader: "Thank you. What was delivered, and one favor.",
      intro: ["Thank you for trusting neon1 with this."],
      figure: { kind: "list", rows: o.delivered.map((v) => ({ tag: "Delivered", v })) },
      ...(o.handover ? { blocks: [["Handed over", o.handover]] } : {}),
      facts: [],
      ask: { lead: "One favor:", text: "a sentence or two on Google helps the next business decide." },
      action: { label: "Write a Google review", url: REVIEW_URL },
      before: [["Everything stays on the project in 1NEON: ", { label: "open it", url: o.url }, "."]],
      why: `You're a member of ${o.org} on 1NEON.`,
      settingsUrl: o.settingsUrl,
    }),
    as: "portal" as const,
  };
}
