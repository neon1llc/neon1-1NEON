// layout/findings.mjs - What a run over many screens found: the same fault on many screens is one finding with a count.


import { writeFile } from "node:fs/promises";


export function findingList() {
  const found = new Map();
  return {
    /** Notes a fault ({ rule, at, detail }, and a label where it has one) and the screen it is on */
    add(fault, where) {
      const key = `${fault.rule} | ${fault.at} | ${fault.detail}`;
      if (!found.has(key)) found.set(key, { ...fault, where: new Set() });
      found.get(key).where.add(where);
    },
    /** Prints them, most seen first within a rule, saves them to `out` when given, and fails the run when there are any */
    async report(out, screens) {
      const list = [...found.values()].map((f) => ({ ...f, where: [...f.where] })).sort((a, b) => a.rule.localeCompare(b.rule) || b.where.length - a.where.length);
      if (out) await writeFile(out, JSON.stringify(list, null, 1));
      for (const f of list) console.log(`${f.rule}: ${f.at}${f.label ? ` "${f.label}"` : ""}: ${f.detail} (${f.where.length}x, ${f.where[0]})`);
      console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings on ${screens}`);
      process.exitCode = list.length ? 1 : 0;
    },
  };
}
