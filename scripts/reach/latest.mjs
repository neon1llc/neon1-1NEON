// scripts/reach/latest.mjs - Fetches the newest reach map a full run on dev or main of this repository made, into reach-map.json.
// No map, or one older than a week, leaves no file, and scripts/affected.mjs then asks for the full run.
// Usage: GH_TOKEN=... node scripts/reach/latest.mjs


import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";


const WEEK = 7 * 24 * 3600 * 1000;

// Made by this repository's own dev or main, not by a fork's pull request, and not a week old; newest first
const ours = (artifacts, name, now) => artifacts
  .filter((a) => a.name === name && !a.expired && ["dev", "main"].includes(a.workflow_run?.head_branch) && a.workflow_run.head_repository_id === a.workflow_run.repository_id && now - Date.parse(a.created_at) < WEEK)
  .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

/** The newest map that may be trusted */
export const newest = (artifacts, now = Date.now()) => ours(artifacts, "reach-map", now)[0];
/** The newest commit every browser check passed on: ci.yml leaves a proof of the layout and of the walkthroughs only after all of each */
export const proven = (artifacts, now = Date.now()) => ours(artifacts, "layout-proof", now).find((a) => ours(artifacts, "walkthrough-proof", now).some((w) => w.workflow_run.id === a.workflow_run.id))?.workflow_run.head_sha;

if (import.meta.main) {
  const gh = (...a) => execFileSync("gh", a, { encoding: "utf8", maxBuffer: 1 << 26 }), list = (name) => JSON.parse(gh("api", `repos/{owner}/{repo}/actions/artifacts?name=${name}&per_page=50`)).artifacts;
  try {
    const found = newest(list("reach-map"));
    if (!found) console.log("no reach map from the last week");
    else {
      gh("run", "download", String(found.workflow_run.id), "--name", "reach-map", "--dir", ".");
      const map = JSON.parse(readFileSync("reach-map.json", "utf8")), passed = proven([...list("layout-proof"), ...list("walkthrough-proof")]);
      writeFileSync("reach-map.json", JSON.stringify({ ...map, proven: passed }));
      console.log(`reach map of ${found.workflow_run.head_sha.slice(0, 8)}, made ${found.created_at}; the last whole pass was on ${passed?.slice(0, 8) ?? "no commit this week"}`);
    }
  } catch (e) { rmSync("reach-map.json", { force: true }); console.log(`no reach map: ${e.message.split("\n")[0]}`); }
}
