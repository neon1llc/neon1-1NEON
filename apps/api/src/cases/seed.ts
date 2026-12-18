import { spawnSync } from "node:child_process";
if(!process.argv.includes("--target")||process.argv[process.argv.indexOf("--target")+1]!=="memory") throw new Error("Only --target memory is supported by this lane dry-run");
const i=process.argv.indexOf("--case"); if(i<0||!process.argv[i+1]) throw new Error("Use --case <ID> --target memory");
const result=spawnSync(process.execPath,["--import","tsx","apps/api/src/cases/replay.ts","--case",process.argv[i+1]!],{stdio:"inherit"});if(result.status!==0)process.exit(result.status??1);
console.log("Memory seed dry-run completed. No external services contacted.");
