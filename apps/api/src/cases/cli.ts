// apps/api/src/cases/cli.ts - npm run cases -- <command> [--case ID | --all]
//   replay  run cases on the memory table; write docs/cases/reports/<ID>.json and <ID>.md, and GAPS.md with --all
//   check   the quality gate; exits 1 on any error
//   render  write <ID>.md from the case (and its last report, if any)


import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { checkCase, checkLane, checkPrimarySources, type Finding } from "./check.ts";
import { CASES_DIR, allCaseIds, loadCase } from "./load.ts";
import { renderCase, renderGaps } from "./render.ts";
import { replayCase, type Report } from "./replay.ts";


// Command line: a command (replay by default) and an optional --case ID; otherwise every case
const args = process.argv.slice(2);
const command = args[0] ?? "replay";
const one = args.includes("--case") ? args[args.indexOf("--case") + 1] : undefined;
const ids = one ? [one] : await allCaseIds();
const REPORTS = join(CASES_DIR, "reports");

// The saved replay report for a case, if one has been written
async function lastReport(id: string): Promise<Report | undefined> {
  try { return JSON.parse(await readFile(join(REPORTS, `${id}.json`), "utf8")) as Report; } catch { return undefined; }
}

if (command === "check") {
  const findings: Finding[] = [];
  const loaded = [];
  for (const id of ids) {
    try {
      const c = await loadCase(id);
      loaded.push(c);
      findings.push(...checkCase(c));
    } catch (e) {
      findings.push({ case: id, level: "error", message: (e as Error).message });
    }
  }
  findings.push(...checkPrimarySources(loaded));
  const byLane = new Map<string, typeof loaded>();
  for (const c of loaded) byLane.set(c.header.lane, [...(byLane.get(c.header.lane) ?? []), c]);
  for (const list of byLane.values()) findings.push(...checkLane(list));
  for (const f of findings) console.log(`${f.level === "error" ? "ERROR" : "warn "} ${f.case}${f.seq ? ` #${f.seq}` : ""}: ${f.message}`);
  const errors = findings.filter((f) => f.level === "error").length;
  console.log(`${ids.length} cases: ${errors} errors, ${findings.length - errors} warnings`);
  process.exitCode = errors ? 1 : 0;
} else if (command === "render") {
  for (const id of ids) {
    const c = await loadCase(id);
    await writeFile(c.file.replace(/\.jsonl$/, ".md"), renderCase(c, await lastReport(id)));
  }
} else if (command === "replay") {
  await mkdir(REPORTS, { recursive: true });
  const reports: Report[] = [];
  for (const id of ids) {
    const c = await loadCase(id);
    const report = await replayCase(c, { repo: new Repo(new MemoryTable()) });
    reports.push(report);
    await writeFile(join(REPORTS, `${id}.json`), `${JSON.stringify(report, null, 1)}\n`);
    await writeFile(c.file.replace(/\.jsonl$/, ".md"), renderCase(c, report));
    const t = report.totals;
    console.log(`${id}: ${t.events} events, ${t.native} native, ${t.workaround} workaround, ${t.gap} gap, ${t.offline} offline, ${t.accessMissing} access not recorded`);
  }
  if (!one) await writeFile(join(CASES_DIR, "GAPS.md"), renderGaps(reports));
} else {
  console.error(`Unknown command ${command}. Use replay, check, or render.`);
  process.exitCode = 2;
}
