// apps/web/src/components/first-read.test.ts - The first read request's buttons and the links that lead to it

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("the first read request", () => {
  const prospect = source("./prospect.tsx");
  // Without a key of its own, React turns the pressed Edit button into the submit button, and the same press submits
  it("keeps Edit and the submit button apart", () => {
    expect(prospect).toMatch(/<button key="edit" type="button"/);
    expect(prospect).toMatch(/<button key="send" type="submit"/);
  });
  it("is where a project's link lands, under an id of its own", () => {
    expect(prospect).toContain('id={prospect ? "first-read" : "next-step"}');
    for (const path of ["./readiness.tsx", "../pages/projects.tsx", "../pages/project.tsx"]) expect(source(path)).not.toMatch(/\?ask=\$\{[^}]+\}#next-step/);
  });
});
