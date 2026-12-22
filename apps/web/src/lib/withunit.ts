// apps/web/src/lib/withunit.ts - A measure's number in its unit, kept apart from handover.ts so the first download needs no schema.


// A number in the measure's unit, as people write it ("$1,450", "45 min", "12%", "3")
export function withUnit(value: number | undefined, unit: string) {
  if (value === undefined) return undefined;
  const n = Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const sign = value < 0 ? "-" : "";
  // One of a unit reads in the singular: "1 day", not "1 days"
  const u = Math.abs(value) === 1 ? unit.trim().replace(/^([A-Za-z]{2,}[^suis\s])s\b/, "$1") : unit.trim();
  if (u === "$" || u.toUpperCase() === "USD") return `${sign}$${n}`;
  return u === "%" ? `${sign}${n}%` : u ? `${sign}${n} ${u}` : `${sign}${n}`;
}
