// apps/api/src/release-pipeline.test.ts - What the release workflows must keep true: only a job that runs no project code can sign, and a rollback keeps the files its checks read.


import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";


const at = (path: string) => new URL(`../../../${path}`, import.meta.url);
const read = (path: string) => readFileSync(at(path), "utf8");


describe("the release workflows", () => {
  it("sign the build record in a job that runs none of the project's code, which nothing waits for", () => {
    const jobs = read(".github/workflows/deploy.yml").split(/^ {2}(?=[a-z-]+:\n)/m);
    const signs = jobs.filter((j) => j.includes("attestations: write"));
    expect(signs).toHaveLength(1);
    expect(signs[0]).toMatch(/^sign:/);
    expect(signs[0]).not.toMatch(/actions\/checkout|npm |node /);
    expect(jobs.filter((j) => /needs:.*\bsign\b/.test(j))).toEqual([]);
  });

  it("ship dev in a job that runs no package code, since that job holds the AWS sign-in", () => {
    const jobs = read(".github/workflows/dev.yml").split("\njobs:\n")[1]!.split(/^ {2}(?=[a-z-]+:\n)/m).slice(1);
    const ships = jobs.filter((j) => j.includes("id-token: write"));
    expect(ships).toHaveLength(1);
    expect(ships[0]).not.toMatch(/run: npm|npm ci|npm run/);
  });

  it("change production only with an approval, and never on a push", () => {
    const deploy = read(".github/workflows/deploy.yml");
    expect(deploy.split(/^jobs:$/m)[0]).not.toMatch(/^ {2}(push|schedule|pull_request)/m);
    const ship = deploy.split(/^ {2}(?=[a-z-]+:\n)/m).find((j) => j.startsWith("ship:"))!;
    // Every step after the approval is offered writes to AWS, so each one needs it
    const after = ship.split("# ---- Then the app")[1]!.split(/^ {6}- /m).slice(1);
    expect(after.length).toBeGreaterThan(4);
    for (const step of after) expect(step).toContain("inputs.approve != ''");
  });

  it("keep what today's checks read when an earlier release's files come back", () => {
    const kept = /KEEP_PATHS: "(.+)"/.exec(read(".github/workflows/release-control.yml"))![1]!.split(" ");
    for (const f of ["infra", ".trivyignore", "scripts/apply-stack.mjs", "scripts/ship-lambdas.sh"]) { expect(kept).toContain(f); expect(existsSync(at(f))).toBe(true); }
  });
});
