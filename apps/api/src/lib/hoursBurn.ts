// apps/api/src/lib/hoursBurn.ts - The warning the proposal promises: when logging hours first takes an hourly
// estimate near its high end, or to it, the project gets an activity line, neon1 gets its operator notice, and
// the client's decision maker is told once, at the near line. Each line is crossed once per estimate: a marker
// row keyed by the decision in force holds it, and a revised option, being a new decision, starts its own.
import { BURN_RANK, askedToDecide, burnLine, currentDecision, hoursBurn, isOwnOrg, type Item, type Project, type Tenant, type PriceTerms } from "@1neon/domain";
import { testRun } from "../dev-guard.ts";
import type { Kit } from "./kit.ts";
import { alertNeon1 } from "./alert.ts";
import { factMail, subjectOf } from "./factmail.ts";

/**
 * Called after an hour entry is stored. `items` are the project's items with the new entry in them. Says
 * nothing unless this entry moved the estimate up a state; a failure here never fails the log
 */
export async function noteHoursBurn(k: Pick<Kit, "repo" | "d" | "cfg">, t: Tenant, p: Project, entry: Item, items: Item[], by: { id: string; email?: string }) {
  try {
    if (entry.kind !== "time") return;
    const decision = currentDecision(items).decision;
    const terms = (decision?.fields.terms ?? {}) as PriceTerms;
    const now = hoursBurn(terms, items);
    if (!decision || !now) return;
    const was = hoursBurn(terms, items.filter((i) => i.id !== entry.id))!;
    if (BURN_RANK[now.state] <= BURN_RANK[was.state]) return;
    const { repo, d, cfg } = k;
    const at = new Date().toISOString();
    // A line is claimed once; a repeat finds its marker and stays quiet
    const claim = async (line: "near" | "at") => {
      try {
        await repo.table.write([{ put: { PK: `T#${t.id}`, SK: `HOURS#${decision.id}#${line}`, at }, guard: { create: true } }]);
        return true;
      } catch {
        return false;
      }
    };
    const near = await claim("near");
    const reached = now.state === "at" ? await claim("at") : false;
    if (!near && !reached) return;
    const line = burnLine(now)!;
    const summary = `${p.key}: ${line}`;
    const home = `${cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}`;
    // The project's activity line, for everyone on it
    const ops = [repo.auditOp({ tenantId: t.id, actorId: by.id, action: reached ? "hours.at" : "hours.near", target: p.id, summary })];
    // The decision maker, once, at the near line: their own notice, by bell and by email as they chose
    if (near && !isOwnOrg(t.slug)) {
      const clients = (await repo.listMembers(t.id)).filter((m) => !cfg.operatorEmails.includes((m.email ?? "").toLowerCase()));
      for (const to of askedToDecide(clients, p.people).ids) ops.push(repo.auditOp({ tenantId: t.id, actorId: by.id, action: "hours.warned", target: p.id, to, summary }));
    }
    await repo.table.write(ops);
    // neon1 hears once per line, as its operator notice; a test organization's is logged and goes nowhere
    const mail = factMail({
      kicker: "hours", title: reached ? "Hours have reached the high end" : "Hours are near the high end", sub: `${p.key} · ${t.name}`,
      preheader: line,
      figure: { kind: "amount", value: `${now.logged} of ${now.high} hours`, note: line.split(": ")[1]![0]!.toUpperCase() + line.split(": ")[1]!.slice(1), tone: "warn" },
      intro: ["Send a revised option before the next hours, and the client decides."],
      facts: [], action: { label: "Send a revised option", url: `${home}/needs#options` },
      why: "You run 1NEON.",
    });
    await alertNeon1(d, {
      testRun: testRun(cfg, t, by.email),
      severity: reached ? "important" : "info", title: `${reached ? "Hours at the high end" : "Hours near the high end"}: ${t.name}`, text: summary, source: "hours-burn",
      url: `${home}/execute`, to: cfg.operatorEmails, mail: { subject: subjectOf(reached ? "Hours at the high end" : "Hours near the high end", `${p.key} ${t.name}`), text: mail.text, html: mail.html, as: "alerts" },
    });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "hours warning failed", tenant: t.id, project: p.id, error: String(e).slice(0, 200) }));
  }
}
