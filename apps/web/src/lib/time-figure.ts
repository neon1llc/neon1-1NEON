// apps/web/src/lib/time-figure.ts - The proposal's headline time to finish, read from each option's written timeline.


import type { ProposalSnapshot } from "@1neon/domain";


// "2 weeks", "3 to 4 weeks", "a month": a timeline's size in days, when it is written as a number of days, weeks, or months
const UNIT: Record<string, number> = { day: 1, week: 7, month: 30 };
function span(text: string) {
  const m = /(\d+(?:\.\d+)?)(?:\s*(?:to|-|–)\s*(\d+(?:\.\d+)?))?\s*(day|week|month)s?/i.exec(text);
  if (!m) return undefined;
  const unit = m[3]!.toLowerCase();
  return { lo: Number(m[1]) * UNIT[unit]!, hi: Number(m[2] ?? m[1]) * UNIT[unit]!, n: [Number(m[1]), Number(m[2] ?? m[1])], unit, text };
}

/** The time to finish across the options, the shortest to the longest, or the one timeline; undefined unless each has one */
export function timeFigure(options: ProposalSnapshot["options"]) {
  if (options.some((o) => !o.fields.timeline)) return undefined;
  const lines = [...new Set(options.map((o) => o.fields.timeline))];
  if (lines.length <= 1) return lines[0];
  const spans = lines.map((l) => span(l));
  if (!spans.every(Boolean)) return undefined;
  const short = spans.reduce((a, b) => (b!.lo < a!.lo ? b : a))!, long = spans.reduce((a, b) => (b!.hi > a!.hi ? b : a))!;
  if (short === long) return short.text;
  return short.unit === long.unit ? `${short.n[0]} to ${long.n[1]} ${long.unit}s` : `${short.text} to ${long.text}`;
}
