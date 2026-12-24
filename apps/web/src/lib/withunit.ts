// apps/web/src/lib/withunit.ts - A measure's number in its unit, kept apart from handover.ts so the first download needs no schema.


// Plurals that lose only the "s" though they look like "boxes" or "entries". These endings also cover compounds ("kilocalories").
const KEEPS_E_ENDING = /(brownie|calorie|cookie|hoodie|movie|rookie|selfie|smoothie|zombie)s$/i;
// These match the whole word only, because "coaches" and "branches" end like "aches" and "tranches"
const KEEPS_E_WORD =
  /^((back|belly|ear|head|heart|stomach|tooth)?ache|(geo)?cache|(pick)?axe|avalanche|birdie|brioche|creche|crevasse|foodie|freebie|genie|goalie|impasse|magpie|mousse|moustache|mustache|necktie|newbie|niche|prairie|psyche|quiche|tranche|veggie)s$/i;

// One of a plural word. Dropping the "s" is the rule; the lines above it are the words that would be misspelled.
function singular(word: string) {
  if (/^(series|species)$/i.test(word)) return word;
  if (KEEPS_E_ENDING.test(word) || KEEPS_E_WORD.test(word)) return word.slice(0, -1);
  if (/(x|ss|ch|sh|^bus|^status|^bonus)es$/i.test(word)) return word.slice(0, -2);
  if (/^[A-Za-z]{2,}ies$/.test(word)) return `${word.slice(0, -3)}y`;
  return word.replace(/^([A-Za-z]{2,}[^suis])s$/, "$1");
}

// A number in the measure's unit, as people write it ("$1,450", "45 min", "12%", "3")
export function withUnit(value: number | undefined, unit: string) {
  if (value === undefined) return undefined;
  const n = Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const sign = value < 0 ? "-" : "";
  // One of a unit reads in the singular: "1 day", not "1 days"
  const u = Math.abs(value) === 1 ? unit.trim().replace(/^[A-Za-z]+\b/, singular) : unit.trim();
  if (u === "$" || u.toUpperCase() === "USD") return `${sign}$${n}`;
  return u === "%" ? `${sign}${n}%` : u ? `${sign}${n} ${u}` : `${sign}${n}`;
}
