// apps/api/src/lib/bugmail.ts - The bug report email, laid out like a tracker's issue: what happened, then the screenshots, then a
// left-aligned table of facts (reporter, page, device, time). Plain text carries the same rows in aligned columns, so mail apps without HTML read it the same way.
// Screenshots show inline in the HTML (cid:) and also attach.
import { esc, sentAt } from "../mail.ts";
import { factMail, gist, replyTo, subjectOf } from "@neon1llc/tokens/email/fact-mail";

/** What the page sent and the route fixed: everything one report holds */
export interface BugReport {
  // Sent while neon1-verify could not be reached
  unchecked?: boolean;
  // The hidden field was filled, by a script or a browser's autofill
  spam?: boolean;
  ref: string;
  where: string; // the dropdown's words ("Neo chat")
  what: string;
  email: string;
  page: string;
  theme: string;
  browser: string; // the raw agent string
  viewport: string;
  at: string; // ISO time of the report
}

/** A screenshot as the email names it */
export interface Shot { name: string; type: string; size: number; cid: string }

/** "Safari 17 on iOS" from an agent string; the string itself if nothing is recognized */
export function browserName(ua: string): string {
  if (!ua) return "";
  const os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "";
  // Edge and Opera also say "Chrome", and Chrome also says "Safari", so the more specific name is tried first
  let name = "";
  for (const [re, label] of [[/Edg\/(\d+)/, "Edge"], [/OPR\/(\d+)/, "Opera"], [/(?:FxiOS|Firefox)\/(\d+)/, "Firefox"], [/(?:CriOS|Chrome)\/(\d+)/, "Chrome"], [/Version\/(\d+)[^]*Safari/, "Safari"]] as [RegExp, string][]) {
    const m = re.exec(ua);
    if (m) { name = `${label} ${m[1]}`; break; }
  }
  return name ? `${name}${os ? ` on ${os}` : ""}` : ua.slice(0, 80);
}

// A file size in KB or MB, and a sent time without its Sent prefix
const size = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const when = (iso: string) => sentAt(new Date(iso)).replace(/^Sent /, "");

/** The subject: what it is and where ("Bug report BUG-2KNJ49: Neo chat"); the preview line has the start of the report */
export function bugSubject(r: BugReport) {
  return subjectOf(`Bug report ${r.ref}`, r.where);
}

// The report mail: the report, device facts, any notes and the screenshots inline
export function bugMail(r: BugReport, shots: Shot[], notes: string[]) {
  const browser = browserName(r.browser);
  const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace", SANS = "Figtree,-apple-system,'Segoe UI',Roboto,sans-serif", LINE = "rgba(18,36,26,.14)", MUTED = "#56665c", INK = "#12241A";
  const images = shots.map((s) => `<p class="muted" style="margin:0 0 6px;font:12px ${MONO};color:${MUTED}">${esc(s.name)} · ${size(s.size)}</p><p style="margin:0 0 16px"><img src="cid:${s.cid}" alt="${esc(s.name)}" style="display:block;max-width:100%;height:auto;border:1px solid ${LINE};border-radius:6px"></p>`).join("");
  const noteHtml = notes.length ? `<p class="warn" style="margin:0 0 6px;font:600 12px ${SANS};letter-spacing:.04em;text-transform:uppercase;color:#92400E">Notes</p>${notes.map((n) => `<p class="ink" style="margin:0 0 6px;font:14px ${SANS};color:${INK}">${esc(n)}</p>`).join("")}` : "";
  const rule = "-".repeat(60);
  const device = [browser, r.viewport, r.theme].filter(Boolean).join(" · ");
  return factMail({
    kicker: "bug report",
    title: r.ref,
    sub: r.where,
    preheader: `${r.where}: ${gist(r.what, 90)}`,
    blocks: [["What happened", r.what]],
    extraHtml: `${shots.length ? `<p class="muted" style="margin:0 0 8px;${"font:600 12px " + SANS};letter-spacing:.04em;text-transform:uppercase;color:${MUTED}">Screenshots</p>${images}` : ""}${noteHtml}`,
    extraText: [
      ...(shots.length ? ["SCREENSHOTS", ...shots.map((s) => `${s.name} (${size(s.size)})`), ""] : []),
      ...(notes.length ? ["NOTES", ...notes, ""] : []),
    ],
    facts: [
      { k: "From", v: r.email || "No email left" },
      ...(r.page ? [{ k: "Page", v: r.page, mono: true }] : []),
      ...(device ? [{ k: "Device", v: device }] : []),
      { k: "Sent", v: when(r.at) },
      ...(r.browser && browser !== r.browser ? [{ k: "Agent", v: r.browser, small: true }] : []),
    ],
    action: r.email ? { label: "Reply to the reporter", url: replyTo(r.email, bugSubject(r)) } : undefined,
    why: "Someone sent this with Report a bug on neon1.tech or in 1NEON.",
    ...(r.email ? {} : { more: ["The reporter left no email."] }),
    // With a screenshot inline, Gmail previews the plain text, not the HTML preview line, so the text opens with the gist
    textHead: `${r.ref}: ${gist(r.what, 90)}`,
  });
}
