// packages/domain/src/domain.test.ts - Domain rules that everything else trusts: permissions,
// ordering, IDs, and metric progress.


import { changedSince, findProposalRef, optionLetter, proposalFileName } from "./proposal.ts";
import { describe, expect, it } from "vitest";
import { actionOn, allowed, can, canApprove, canNameDecider, deciderIds, itemRefusal, mayEditItem, stateRefusal, type Action, type Subject } from "./access.ts";
import { initialRanks, rankBetween } from "./rank.ts";
import { formatClientId, newId, slugify } from "./ids.ts";
import { betterWhen, isRated, metricProgress, MetricFields, OptionFields, themeOf, User } from "./model.ts";
import { LAYER_NAMES } from "./defaults.ts";


// Actors: a plain member, the same member with strong sign-in, and the operator
const member = { userId: "u1", operator: false, strongSession: false };
const strong = { ...member, strongSession: true };
const operator = { userId: "op", operator: true, strongSession: true };


// The permission table, level by level
describe("can()", () => {
  // Every action, so each case checks the full table
  const all: Action[] = ["read", "comment", "write", "approve", "delete", "manage_people", "manage_settings", "manage_orgs"];

  it("refuses non-members everything", () => {
    for (const a of all) expect(can(member, a, undefined).ok).toBe(false);
  });

  it("lets viewers read, comment, and approve only", () => {
    const ok = all.filter((a) => can(member, a, "viewer").ok);
    expect(ok).toEqual(["read", "comment", "approve"]);
  });

  it("lets editors write but not manage", () => {
    const ok = all.filter((a) => can(member, a, "editor").ok);
    expect(ok).toEqual(["read", "comment", "write", "approve"]);
  });

  it("requires strong sign-in for admin actions", () => {
    expect(can(member, "manage_people", "admin")).toEqual({ ok: false, reason: "strong_auth_required" });
    expect(can(strong, "manage_people", "admin").ok).toBe(true);
    expect(can(strong, "manage_orgs", "admin").ok).toBe(false);
  });

  it("treats the operator as admin everywhere and lets only them manage orgs", () => {
    for (const a of all) expect(can(operator, a, undefined).ok).toBe(true);
  });

  it("makes the All clients view read only, even for the operator", () => {
    expect(can(operator, "read", undefined, "all").ok).toBe(true);
    for (const a of all.filter((x) => x !== "read")) {
      expect(can(operator, a, undefined, "all")).toEqual({ ok: false, reason: "read_only_view" });
    }
    expect(can(strong, "read", "admin", "all")).toEqual({ ok: false, reason: "forbidden" });
  });
});


