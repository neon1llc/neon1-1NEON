// apps/api/src/lib/hours-burn.ts - The warning the proposal promises: when logging or correcting hours first takes an hourly
// estimate near its high end, or to it, the project gets an activity line, neon1 gets its operator notice, and
// the client's decision maker is told once, at the near line. Each line is crossed once per estimate: a marker
// row keyed by the decision in force holds it, and a revised option, being a new decision, starts its own.
import { BURN_RANK, askedToDecide, burnLine, currentDecision, hoursBurn, isOwnOrg, phases, type Item, type Project, type Tenant, type PriceTerms } from "@1neon/domain";
import { testRun } from "../dev-guard.ts";
import type { Kit } from "./kit.ts";
import type { WriteOp } from "../store/types.ts";
import { alertNeon1, type Alert } from "./alert.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";

/**
 * Called after an hour entry is stored. `items` are the project's items with the entry in them as it is now, and
 * `before` is the entry as it was when this was an edit. Says nothing unless this save moved the estimate up a
 * state; a failure here never fails the save
 */
export async function noteHoursBurn(k: Pick<Kit, "repo" | "d" | "cfg">, t: Tenant, p: Project, entry: Item, items: Item[], by: { id: string; email?: string }, before?: Item) {
  try {
    if (entry.kind !== "time") return;
    // With more than one phase in force, only the phase these hours are for is near its own high end
    const phase = phases(items).find((ph) => ph.items.some((i) => i.id === entry.id));
    const decision = phase?.decision ?? currentDecision(items).decision;
    // The entry before this save, in whichever phase it was in then: hours moved here from another phase are new to this one
    const earlier = items.flatMap((i) => (i.id !== entry.id ? [i] : before ? [before] : []));
    const then = phases(earlier).find((ph) => ph.decision.id === decision?.id)?.items ?? earlier;
    items = phase?.items ?? items;
    const terms = (decision?.fields.terms ?? {}) as PriceTerms;
    const now = hoursBurn(terms, items);
    if (!decision || !now) return;
    const was = hoursBurn(terms, then)!;
    if (BURN_RANK[now.state] <= BURN_RANK[was.state]) return;
    const { repo, d, cfg } = k;
    const at = new Date().toISOString();
    const marker = (line: "near" | "at") => ({ PK: `T#${t.id}`, SK: `HOURS#${decision.id}#${line}` });
    const line = burnLine(now)!;
    const summary = `${p.key}: ${line}`;
    const home = `${cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}`;
    const clients = isOwnOrg(t.slug) ? [] : (await repo.listMembers(t.id)).filter((m) => !cfg.operatorEmails.includes((m.email ?? "").toLowerCase()));
    // The project's activity line, for everyone on it, and the decision maker's own notice, once, at the near line: by bell
    // and by email as they chose
    const notices = (near: boolean, reached: boolean): WriteOp[] => [
      repo.auditOp({ tenantId: t.id, actorId: by.id, action: reached ? "hours.at" : "hours.near", target: p.id, summary }),
      ...(near && clients.length ? askedToDecide(clients, p.people).ids : []).map((to) => repo.auditOp({ tenantId: t.id, actorId: by.id, action: "hours.warned", target: p.id, to, summary })),
    ];
    // Each line is said once: its marker is saved with the notices or not at all, so a save that fails or collides is tried again
    let reached = false;
    for (let tries = 0; ; tries++) {
      const said = async (x: "near" | "at") => Boolean(await repo.table.get(marker(x).PK, marker(x).SK));
      const near = !(await said("near"));
      reached = now.state === "at" && !(await said("at"));
      if (!near && !reached) return;
      try {
        await repo.table.write([...(near ? [marker("near")] : []), ...(reached ? [marker("at")] : [])].map((x): WriteOp => ({ put: { ...x, at }, guard: { create: true } })).concat(notices(near, reached)));
        break;
      } catch (e) {
        if (tries >= 2) throw e;
        await new Promise((r) => setTimeout(r, 50 * 2 ** tries));
      }
    }
    // neon1 hears once per line, as its operator notice; a test organization's is logged and goes nowhere
    const mail = factMail({
      kicker: "hours", title: reached ? "Hours have reached the high end" : "Hours are near the high end", sub: `${p.key} · ${t.name}`,
      preheader: line,
      figure: { kind: "amount", value: `${now.logged} of ${now.high} hours`, note: line.split(": ")[1]![0]!.toUpperCase() + line.split(": ")[1]!.slice(1), tone: "warn" },
      intro: ["Send a revised option before the next hours, and the client decides."],
      facts: [], action: { label: "Send a revised option", url: `${home}/needs#options` },
      why: "You run 1NEON.",
    });
    const alert: Alert = {
      testRun: testRun(cfg, t, by.email),
      severity: reached ? "important" : "info", title: `${reached ? "Hours at the high end" : "Hours near the high end"}: ${t.name}`, text: summary, source: "hours-burn",
      url: `${home}/execute`, to: cfg.operatorEmails, mail: { subject: subjectOf(reached ? "Hours at the high end" : "Hours near the high end", `${p.key} ${t.name}`), text: mail.text, html: mail.html, as: "alerts" },
    };
    await alertNeon1(d, alert).catch(() => alertNeon1(d, alert));
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "hours warning failed", tenant: t.id, project: p.id, error: String(e).slice(0, 200) }));
  }
}
