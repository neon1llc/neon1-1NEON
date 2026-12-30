// scripts/api-doc.mjs - Write docs/api.md from the API's route files, or check that it is current.
// Usage: node scripts/api-doc.mjs [--check]


import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ROUTES, allowedOn } from '../apps/api/src/lib/allowed.ts';
// How each line of lib/allowed.ts reads here
const WHO={anyone:'Anyone',self:'Anyone signed in, for their own account',admin:"The organization's admins and neon1",client_admin:"The organization's own admins",neon1:'neon1',neon1_page:'neon1',read:'Members',comment:'Members (their own, where it changes something)',write:'Editors and admins',approve:'Members named to approve',delete:'Admins, confirmed',manage_people:'Admins, confirmed',manage_settings:'Admins, confirmed',manage_orgs:'neon1, confirmed'};
// A route as app.get("/path", or once for each path a list gives: for (const path of at("/:pgid")) app.get(path,
const ROUTE=/(?:for \(const path of at\((?:"([^"]*)")?\)\) )?app\.(get|post|put|patch|delete)\((?:(['"`])([^'"`]+)\3|path\b)/g;
const dir=resolve('apps/api/src/routes'); const out=resolve('docs/api.md'); const files=[...(await readdir(dir)).filter(x=>x.endsWith('.ts')),'../app.ts','../lib/formgate.ts']; const routes=[];
for(const file of files){const src=await readFile(resolve(dir,file),'utf8'); const re=ROUTE; let m; re.lastIndex=0; const at=src.match(/const at = \(rest = ""\) => \[([^\]]+)\]/)?.[1].split(',').map(x=>x.trim().slice(1,-1)); while((m=re.exec(src))){const method=m[2].toUpperCase(); const paths=m[4]?[m[4]]:(at??[]).map(x=>x.replace('${rest}',m[1]??'')); // A route's text ends where the next route starts, so it never borrows another's fields or actions
  const start=m.index+m[0].length, next=src.slice(start).search(/app\.(get|post|put|patch|delete)\(/); const tail=src.slice(start,next<0?src.length:start+next); const body=method==='GET'?'-':(tail.match(/z\.object\(\{([^}]+)\}\)/)?.[1]??'').split(',').map(x=>x.trim().split(/[?:]/)[0]).filter(Boolean).join(', ')||'none detected'; const actions=[...tail.matchAll(/action:\s*["'`]([^"'`$]+)["'`]/g)].map(x=>x[1]); for(const path of paths){const who=WHO[allowedOn(`${method} ${path}`)]; if(!who){console.error(`${method} ${path} has no line in lib/allowed.ts.`);process.exit(1)}; routes.push({method,path,who,body,actions:[...new Set(actions)].join(', ')||'none detected'});}}}
// The table in lib/allowed.ts holds every route the API answers (declared.test.ts compares the two), so a route the pattern
// above can't read stops this script instead of being left out
const read=new Set(routes.map(r=>`${r.method} ${r.path}`)); const missed=Object.keys(ROUTES).filter(r=>!read.has(r)&&!r.endsWith('*'));
if(missed.length){console.error(`Not read from the route files: ${missed.join(', ')}. Teach scripts/api-doc.mjs how they are written.`);process.exit(1)}
routes.sort((a,b)=>a.path.localeCompare(b.path)||a.method.localeCompare(b.method)); const md=['# API routes','','Generated from `apps/api/src/routes` by `npm run api:doc`.','', '| Method | Path | Who may call it | Body fields | Audit action(s) written |','|---|---|---|---|---|',...routes.map(r=>`| ${r.method} | \`${r.path}\` | ${r.who} | ${r.body||'none'} | ${r.actions} |`),''].join('\n'); if(process.argv.includes('--check')){const old=await readFile(out,'utf8').catch(()=> ''); if(old!==md){console.error('docs/api.md is stale. Run npm run api:doc.');process.exit(1)}} else await writeFile(out,md); console.log(`${routes.length} routes ${process.argv.includes('--check')?'current':'written'}`);