// What the web app shows is decided by the same table as what the API allows
describe("allowed() and the refusals the controls share with the routes", () => {
  const felicity: Subject = { userId: "f", operator: false, access: "editor" };
  const admin: Subject = { ...felicity, access: "admin" };
  const all: Action[] = ["read", "comment", "write", "approve", "delete", "manage_people", "manage_settings", "manage_orgs"];

  it("matches can() for every level, treating the session as confirmed", () => {
    for (const access of [undefined, "viewer", "editor", "admin"] as const) {
      for (const a of all.filter((x) => x !== "manage_orgs")) {
        expect(allowed({ ...felicity, access }, a), `${access} ${a}`).toBe(can({ ...member, userId: "f", strongSession: true }, a, access).ok);
      }
    }
    expect(allowed(felicity, "delete")).toBe(false);
    expect(allowed(admin, "delete")).toBe(true);
    expect(allowed({ ...felicity, operator: true, access: "admin" }, "manage_orgs")).toBe(true);
  });

  it("lets a held (suspended) person read only, but never holds the operator", () => {
    expect(all.filter((a) => allowed({ ...felicity, held: true }, a))).toEqual(["read"]);
    expect(allowed({ ...felicity, operator: true, access: "admin", held: true }, "write")).toBe(true);
  });

  it("asks more of a change to someone else's record than to one's own", () => {
    expect(actionOn("f", "f", "delete")).toBe("comment");
    expect(actionOn("f", "g", "delete")).toBe("delete");
    expect(actionOn("f", "f", "delete", "write")).toBe("write");
    // A client editor deletes her own file but not a colleague's; an admin deletes either
    expect(allowed(felicity, actionOn("f", "f", "delete"))).toBe(true);
    expect(allowed(felicity, actionOn("f", "g", "delete"))).toBe(false);
    expect(allowed(admin, actionOn("f", "g", "delete"))).toBe(true);
    // Moving someone else's file only needs write
    expect(allowed(felicity, actionOn("f", "g", "write"))).toBe(true);
    // A viewer may not touch a page of her own
    expect(allowed({ ...felicity, access: "viewer" }, actionOn("f", "f", "delete", "write"))).toBe(false);
  });

  it("refuses a client what only neon1 or the record may change, in the API's words", () => {
    const record = (kind: string, status = "open") => ({ kind, status });
    for (const kind of ["decision", "proposal"]) {
      expect(itemRefusal(record(kind), false, "edit")?.code).toBe("immutable");
      expect(itemRefusal(record(kind), true, "delete")?.code).toBe("immutable");
    }
    expect(itemRefusal(record("invoice", "sent"), true, "edit")?.code).toBe("immutable");
    expect(itemRefusal(record("invoice", "draft"), false, "delete")).toMatchObject({ status: 403, code: "neon1_only" });
    expect(itemRefusal(record("invoice", "draft"), true, "delete")).toBeUndefined();
    expect(itemRefusal(record("invoice", "sent"), true, "delete")?.code).toBe("immutable");
    expect(itemRefusal(record("payment", "done"), true, "delete")?.code).toBe("immutable");
    expect(itemRefusal(record("option", "approved"), true, "delete")?.code).toBe("immutable");
    expect(itemRefusal(record("option", "draft"), false, "edit")).toMatchObject({ status: 403, code: "neon1_only" });
    expect(itemRefusal(record("option", "draft"), true, "edit")).toBeUndefined();
    expect(itemRefusal(record("time", "done"), false, "delete")).toMatchObject({ code: "neon1_only" });
    expect(itemRefusal(record("time", "done"), true, "edit")).toBeUndefined();
    // Ordinary work is never refused by role
    for (const kind of ["task", "finding", "handoff", "request", "purchase", "change", "metric"]) {
      expect(itemRefusal(record(kind), false, "edit"), kind).toBeUndefined();
      expect(itemRefusal(record(kind), false, "delete"), kind).toBeUndefined();
    }
  });

  it("keeps an accepted step done", () => {
    expect(stateRefusal({ kind: "handoff", fields: { accepted: { at: "x" } } })?.code).toBe("immutable");
    expect(stateRefusal({ kind: "handoff", fields: {} })).toBeUndefined();
    expect(stateRefusal({ kind: "task", fields: { accepted: true } })).toBeUndefined();
  });
});


// Ranks must keep strict order however cards are shuffled
describe("rankBetween()", () => {
  it("orders correctly under many random inserts", () => {
    let ranks = initialRanks(5);
    for (let n = 0; n < 500; n++) {
      const i = Math.floor(Math.random() * (ranks.length + 1));
      const r = rankBetween(ranks[i - 1] ?? "", ranks[i] ?? "");
      if (i > 0) expect(r > ranks[i - 1]!).toBe(true);
      if (i < ranks.length) expect(r < ranks[i]!).toBe(true);
      ranks = [...ranks.slice(0, i), r, ...ranks.slice(i)];
    }
    expect([...ranks].sort()).toEqual(ranks);
  });

  it("handles adjacent ranks", () => {
    const r = rankBetween("a", "b");
    expect(r > "a" && r < "b").toBe(true);
    const s = rankBetween("az", "b");
    expect(s > "az" && s < "b").toBe(true);
    expect(() => rankBetween("b", "a")).toThrow();
  });
});


