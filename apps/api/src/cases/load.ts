// apps/api/src/cases/load.ts - Find and parse case files under docs/cases/<lane>/<ID>.jsonl.


import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Event, Header, type Case } from "./schema.ts";


// Case files live in the repo's docs/cases, one folder per lane
export const CASES_DIR = resolve(import.meta.dirname, "../../../../docs/cases");

// The folder each case prefix lives in
export const LANES: Record<string, Header["lane"]> = {
  BLK: "blank", CSW: "custom_software", WFA: "workflow_automation", CDA: "cloud_devops_ai",
  MOD: "modernization", NET: "network_systems", SEC: "security_readiness", TSP: "tech_support",
};

// The case's JSONL path in its lane folder; an unknown prefix throws
export function caseFile(id: string) {
  const lane = LANES[id.slice(0, 3)];
  if (!lane) throw new Error(`Unknown case prefix in ${id}`);
  return join(CASES_DIR, lane, `${id}.jsonl`);
}

/** Every case ID on disk, in lane then number order */
export async function allCaseIds() {
  const ids: string[] = [];
  for (const lane of Object.values(LANES)) {
    const names = await readdir(join(CASES_DIR, lane)).catch(() => [] as string[]);
    ids.push(...names.filter((n) => /^[A-Z]{3}-E\d{2}\.jsonl$/.test(n)).map((n) => n.slice(0, -6)).sort());
  }
  return ids;
}

/** Parse one case; a bad line throws with its line number */
export async function loadCase(id: string): Promise<Case> {
  const file = caseFile(id);
  const lines = (await readFile(file, "utf8")).split(/\r?\n/).filter((l) => l.trim());
  const parse = <T>(schema: { parse: (x: unknown) => T }, line: string, n: number) => {
    try {
      return schema.parse(JSON.parse(line));
    } catch (e) {
      throw new Error(`${id} line ${n}: ${(e as Error).message.slice(0, 400)}`);
    }
  };
  const header = parse(Header, lines[0] ?? "{}", 1);
  const events = lines.slice(1).map((l, i) => parse(Event, l, i + 2));
  return { header, events, file };
}
