// apps/web/src/components/neon-path.test.tsx - Stages map to NEON phases, and the path marks and links each phase.


import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import type { Layer } from "@1neon/domain";
import { LAYERS } from "./ui.tsx";
import { NeonPath, phaseAt, type PathStage } from "./neon-path.tsx";

const stages: PathStage[] = [
  { id: "discover", name: "Listen", layer: "needs" },
  { id: "build", name: "Build", layer: "execution" },
  { id: "verify", name: "Verify", layer: "observation" },
  { id: "handover", name: "Care", layer: "next" },
];
const progress: Record<Layer, [number, number]> = {
  needs: [1, 2], execution: [2, 3], observation: [0, 1], next: [0, 0],
};

function markup(options: Partial<Parameters<typeof NeonPath>[0]> = {}) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={["/other"]}>
      <NeonPath base="/project" stages={stages} stageId="build" since="3 days" closed={false} progress={progress} {...options} />
    </MemoryRouter>,
  );
}

describe("phaseAt", () => {
  it("maps each configured stage to its NEON phase", () => {
    expect(stages.map(({ id }) => phaseAt(stages, id, false))).toEqual([0, 1, 2, 3]);
  });

  it("treats an unknown stage as Needs and a closed project as past Normalize", () => {
    expect(phaseAt(stages, "missing", false)).toBe(0);
    expect(phaseAt(stages, "build", true)).toBe(LAYERS.length);
  });
});

describe("NeonPath states", () => {
  it("marks earlier, current, and future phases and links each phase to its work", () => {
    const html = markup();
    expect(html).toContain('class="np-done"');
    expect(html).toContain('class="np-now"');
    expect(html).toContain('class="np-ahead"');
    expect(html).toContain('href="/project/needs"');
    expect(html).toContain('href="/project/execute"');
    expect(html).toContain('href="/project/observe"');
    expect(html).toContain('href="/project/normalize"');
  });

  it("marks the selected phase as the current page and includes progress", () => {
    const html = markup({ open: "execution" });
    expect(html).toContain('class="np-open"');
    expect(html).toContain("2 of 3 done");
  });

  it("says what each phase means on the slim line, the current one with its stage", () => {
    const html = markup({ slim: true });
    expect(html).toContain("Results");
    expect(html).toContain("The normal way you work");
    expect(html).not.toContain(">Done<");
  });

  it("keeps renamed and filtered Workbench phases usable", () => {
    const html = markup({ phases: ["execution", "next"], open: "execution", names: { execution: "Workbench" } });
    expect(html).toContain("Workbench");
    expect(html).toContain('href="/project/execute"');
    expect(html).toContain('href="/project/normalize"');
    expect(html).not.toContain('href="/project/needs"');
  });

  it("marks all phases complete after a project closes", () => {
    const html = markup({ closed: true });
    expect((html.match(/class="np-done"/g) ?? [])).toHaveLength(LAYERS.length);
    expect(html).not.toContain('aria-current="step"');
  });
});


describe("NeonPath chips", () => {
  const some: Record<Layer, [number, number]> = { needs: [0, 2], execution: [1, 3], observation: [0, 0], next: [0, 0] };
  const full: Record<Layer, [number, number]> = { needs: [2, 2], execution: [1, 3], observation: [0, 0], next: [0, 0] };

  it("names no day for a stage that began today", () => {
    const html = markup({ stageId: "handover", since: "", progress: some });
    expect(html).not.toContain("since today");
    expect(html).not.toContain("np-since");
  });

  it("says Done only for a phase whose work is done, Skipped for one passed with none done, else the count", () => {
    const html = markup({ stageId: "verify", progress: { ...some, needs: [0, 2], execution: [1, 3] } });
    expect(html).toContain("Skipped");
    expect(html).not.toContain("0 of 2 done");
    expect(html).not.toContain("Done, 1 of 3");
    expect(html).toContain("1 of 3 done");
    const done = markup({ stageId: "verify", progress: full });
    expect(done).toContain(">Done<");
    expect(done).toContain("2 of 2 done");
  });
});