// ID order and uniqueness, slugs, and client ID formatting
describe("ids", () => {
  it("makes sortable unique ids", () => {
    const a = newId("t_");
    expect(a).toMatch(/^t_[0-9a-z]{22}$/);
    expect(new Set(Array.from({ length: 1000 }, () => newId())).size).toBe(1000);
  });
  it("slugifies and formats client ids", () => {
    expect(slugify("Harborline Outfitters Group, LLC")).toBe("harborline-outfitters-group-llc");
    expect(formatClientId(7)).toBe("N1-0007");
  });
});


// Progress drives the bars on measures; direction comes from baseline vs target
describe("metricProgress()", () => {
  it("measures progress toward a lower-is-better target", () => {
    const m = MetricFields.parse({ baseline: 62, target: 4, direction: "down", readings: [{ at: "2026-11-01", value: 33 }] });
    expect(metricProgress(m)).toBeCloseTo(0.5, 2);
  });
  it("is undefined without data", () => {
    expect(metricProgress(MetricFields.parse({}))).toBeUndefined();
  });
});


// Awake is the default, and the old "system" value no longer means device matching
describe("themes", () => {
  it("reads stored values, with anything else as awake", () => {
    expect(themeOf("device")).toBe("device");
    expect(themeOf("matrix")).toBe("plugged");
    expect(themeOf("alert")).toBe("providence");
    expect(themeOf("lamp")).toBe("desert-of-the-real");
    expect(themeOf("system")).toBe("awake");
    expect(themeOf(undefined)).toBe("awake");
  });

  it("gives a new person the public pages' own look, Sentinel light", () => {
    const t = "2026-11-06T00:00:00.000Z";
    const u = User.parse({ id: "u1", email: "a@b.co", version: 1, createdAt: t, updatedAt: t, updatedBy: "u1" });
    expect(u.theme).toBe("providence");
  });
});


// The fourth layer is shown as Normalize but keeps its stored key
describe("layer names", () => {
  it("names the layers in order", () => {
    expect(Object.values(LAYER_NAMES)).toEqual(["Needs", "Execute", "Observe", "Normalize"]);
    expect(LAYER_NAMES.next).toBe("Normalize");
  });
});



// Approval on one project: the named decision maker, else the client's own admins
describe("canApprove", () => {
  const person = (userId: string, operator = false) => ({ userId, operator, strongSession: false });
  const people = [{ userId: "u_raj", role: "decision_maker" }];

  it("lets only a named decision maker approve", () => {
    expect(canApprove(person("u_raj"), "viewer", people).ok).toBe(true);
    expect(canApprove(person("u_dana"), "admin", people)).toEqual({ ok: false, reason: "not_decider" });
  });

  it("lets a sponsor, stakeholder, or tech contact approve up to their limit, and nothing beyond it", () => {
    const withLimit = [...people, { userId: "u_dana", role: "stakeholder", approveUpTo: 5000 }, { userId: "u_lee", role: "observer", approveUpTo: 5000 }];
    expect(canApprove(person("u_dana"), "editor", withLimit, false, 5000).ok).toBe(true);
    expect(canApprove(person("u_dana"), "editor", withLimit, false, 5001)).toEqual({ ok: false, reason: "not_decider" });
    // No amount: an option, the handover, or a change with no dollar figure stays the decision maker's
    expect(canApprove(person("u_dana"), "editor", withLimit)).toEqual({ ok: false, reason: "not_decider" });
    // An observer holds no limit, and neon1 never does
    expect(canApprove(person("u_lee"), "editor", withLimit, false, 100).ok).toBe(false);
    expect(canApprove(person("u_dana", true), "editor", withLimit, false, 100).ok).toBe(false);
  });

  it("falls back to client admins, never the operator role alone", () => {
    expect(canApprove(person("u_raj"), "admin", []).ok).toBe(true);
    expect(canApprove(person("u_dana"), "editor", []).ok).toBe(false);
    expect(canApprove(person("u_op", true), "admin", []).ok).toBe(false);
    // In neon1's own organization the operator is the client, so with no decider named it approves
    expect(canApprove(person("u_op", true), "admin", [], true).ok).toBe(true);
  });
});



