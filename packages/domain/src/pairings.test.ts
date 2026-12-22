// packages/domain/src/pairings.test.ts - Every project type has its own line in every lane of the workflows
// issued with 1NEON, an organization's own lanes fall back to the phase, and its own lines win.


import { describe, expect, it } from "vitest";
import { TEMPLATES } from "./defaults.ts";
import { SERVICE_TYPES, growRefusal, guideFor, issuedGuide, linesOf, serviceOf, stagesFor, startersBy } from "./pairings.ts";
import { BUILT_IN_WORKFLOWS, CORE, FULL, QUICK_LIST } from "./workflows.ts";
import { DEFAULT_STAGES } from "./defaults.ts";
import { stepOf, type Workflow } from "./model.ts";


const org = { stages: DEFAULT_STAGES };

describe("project types", () => {
  it("are Blank and the seven services, each a template a new project is offered", () => {
    expect(SERVICE_TYPES).toHaveLength(8);
    const offered = TEMPLATES.filter((t) => !t.legacy).map((t) => t.id);
    for (const id of SERVICE_TYPES) expect(offered).toContain(id);
    expect(offered.filter((id) => !(SERVICE_TYPES as readonly string[]).includes(id))).toEqual(["quick_fix"]);
  });

  it("earlier types read the service they belong to", () => {
    expect(serviceOf("cloud_migration")).toBe("cloud_devops_ai");
    expect(serviceOf("ai_assistant")).toBe("cloud_devops_ai");
    expect(serviceOf("personal_tech")).toBe("tech_support");
    expect(serviceOf("unknown")).toBe("blank");
  });
});

describe("the 24 pairings", () => {
  it("give every service type its own line in every open lane of Core, Established, and Full", () => {
    for (const w of BUILT_IN_WORKFLOWS.filter((x) => x.id !== QUICK_LIST)) {
      for (const type of SERVICE_TYPES.filter((t) => t !== "blank")) {
        const lines = w.stages.filter((s) => stepOf(s) !== "closed").map((s) => issuedGuide(w, s, type));
        expect(lines.every((x) => typeof x === "string" && x.length > 0 && x.length <= 200), `${w.id}/${type}`).toBe(true);
        // Deliberate, not one line repeated down the board
        expect(new Set(lines).size, `${w.id}/${type}`).toBe(w.id === CORE ? 4 : lines.length);
      }
    }
  });

  it("leave Blank on the lanes' own lines", () => {
    for (const w of BUILT_IN_WORKFLOWS) expect(stagesFor(org, { template: "blank", flow: w.id })).toEqual(w.stages);
  });

  it("reach a project through its lanes", () => {
    const lanes = stagesFor(org, { template: "security_readiness", flow: FULL });
    expect(lanes.find((s) => s.id === "baseline")!.exit).toBe("Open high and critical findings counted");
    expect(stagesFor(org, { template: "security_readiness" }).find((s) => s.id === "listen")!.exit).toBe("Systems in scope and who administers them listed");
  });

  it("place a type's starters in the lane they are due", () => {
    const full = BUILT_IN_WORKFLOWS.find((w) => w.id === FULL)!;
    const by = startersBy(full, "cloud_devops_ai");
    expect(by.get("baseline")).toEqual(["Monthly infrastructure cost", "Unplanned downtime per month"]);
    expect(by.get("test")).toEqual(["Backups restored once as a test", "Rollback rehearsed"]);
    expect(by.get("handover")!.length).toBeGreaterThan(3);
    const core = BUILT_IN_WORKFLOWS.find((w) => w.id === CORE)!;
    expect([...startersBy(core, "cloud_devops_ai").keys()].sort()).toEqual(["needs", "normalize", "observe"]);
  });
});

