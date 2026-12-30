// apps/api/src/lib/optionsmail.ts - The email that asks for a decision on a proposal's options.


import { priceLine, priceOf, type ProposalFields } from "@1neon/domain";
import { factMail, subjectOf, type Figure, type ListRow } from "@neon1llc/tokens/email/fact-mail";
import type { SenderKind } from "../mail.ts";


/** Asked of the first admin while a project has no decision maker */
export const NAME_ONE = "No decision maker is named yet. Name one on the project, or decide yourself.";

// An option as an issued revision froze it
type Option = ProposalFields["snapshot"]["options"][number];

/** What an issued revision changed in the options, against the one before it */
export function optionChanges(before: Option[] | undefined, after: Option[]) {
  const was = new Map((before ?? []).map((o) => [o.id, o.version]));
  return {
    added: after.filter((o) => !was.has(o.id)),
    edited: after.filter((o) => was.has(o.id) && was.get(o.id) !== o.version),
    removed: (before ?? []).filter((o) => !after.some((x) => x.id === o.id)),
  };
}

/** The email to whoever decides when a proposal is issued: what changed, and what to do */
export function optionsEmail(o: { org: string; projectKey: string; proposal: string; before?: Option[]; after: Option[]; named: boolean; quick: boolean; url: string; settingsUrl: string }) {
  const { added, edited, removed } = optionChanges(o.before, o.after);
  const count = (n: number, what: string) => `${n} ${n === 1 ? "option" : "options"} ${what}`;
  const changed = [added.length ? count(added.length, "added") : "", edited.length ? count(edited.length, "edited") : "", removed.length ? count(removed.length, "removed") : ""].filter(Boolean).join(", ");
  const summary = o.quick ? "A quote is ready" : changed || "The proposal was issued again with the same options";
  // The subject keeps the kind of mail it always had; the headline says it the way the person reads it
  const kind = o.quick ? "Quote to review" : "Options to review";
  const rows: ListRow[] = o.quick
    ? o.after.map((x) => ({ v: x.title }))
    : [...added.map((x) => ({ tag: "Added", v: x.title })), ...edited.map((x) => ({ tag: "Edited", v: x.title })), ...removed.map((x) => ({ tag: "Removed", v: x.title, struck: true }))];
  // A quote lists each option with its price on its row, one option or several, worded as the portal words it; an
  // option without numbers has none to show
  const priced = o.quick ? o.after.map((x) => ({ x, price: x.fields ? priceOf(x.fields) : undefined })) : [];
  const figure: Figure | undefined = rows.length
    ? { kind: "list", rows: o.quick ? priced.map(({ x, price }) => ({ v: x.title, ...(price ? { note: priceLine(price) } : {}) })) : rows }
    : undefined;
  const intro = [...(rows.length ? [] : [`${summary}.`]), ...(o.named ? [] : [NAME_ONE])];
  const mail = factMail({
    kicker: "decision",
    title: o.quick ? "Your quote is ready" : "Options to review",
    sub: `${o.projectKey} · ${o.org}`,
    preheader: `${o.projectKey}: ${summary}.`,
    intro,
    figure,
    facts: [{ k: o.quick ? "Quote" : "Proposal", v: o.proposal.replace(/^(Proposal|Quote) /, "") }],
    action: { label: o.quick ? "Review the quote" : "Review the options", url: o.url },
    why: o.named ? `You're a decision maker for ${o.projectKey} on 1NEON.` : `You're an admin of ${o.org} on 1NEON.`,
    settingsUrl: o.settingsUrl,
    more: ["Reply to this email to reach neon1."],
  });
  return { subject: subjectOf(kind, o.quick ? o.projectKey : `${o.projectKey}, ${summary[0]!.toLowerCase()}${summary.slice(1)}`, 90), ...mail, as: "portal" as SenderKind, replyTo: "hello@neon1.tech" };
}
