// apps/api/src/old-records/expected.ts - Answers a later release changed on purpose, each with why. Anything else that
// differs from what an old version answered is a fault. `since` is the last version that still answered the old way.

export interface Expected { since: string; where: RegExp; why: string }

// Where the disputed amounts of a journey show: the days and sums of these five invoices, and lists in order of their days
const DAYS = /\/(calendar\S*\.(entries|overdue)|docs\.invoices|workspace\.waiting|upcoming\.events|contract\.(overdue|next))\S*/;
const days = (rest: RegExp) => new RegExp(`${DAYS.source}${rest.source}`);

export const EXPECTED: Expected[] = [
  { since: "v0.34.1", where: /^\S+ \/me\/export\.aiCredit: \[\] became nothing$/, why: "AI credit, which nobody could buy, is gone" },
  { since: "v0.34.1", where: days(/\.(title|itemId|dueDate|date|state|overdue|projectKey)?(\[\d+\])?: .* became /), why: "A disputed amount isn't due until it is answered, and then has 15 days" },
  { since: "v0.34.1", where: /\/contract\.overdue\[\d+\]: "\w+" (became "\w+"|is gone)$/, why: "The same: an answered amount isn't overdue yet" },
  { since: "v0.35.2", where: /\/agreement\.(edition|hash): "\S+" became "\S+"$/, why: "The edition offered to sign is 2.9. What was signed stays as it was" },
];

const number = (v: string) => v.replace(/^v/, "").split(".").map(Number).reduce((n, part) => n * 1000 + part, 0);
export const expected = (version: string) => {
  const mine = EXPECTED.filter((e) => number(e.since) >= number(version));
  return (difference: string) => mine.some((e) => e.where.test(difference));
};

/** The other way round: what an older version says of a newer one's records (`npm run old-records -- back`) */
export const BACK = [
  // v0.34.0 reads an answered dispute's amount as due on the invoice's first day
  days(/(\.(title|itemId|dueDate|date|state|overdue|projectKey|later))?: .* (became |is gone)/), /\/contract\.overdue\[\d+\]: "\w+" (became "\w+"|is gone)$/,
  // v0.35.2 doesn't count the people on an organization's team for Home's first steps
  /\/workspace\.counts\.team: \d+ became nothing$/,
  // v0.35.2 offers edition 2.8 and doesn't know a 2.9 signature, so who signed 2.9 is asked to sign again. The signature stays on record
  /\/agreement\.(edition|hash): "\S+" became "\S+"$/, /\/agreement\.signed: \{"doc":"agreement","ref":"2\.9".* became /,
];
