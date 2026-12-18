import { readFile, writeFile } from "node:fs/promises";
import { Header, Event } from "./schema.ts";
const root = new URL("../../../../docs/cases/", import.meta.url);
const files: string[] = process.argv.includes("--case") ? [process.argv[process.argv.indexOf("--case") + 1] ?? ""] : [];
for (const id of files) {
 const raw = (await readFile(new URL(`${id.startsWith("CSW-")?"custom_software":id.slice(0,3)}/${id}.jsonl`, root), "utf8")).trim().split(/\r?\n/);
 const h = Header.parse(JSON.parse(raw[0]!)); const events = raw.slice(1).map(x=>Event.parse(JSON.parse(x)));
 const lines = [`# ${h.title}`, "", h.summary, "", "## Cast", "", "| Person | Access | Roles |", "|---|---|---|", ...h.cast.map(p=>`| ${p.name} | ${p.access ?? "outside"} | ${p.roles.join(", ")} |`), "", "## Sources", "", ...h.sources.map(s=>`- ${s.id} ${s.url} (${s.firm})`), "", "## Activity log", ""];
 let day=""; for(const e of events){const d=e.at.slice(0,10); if(d!==day){day=d;lines.push(`### ${day}`,"")} lines.push(`- ${e.at.slice(11,16)} ${e.actor}: ${e.world ?? (e.call ? `${e.call.method} ${e.call.path}` : "No 1NEON activity")}${e.fit!=="native"?` (${e.fit})`:""}`)}
 await writeFile(new URL(`${id.startsWith("CSW-")?"custom_software":id.slice(0,3)}/${id}.md`,root), lines.join("\n")+"\n");
}