// Naming who decides: a client admin in a confirmed session; never an editor or the operator role
describe("canNameDecider", () => {
  const actor = (operator: boolean, strongSession: boolean) => ({ userId: "u", operator, strongSession });

  it("needs a client admin who confirmed it's them", () => {
    expect(canNameDecider(actor(false, true), "admin").ok).toBe(true);
    expect(canNameDecider(actor(false, false), "admin")).toEqual({ ok: false, reason: "strong_auth_required" });
    expect(canNameDecider(actor(false, true), "editor")).toEqual({ ok: false, reason: "decider_admin_only" });
    expect(canNameDecider(actor(true, true), "admin")).toEqual({ ok: false, reason: "decider_admin_only" });
  });

  it("lets the operator name it in neon1's own organization, where neon1 is the client", () => {
    expect(canNameDecider(actor(true, true), "admin", true).ok).toBe(true);
    expect(canNameDecider(actor(true, false), "admin", true)).toEqual({ ok: false, reason: "strong_auth_required" });
  });

  it("compares decision makers as a set", () => {
    expect(deciderIds([{ userId: "b", role: "decision_maker" }, { userId: "a", role: "decision_maker" }, { userId: "c", role: "stakeholder" }])).toEqual(["a", "b"]);
  });
});



// A measure whose target is below its baseline reads as "lower is better", even if stored as up
describe("betterWhen", () => {
  it("follows baseline and target over the stored direction", () => {
    expect(betterWhen(MetricFields.parse({ baseline: 20, target: 2, readings: [] }))).toBe("down");
    expect(betterWhen(MetricFields.parse({ baseline: 2, target: 20, direction: "down", readings: [] }))).toBe("up");
    expect(betterWhen(MetricFields.parse({ direction: "down", readings: [] }))).toBe("down");
  });
});


// Every audit action the API emits belongs to exactly the group its preference row describes
describe("notification groups", () => {
  it("files each emitted action under its intended group", async () => {
    const { groupOf, wants } = await import("./notify.ts");
    const { KIND_LAYER } = await import("./model.ts");
    const expected: Record<string, string> = {
      "comment.created": "comments", "message.created": "messages", "decision.approved": "decisions", "doc.uploaded": "files", "doc.deleted": "files",
      "member.invited": "access", "member.joined": "access", "member.updated": "access", "member.signedin": "signins",
      "org.created": "updates", "org.archived": "access", "org.reset": "access", "org.restored": "access", "org.stages": "workflow", "project.created": "workflow", "project.moved": "workflow",
      "project.trashed": "workflow", "project.updated": "updates",
      "agreement.signed": "billing", "agreement.choices": "billing", "invoice.issued": "billing", "invoice.voided": "billing", "payment.started": "billing", "payment.received": "billing", "payment.failed": "billing",
      "invoice.disputed": "billing", "invoice.dispute_resolved": "billing", "invoice.reminded": "billing", "project.handed_over": "billing", "project.waiting": "billing", "project.paused": "billing", "project.ended": "billing",
    };
    for (const kind of Object.keys(KIND_LAYER)) {
      for (const verb of ["created", "updated", "deleted"]) expected[`${kind}.${verb}`] = kind === "option" ? "decisions" : kind === "payment" ? "billing" : "updates";
    }
    for (const [action, group] of Object.entries(expected)) expect([action, groupOf(action).id]).toEqual([action, group]);
    // Comments on, updates off: comments reach the person and item edits don't, in both channels
    const prefs = { comments: { email: true, sms: true }, updates: { email: false, sms: false } };
    expect(wants(prefs, "comment.created", "email")).toBe(true);
    expect(wants(prefs, "comment.created", "sms")).toBe(true);
    expect(wants(prefs, "task.updated", "email")).toBe(false);
    // And the inverse
    const inverse = { comments: { email: false, sms: false }, updates: { email: true, sms: true } };
    expect(wants(inverse, "comment.created", "email")).toBe(false);
    expect(wants(inverse, "comment.created", "sms")).toBe(false);
    // The agreement's written notices always go by email, even with billing emails turned off
    expect(wants({ billing: { email: false, sms: false } }, "project.handed_over", "email")).toBe(true);
    expect(wants({ billing: { email: false, sms: false } }, "invoice.issued", "email")).toBe(false);
  });
});


