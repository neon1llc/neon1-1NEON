// apps/api/src/cases/render.ts - A case as something a person reads: summary, cast, sources, then the log
// by day in the client's time zone, with the replay's verdict on each event when there is a report.


import type { Report } from "./replay.ts";
import type { Case } from "./schema.ts";


// The suffix each verdict adds to an event line; native and offline events need none
const MARK: Record<string, string> = { native: "", workaround: " (workaround)", gap: " **(gap)**", offline: "" };

// The case as a readable Markdown log, with each event's verdict when a report is given
export function renderCase(c: Case, report?: Report) {
  const { header: h, events } = c;
  const verdicts = new Map(report?.events.map((r) => [r.seq, r]) ?? []);
  const nameOf = new Map(h.cast.map((p) => [p.key, p.name]));
  const day = new Intl.DateTimeFormat("en-US", { timeZone: h.org.zone, weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const time = new Intl.DateTimeFormat("en-US", { timeZone: h.org.zone, hour: "numeric", minute: "2-digit" });
  const lines = [
    `# ${h.case}: ${h.title}`, "",
    `${h.org.name} (${h.org.size}), ${h.lane.replaceAll("_", " ")}, ${h.tier}, ${h.workflow} workflow, ${h.span[0]} to ${h.span[1]}.`, "",
    h.summary, "",
  ];
  if (report) {
    const t = report.totals;
    const access = report.events.reduce((n, e) => n + (e.accessActual?.length ?? 0), 0);
    const misplaced = report.events.reduce((n, e) => n + (e.misplaced?.length ?? 0), 0);
    lines.push(`Replay: ${t.events} events, ${t.calls} calls. ${t.native} native, ${t.workaround} workaround, ${t.gap} gap, ${t.offline} outside 1NEON. ${t.accessMissing} access ${t.accessMissing === 1 ? "event" : "events"} missing.`, "");
    if (access || misplaced) lines.push(`Access records: ${access}. Rows in the wrong partition: ${misplaced}.`, "");
  }
  lines.push("## People", "", "| Name | Access | Roles | Limits |", "|---|---|---|---|");
  for (const p of h.cast) lines.push(`| ${p.name}${p.title ? `, ${p.title}` : ""} | ${p.super ? "super" : p.access ?? "outside 1NEON"} | ${p.roles.join(", ")} | ${p.limits ?? ""} |`);
  lines.push("", "## Sources", "");
  for (const s of h.sources) {
    lines.push(`- **${s.id}** [${s.firm}, ${s.kind}](${s.url}) (${s.firm_size})`);
    s.facts.forEach((f, i) => lines.push(`  ${i + 1}. "${f}"`));
  }
  lines.push("", "## Log", "");
  let current = "";
  for (const e of events) {
    const d = day.format(new Date(e.at));
    if (d !== current) { if (current) lines.push(""); current = d; lines.push(`### ${d}`, ""); }
    const r = verdicts.get(e.seq);
    const who = e.actor === "system" ? "1NEON" : e.actor === "stripe" ? "Stripe" : nameOf.get(e.actor) ?? e.actor;
    const what = [e.world, e.call ? `\`${e.call.method} ${e.call.path}\`` : undefined, said(e.call?.body)].filter(Boolean).join(" ");
    const why = r?.reason ? ` ${r.reason}.` : e.gap ? ` ${e.gap}` : "";
    lines.push(`- ${time.format(new Date(e.at))} ${who}: ${what}${MARK[r?.verdict ?? e.fit] ?? ""}${r?.verdict === "gap" || r?.verdict === "workaround" ? why : ""}${e.src !== "fill" ? ` [${e.src}]` : ""}`);
  }
  return `${lines.join("\n")}\n`;
}

/** The words in a call a person would read: a title, a comment, a message (shortened) */
function said(body: unknown) {
  if (!body || typeof body !== "object") return undefined;
  const b = body as Record<string, unknown>;
  const text = [b.title, b.body, b.text, b.name].find((x) => typeof x === "string" && x.trim()) as string | undefined;
  if (!text) return undefined;
  const one = text.replace(/\s+/g, " ").trim();
  return `"${one.length > 160 ? `${one.slice(0, 157)}..."` : `${one}"`}`;
}

/** Every case's gaps and workarounds in one list, grouped by the call that failed */
export function renderGaps(reports: Report[]) {
  const rows = reports.flatMap((r) => r.events.filter((e) => e.verdict === "gap" || e.verdict === "workaround").map((e) => ({ case: r.case, ...e })));
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.call ? `${row.call.replace(/\{[^}]+\}/g, ":id")} ${row.reason?.replace(/[0-9a-z]{20,}/g, "…").slice(0, 80) ?? ""}` : `no call: ${(row.want ?? row.reason ?? "").slice(0, 80)}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  const lines = ["# Case replay gaps", "", `${rows.length} non-native events across ${reports.length} cases, in ${groups.size} groups, most common first.`, ""];
  for (const [key, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
    lines.push(`## ${key} (${list.length})`, "");
    for (const r of list.slice(0, 12)) lines.push(`- ${r.case} #${r.seq} ${r.verdict}${r.want ? `: ${r.want}` : ""}`);
    if (list.length > 12) lines.push(`- and ${list.length - 12} more`);
    lines.push("");
  }
  return lines.join("\n");
}
