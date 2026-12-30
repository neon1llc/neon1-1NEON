// apps/api/src/lib/chatmail.ts - The two emails chat sends: neon1's alert that someone wrote, and the person's
// notice that a reply is waiting. Both use the shared fact layout (@neon1llc/tokens/email/fact-mail).
import { REPLY_HOURS_TEXT } from "@1neon/domain";
import { factMail, gist, subjectOf } from "@neon1llc/tokens/email/fact-mail";


/** To neon1: someone wrote. The message is in the mail itself, so the inbox link is only needed to answer */
export function chatAlertMail(o: { name: string; email: string; org?: string; free: boolean; body: string; private?: boolean; replyable?: boolean; unread: number; url: string; at: Date; zone?: string }) {
  return {
    subject: subjectOf("Chat", o.org ? `${o.name} (${o.org})` : o.name),
    ...factMail({
      kicker: "chat",
      title: `${o.name} wrote`,
      sub: [o.org, o.free ? "free account" : "", o.unread > 1 ? `${o.unread} waiting` : ""].filter(Boolean).join(" · ") || undefined,
      preheader: `${o.name}: ${gist(o.body, 80)}`,
      blocks: [[o.private ? "Private to you" : "", o.body]],
      facts: [],
      action: { label: "Reply in 1NEON", url: o.url },
      ...(o.replyable ? { before: ["Reply to this email to answer in the chat."] } : {}),
      why: "More messages add to this alert until you open the chat.",
    }),
    as: "reach" as const,
  };
}


/** To the person: a reply is waiting. The reply is in the mail so a phone can read it without signing in */
export function chatReplyMail(o: { body: string; url: string; at: Date; zone?: string; private?: boolean }) {
  return {
    subject: "Reply from neon1",
    ...factMail({
      kicker: "chat reply",
      title: "neon1 replied",
      preheader: gist(o.body, 90),
      blocks: [["", o.body]],
      facts: [],
      action: { label: "Open the conversation", url: o.url },
      before: [o.private ? "Only you and neon1 can see it." : "Everyone in your organization's chat can see it."],
      why: `This is your organization's chat with neon1 in 1NEON. neon1 reads it ${REPLY_HOURS_TEXT}.`,
    }),
    as: "portal" as const,
  };
}


/** To neon1: a message was flagged, reported, or a person was muted automatically. The cause is the headline */
export function chatFlagMail(o: { name: string; org: string; free: boolean; reason: string; body?: string; url: string; at: Date; zone?: string }) {
  const [, kind, detail] = /^(Flagged|Reported by|Muted automatically)(?:: | |\b)(.*)$/s.exec(o.reason) ?? [];
  const title = kind === "Flagged" ? `${o.name}'s message was flagged` : kind === "Reported by" ? `${o.name}'s message was reported` : kind === "Muted automatically" ? `${o.name} was muted automatically` : o.reason;
  const fact = kind === "Flagged" ? { k: "Flagged for", v: detail! } : kind === "Reported by" ? { k: "Reported by", v: detail! } : kind ? { k: "Reason", v: detail!.replace(/^for /, "For ") } : undefined;
  return {
    subject: subjectOf("Chat flagged", `${o.name} (${o.org})`),
    ...factMail({
      kicker: "chat moderation",
      title,
      sub: `${o.org}${o.free ? " · free account" : ""}`,
      preheader: `${o.name}: ${o.reason}`,
      ...(o.body ? { blocks: [["", o.body] as [string, string]] } : {}),
      facts: fact?.v ? [fact] : [],
      action: { label: "Open the chat", url: o.url },
      why: "Chat flags messages with an obscenity or a link from a free account, takes reports from members, and mutes anyone who keeps being refused. Open the chat to mute or ban.",
    }),
    as: "reach" as const,
  };
}