// --- Review 2026-11-11: current decision (AUTH-P06), measure rule (AUTH-P03), calendar (AUTH-P01) ---
import { currentDecision as _cd, dateIn as _dateIn, metricReached as _reached, mondayOf as _monday } from "./index.ts";

describe("current decision", () => {
  const opt = (id: string, status = "approved", updatedAt = "2026-11-01") => ({ id, kind: "option", status, fields: {}, updatedAt });
  const dec = (id: string, optionId: string, approvedAt: string, supersedes?: string[]) => ({ id, kind: "decision", status: "approved", fields: { optionId, approvedAt, supersedes } });
  it("names B once B's decision replaces A's, whatever the order of items", () => {
    const items = [opt("A"), opt("B"), dec("dA", "A", "2026-11-02"), dec("dB", "B", "2026-11-05", ["dA"])];
    expect(_cd(items).option?.id).toBe("B");
    expect(_cd([...items].reverse()).option?.id).toBe("B");
    expect(_cd(items).ambiguous).toBe(false);
  });
  it("flags more than one unreplaced decision and legacy approvals without a decision", () => {
    expect(_cd([opt("A"), opt("B"), dec("dA", "A", "2026-11-02"), dec("dB", "B", "2026-11-05")]).ambiguous).toBe(true);
    const legacy = _cd([opt("A", "approved", "2026-11-01")]);
    expect(legacy.legacy).toBe(true);
    expect(legacy.option?.id).toBe("A");
    expect(_cd([opt("A", "proposed")]).option).toBeUndefined();
  });
});

describe("measure at target", () => {
  const m = (baseline: number, target: number, latest: number | undefined, direction: "up" | "down" = "up") => ({ baseline, target, direction, readings: latest === undefined ? [] : [{ at: "2026-11-01", value: latest }] });
  it("treats an equal baseline and target by direction", () => {
    expect(_reached(m(10, 10, 10))).toBe(true);
    expect(_reached(m(10, 10, 11))).toBe(true);
    expect(_reached(m(10, 10, 11, "down"))).toBe(false);
    expect(_reached(m(10, 10, 9, "down"))).toBe(true);
  });
  it("keeps the usual slopes and says when it can't judge", () => {
    expect(_reached(m(0, 10, 12))).toBe(true);
    expect(_reached(m(10, 2, 3))).toBe(false);
    expect(_reached(m(10, 2, 1))).toBe(true);
    expect(_reached(m(0, 10, undefined))).toBeUndefined();
  });
});

describe("organization calendar", () => {
  it("dates an instant in the organization's zone, ahead of and behind UTC", () => {
    expect(_dateIn("2026-11-11T01:30:00Z", "America/New_York")).toBe("2026-11-10");
    expect(_dateIn("2026-11-10T20:00:00Z", "Asia/Kolkata")).toBe("2026-11-11");
    expect(_dateIn("2026-11-11T01:30:00Z", "Not/AZone")).toBe("2026-11-10");
    // Across the daylight-saving change (November 1, 2026 in New York)
    expect(_dateIn("2026-11-02T04:30:00Z", "America/New_York")).toBe("2026-11-01");
    expect(_monday("2026-11-15")).toBe("2026-11-09");
    expect(_monday("2026-11-09")).toBe("2026-11-09");
  });
});


