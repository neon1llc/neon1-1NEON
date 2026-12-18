import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { AuditAction } from "@1neon/domain";
const dir=resolve(import.meta.dirname,"routes");
function routes(){const found:{file:string;method:string;path:string;writes:boolean}[]=[];for(const file of readdirSync(dir).filter(x=>x.endsWith(".ts"))){const src=readFileSync(resolve(dir,file),"utf8"),re=/app\.(get|post|put|patch|delete)\((['"`])([^'"`]+)\2/g;let m;while((m=re.exec(src))){const end=src.indexOf("\n  app.",m.index);const body=src.slice(m.index,end<0?m.index+6000:end);found.push({file,method:m[1]!.toUpperCase(),path:m[3]!,writes:/auditOp\(|\baudit\(/.test(body)})}}return found}
describe("audit coverage inventory",()=>{it("keeps the uncovered non-GET route list current",()=>{const all=routes();const gaps=all.filter(r=>r.method!=="GET"&&!r.writes);const text=readFileSync(resolve(import.meta.dirname,"../../../docs/cases/audit-gaps.md"),"utf8");for(const g of gaps)expect(text).toContain(`| ${g.method} | \`${g.path}\` |`);expect(AuditAction.options.length).toBeGreaterThan(0);expect(gaps.length).toBeGreaterThan(0)})});