describe("an organization's own", () => {
  const own: Workflow = { id: "w_shop", name: "Shop", stages: [
    { id: "ask", name: "Asked", layer: "needs", exit: "", hidden: false, step: "decide" },
    { id: "doing", name: "Doing", layer: "execution", exit: "", hidden: false },
    { id: "check", name: "Check", layer: "observation", exit: "Boss signs off", hidden: false },
    { id: "done", name: "Done", layer: "next", exit: "", hidden: false, step: "closed" },
  ] };

  it("lanes fall back to the step's line, then the phase's, and keep what the organization wrote", () => {
    expect(guideFor({}, own, own.stages[0]!, "network_systems")).toBe("An option approved and signed");
    expect(guideFor({}, own, own.stages[1]!, "network_systems")).toBe("Installed site by site with a diagram that matches");
    expect(guideFor({}, own, own.stages[2]!, "network_systems")).toBe("Boss signs off");
    expect(guideFor({}, own, own.stages[3]!, "network_systems")).toBe("");
  });

  it("line for a pairing wins over neon1's", () => {
    const blueprints = [
      { id: "m1", name: "Shop modernization", flow: "w_shop", type: "modernization", lines: { doing: "Ticket count for last quarter pulled" } },
      // Unmapped: kept, and asks nothing of any project
      { id: "m2", name: "Spare", lines: { doing: "Never shown" } },
    ];
    const mine = { ...org, workflows: [own], blueprints };
    expect(linesOf(mine, own, "modernization")).toEqual({ ask: "An option approved and signed", doing: "Ticket count for last quarter pulled", check: "Boss signs off" });
    expect(stagesFor(mine, { template: "modernization", flow: "w_shop" }).find((s) => s.id === "doing")!.exit).toBe("Ticket count for last quarter pulled");
    expect(stagesFor(mine, { template: "custom_software", flow: "w_shop" }).find((s) => s.id === "doing")!.exit).toBe("Built in slices, each shown working to the people who'll use it");
  });

  it("lines never change a workflow issued with 1NEON", () => {
    const blueprints = [{ id: "m1", name: "Ours", flow: FULL, type: "modernization", lines: { baseline: "Ours" } }];
    expect(stagesFor({ ...org, blueprints }, { template: "modernization", flow: FULL }).find((s) => s.id === "baseline")!.exit).toBe("Hours a month spent keeping it running recorded");
  });

  it("copy of an issued workflow keeps neon1's lines until it writes its own", () => {
    const stages = DEFAULT_STAGES.map((s) => (s.id === "build" ? { ...s, exit: "Shipped to staging" } : s));
    const lanes = stagesFor({ stages }, { template: "custom_software" });
    expect(lanes.find((s) => s.id === "build")!.exit).toBe("Shipped to staging");
    expect(lanes.find((s) => s.id === "verify")!.exit).toBe("The people who'll use it finish real work without a workaround");
  });
});


describe("a quick fix grows into a project", () => {
  const stages = BUILT_IN_WORKFLOWS.find((w) => w.id === CORE)!.stages;
  const open = stages.find((s) => !s.hidden && stepOf(s) !== "closed")!.id;
  const closed = stages.find((s) => stepOf(s) === "closed")!.id;
  const fix = { template: "quick_fix", stageId: open, archived: false };
  it("only from an open, unaccepted quick fix", () => {
    expect(growRefusal(fix, [], stages)).toBeUndefined();
    expect(growRefusal({ ...fix, template: "tech_support" }, [], stages)).toMatch(/Only a quick fix/);
    expect(growRefusal({ ...fix, archived: true }, [], stages)).toMatch(/archived/);
    expect(growRefusal({ ...fix, stageId: closed }, [], stages)).toMatch(/closed/);
    expect(growRefusal({ ...fix, ended: { at: "2027-01-01T00:00:00.000Z", by: "u", name: "n", note: "", reason: "other" } }, [], stages)).toMatch(/ended/);
    expect(growRefusal(fix, [{ kind: "handoff", fields: { accepted: { by: "u" } } }], stages)).toMatch(/accepted the fix/);
    expect(growRefusal(fix, [{ kind: "handoff", fields: {} }], stages)).toBeUndefined();
  });
});