// Proposal IDs read back from a file name, a document property, or a header line
describe("proposal references", () => {
  it("finds the number and revision in the forms a markup carries", () => {
    expect(findProposalRef("neon1-maple-street-proposal-0039-r2.docx")).toEqual({ number: 39, rev: 2 });
    expect(findProposalRef("Proposal 0039 r12 (markup from Priya)")).toEqual({ number: 39, rev: 12 });
    expect(findProposalRef("0040-rev3")).toEqual({ number: 40, rev: 3 });
    expect(findProposalRef("orders-week.zip")).toBeUndefined();
    expect(proposalFileName("maple-street", 39, 2, "pdf")).toBe("neon1-maple-street-proposal-0039-r2.pdf");
    expect(optionLetter("B. Solid setup", 0)).toBe("B");
    expect(optionLetter("Solid setup", 2)).toBe("C");
  });

  it("says which options changed since a revision, ignoring an approval of an issued one", () => {
    const snap = { options: [{ id: "a", version: 2, status: "proposed" }, { id: "b", version: 1, status: "proposed" }] } as never;
    const now = [
      { id: "a", kind: "option" as const, status: "approved", version: 3, title: "A", fields: {} },
      { id: "b", kind: "option" as const, status: "proposed", version: 2, title: "B", fields: {} },
      { id: "c", kind: "option" as const, status: "proposed", version: 1, title: "C", fields: {} },
    ];
    const r = changedSince({ snapshot: snap }, now);
    expect(r.edited.map((o) => o.id)).toEqual(["b"]);
    expect(r.added.map((o) => o.id)).toEqual(["c"]);
    expect(r.any).toBe(true);
  });
});


describe("noticeSummary", () => {
  it("says Quote for a quick fix's proposal reference, and only there", async () => {
    const { noticeSummary } = await import("./notify.ts");
    expect(noticeSummary("FIX-1: issued Proposal 0041-r1", true)).toBe("FIX-1: issued Quote 0041-r1");
    expect(noticeSummary("FIX-1: issued Proposal 0041-r1: prices rechecked", true)).toBe("FIX-1: issued Quote 0041-r1: prices rechecked");
    expect(noticeSummary("FIX-1: Priya asked neon1 to refresh Proposal 0041-r2", true)).toBe("FIX-1: Priya asked neon1 to refresh Quote 0041-r2");
    // Other projects, and wording that isn't a numbered reference, are untouched
    expect(noticeSummary("FLOW-1: issued Proposal 0041-r1", false)).toBe("FLOW-1: issued Proposal 0041-r1");
    expect(noticeSummary("FIX-1: Proposal sent to Priya", true)).toBe("FIX-1: Proposal sent to Priya");
  });
});


describe("mayEditItem", () => {
  it("lets a writer edit open work and refuses readers, records, approved and put-away items", () => {
    const task = { kind: "task", status: "open" };
    expect(mayEditItem(task, true, false)).toBe(true);
    expect(mayEditItem(task, false, false)).toBe(false);
    expect(mayEditItem({ kind: "decision", status: "approved" }, true, true)).toBe(false);
    expect(mayEditItem({ kind: "option", status: "approved" }, true, true)).toBe(false);
    expect(mayEditItem({ ...task, archivedAt: "2026-12-01" }, true, true)).toBe(false);
    expect(mayEditItem({ kind: "time", status: "open" }, true, false)).toBe(false);
    expect(mayEditItem({ kind: "time", status: "open" }, true, true)).toBe(true);
  });
});

describe("isRated", () => {
  it("shows scores only when they set an option apart from an unrated one", () => {
    expect(isRated(OptionFields.parse({ cost: "$900" }))).toBe(false);
    expect(isRated(OptionFields.parse({ costScore: 3, qualityScore: 3, effortScore: 3 }))).toBe(false);
    expect(isRated(OptionFields.parse({ qualityScore: 4 }))).toBe(true);
  });
});
