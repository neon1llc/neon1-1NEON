// apps/web/src/live/trin.ts - Trin for the walkthrough, the demo, and a branch preview: the real route and search (routes/trin.ts) over the
// made-up work, with a scripted stand-in for the model. It answers from the pieces the search found and
// cites them as the real model is told to, so the sources under each answer are the real links.


import { IS_CLOSED, type TrinModel } from "../../../api/src/trin/trin.ts";


// A piece the search found, as the prompt lists it
interface Piece { n: number; title: string; text: string }

// Read the pieces and today's date back out of the prompt
const pieces = (m: string): Piece[] => [...m.matchAll(/<piece n="(\d+)" title="([^"]*)"[^>]*>\n([\s\S]*?)\n<\/piece>/g)].map(([, n, title, text]) => ({ n: Number(n), title: title!, text: text! }));
const today = (m: string) => /^Today: (\S+)/m.exec(m)?.[1] ?? new Date().toISOString().slice(0, 10);
// An item's first line, as gather() writes it: "task in KEY (status, due DATE, no owner)"
const head = (p: Piece) => p.text.split("\n")[0] ?? "";
const name = (p: Piece) => `**${p.title.replace(/^[A-Z0-9]+-\d+: /, "")}**`;
const short = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Overdue, blocked, and unowned items among the pieces, most pressing first */
function stuck(ps: Piece[], on: string) {
  const out: { p: Piece; why: string }[] = [];
  for (const p of ps) {
    const h = head(p);
    if (!/^\w+ in /.test(h) || /\(done/.test(h) || p.text.includes(IS_CLOSED)) continue;
    const due = /due (\d{4}-\d{2}-\d{2})/.exec(h)?.[1];
    if (due && due < on) out.push({ p, why: `was due ${short(due)}` });
    else if (/\(blocked/.test(h)) out.push({ p, why: "is blocked" });
    else if (/no owner/.test(h)) out.push({ p, why: "has no owner yet" });
  }
  return out;
}


// The scripted model: answers from the found pieces, no network
export const scriptedTrin: TrinModel = {
  async embed(texts) {
    return texts.map(() => [1, 0, 0, 0]);
  },
  async answer(_system, messages) {
    const m = messages.at(-1)?.text ?? "";
    const q = (/Question: ([\s\S]*)$/.exec(m)?.[1] ?? "").toLowerCase();
    const ps = pieces(m);
    const late = stuck(ps, today(m));
    const project = ps.find((p) => p.text.startsWith("Project "));
    let text: string;
    if (/next|do now|should we/.test(q) && late.length) {
      const [a, b] = late;
      text = `Start with ${name(a!.p)} [${a!.p.n}]: it ${a!.why}, and other work waits on it.${b ? ` Then ${name(b.p)} [${b.p.n}], which ${b.why}.` : ""}`;
    } else if (/stuck|late|blocked|behind/.test(q) && late.length) {
      text = `${late.length === 1 ? "One thing stands out" : `${late.length} things stand out`}:\n\n${late.map(({ p, why }) => `- ${name(p)} ${why} [${p.n}]`).join("\n")}`;
    } else if (project) {
      const lines = project.text.split("\n");
      const done = lines.find((l) => l.startsWith("Done when: "))?.slice(11);
      text = `${lines[0]?.replace(/^Project /, "")} is ${lines.find((l) => l.startsWith("Health: "))?.slice(8) ?? "under way"} [${project.n}].${done ? ` It's done when ${done.charAt(0).toLowerCase()}${done.slice(1)}` : ""}${late.length ? ` ${late.length} item${late.length > 1 ? "s need" : " needs"} attention.` : ""}`;
    } else {
      text = "I couldn't find that in this organization's work yet. A task or the project's page is a good place to write it down.";
    }
    return { text, inputTokens: Math.ceil(m.length / 4), outputTokens: Math.ceil(text.length / 4) };
  },
};
