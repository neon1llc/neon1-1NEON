// apps/api/build.mjs - Bundles each Lambda handler into dist/<name>/index.mjs for Node 24 on arm64
// (the Lambda runtime in infra/modules/api).


import { build } from "esbuild";
import { handlerBuild } from "./bundle.ts";


// One bundle per Lambda function; names match dist/ folders the deploy workflow zips
const handlers = ["api", "auth-triggers", "after-report"];
// The commit being built, reported by /health so the live version is visible; "dev" locally
const version = (process.env.GITHUB_SHA ?? "dev").slice(0, 7);
// Dev automation's sign-in (src/machine.ts) is compiled in only when asked for (dev.yml); every other build drops it
const machine = process.env.MACHINE_SIGNIN === "1" ? "1" : "";


await Promise.all(handlers.map((name) => build(handlerBuild(name, { version, machine }))));
// One line for the CI log
console.log(`built ${handlers.join(", ")}${machine ? " (with dev machine sign-in)" : ""}`);
