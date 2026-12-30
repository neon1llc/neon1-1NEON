// apps/api/src/lib/invalid.ts - Plain words for a request that failed validation.


import type { z } from "zod";


// What a field is called to the person who typed it, by the key it travels under
const NOUN: Record<string, string> = {
  name: "name", legalName: "legal name", email: "email address", title: "title", note: "note", notes: "notes", body: "message", summary: "summary",
  phone: "phone number", place: "place", link: "web address", slug: "address name", reason: "reason", outcome: "outcome", address: "address",
  startDate: "start date", endDate: "end date", dueDate: "due date", targetDate: "target date", date: "date", time: "time", until: "end date",
  access: "access level", status: "status", people: "list of people", lines: "lines", description: "description", ref: "reference",
};
// What one entry of a list is called, by the list's key
const ENTRY: Record<string, string> = { people: "person", lines: "line", labelIds: "label" };

const article = (noun: string) => (/^[aeiou]/.test(noun) ? "an" : "a");
const cap = (s: string) => `${s[0]!.toUpperCase()}${s.slice(1)}`;
const count = (n: number | bigint, unit: string) => `${n} ${unit}${Number(n) === 1 ? "" : "s"}`;


/** One sentence for one failed check: what is wrong, with the field's name when it is known and the entry number inside a list */
export function say(iss: z.core.$ZodRawIssue): string {
  const path = (iss.path ?? []).map(String);
  const key = [...path].reverse().find((k) => !/^\d+$/.test(k));
  const noun = key ? NOUN[key] : undefined;
  const at = path.findIndex((k) => /^\d+$/.test(k));
  const list = at > 0 ? path[at - 1]! : undefined;
  const where = at >= 0 ? ` (${ENTRY[list ?? ""] ?? "entry"} ${Number(path[at]) + 1})` : "";
  const field = noun ? cap(noun) : "That";
  // A size check on text, a number, or a list
  const sized = (small: boolean) => {
    const n = small ? iss.minimum : iss.maximum;
    // A limit that leaves its own number out ("more than 0") is said that way, not as "at least 0"
    const open = iss.inclusive === false;
    if (iss.origin === "number" || iss.origin === "int") return `${field} must be ${small ? (open ? "more than" : "at least") : open ? "less than" : "at most"} ${String(n)}${where}.`;
    const text = iss.origin === "string";
    if (small && Number(n) <= 1) return text && noun ? `Enter ${article(noun)} ${noun}${where}.` : `Add at least 1 ${ENTRY[list ?? key ?? ""] ?? "item"}${where}.`;
    const size = count(n as number, text ? "character" : "item");
    return small ? `${field} is too short: at least ${size}${where}.` : `${field} is too long: ${size} at most${where}.`;
  };
  switch (iss.code) {
    case "invalid_type": return iss.input === undefined ? (noun ? `Enter ${article(noun)} ${noun}${where}.` : `A required field is missing${where}.`) : `${field} isn't the right kind of value${where}.`;
    case "too_small": return sized(true);
    case "too_big": return sized(false);
    case "invalid_format": return iss.format === "email" ? `Enter a valid email address${where}.` : `${field} isn't in the right format${where}.`;
    case "invalid_value": return `${field} isn't one of the choices${where}.`;
    case "unrecognized_keys": return "The request includes something that isn't recognized.";
    default: return `${field} isn't valid${where}.`;
  }
}
