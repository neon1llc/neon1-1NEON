// apps/web/src/lib/prospect.test.ts - The web's prospect rules: who is limited, how a prospect's state
// reads on neon1's list, and the sign-up form's small rules.


import { describe, expect, it } from "vitest";
import { askBlocker, assessmentAt, fileLimitsLine, limitedProspect, outlineClosing, prospectEverywhere, prospectState, stateLabel } from "./prospect.ts";
import { elapsedSince, signUpBody, signUpGaps, signUpProblems, signUpReady } from "./signup.ts";
import { widgetOptions } from "./turnstile.ts";


const since = "2026-11-15T10:00:00.000Z";
const prospect = { prospect: { since, terms: "2026-11-15" } };

describe("who is limited", () => {
  it("limits a prospect's own people, never neon1", () => {
    expect(limitedProspect(prospect, false)).toBe(true);
    expect(limitedProspect(prospect, true)).toBe(false);
    expect(limitedProspect({}, false)).toBe(false);
  });
  it("limits an account only when every organization of theirs is a prospect's", () => {
    expect(prospectEverywhere([prospect], false)).toBe(true);
    expect(prospectEverywhere([prospect, {}], false)).toBe(false);
    expect(prospectEverywhere([], false)).toBe(false);
    expect(prospectEverywhere([prospect], true)).toBe(false);
  });
});

describe("prospect state", () => {
  const p = prospect.prospect;
  it("orders suspended, kept, final notice, check-ins, active", () => {
    expect(prospectState({ ...p, suspendedAt: since, heldAt: since, warnedAt: since })).toBe("suspended");
    expect(prospectState({ ...p, heldAt: since, warnedAt: since })).toBe("kept");
    expect(prospectState({ ...p, warnedAt: since, notices: 2 })).toBe("final");
    expect(prospectState({ ...p, notices: 2 })).toBe("checked");
    expect(prospectState(p)).toBe("active");
  });
  it("says it in words", () => {
    expect(stateLabel({ ...p, notices: 1 })).toBe("Checked in once");
    expect(stateLabel({ ...p, notices: 2 })).toBe("Checked in 2 times");
    expect(stateLabel({ ...p, warnedAt: since })).toBe("Final notice sent");
    expect(stateLabel(p)).toBe("Active");
  });
});

describe("sign-up form", () => {
  const ok = { email: " a@b.co ", name: " Ana  Ruiz ", kind: "small", org: " Harborline ", city: " Troy ", state: "NY", link: "", terms: true };
  it("needs every required field and the terms", () => {
    expect(signUpReady(ok)).toBe(true);
    expect(signUpReady({ ...ok, terms: false })).toBe(false);
    expect(signUpReady({ ...ok, org: " " })).toBe(false);
    expect(signUpReady({ ...ok, kind: "" })).toBe(false);
    expect(signUpReady({ ...ok, email: "nope" })).toBe(false);
  });
  it("asks an individual for no organization, and Something else for their words", () => {
    expect(signUpReady({ ...ok, kind: "individual", org: "" })).toBe(true);
    expect(signUpReady({ ...ok, kind: "other" })).toBe(false);
    expect(signUpReady({ ...ok, kind: "other", kindOther: "A family office" })).toBe(true);
    expect(signUpReady({ ...ok, kind: "other", kindOther: "A chess club", org: "" })).toBe(true);
    expect(signUpReady({ ...ok, kind: "other", kindOther: "A chess club", org: "x" })).toBe(false);
    expect(signUpReady({ ...ok, found: "other" })).toBe(false);
    expect(signUpReady({ ...ok, found: "other", foundOther: "A podcast" })).toBe(true);
  });
  it("speaks field by field about what was typed", () => {
    expect(signUpProblems({ ...ok, name: "Ana" })).toEqual({});
    expect(signUpProblems({ ...ok, city: "Toronto, Canada", state: "intl" })).toEqual({});
    expect(signUpProblems({ ...ok, city: "", state: "intl" })).toHaveProperty("place");
    expect(signUpProblems({ ...ok, city: "Albany", state: "" })).toHaveProperty("place");
    expect(signUpProblems({ ...ok, link: "not a link" })).toHaveProperty("link");
    expect(signUpProblems({ ...ok, email: "a@b" })).toHaveProperty("email");
  });
  it("takes the place and link as optional", () => {
    expect(signUpReady({ ...ok, city: "", state: "" })).toBe(true);
    expect(signUpReady({ ...ok, city: "", state: "NJ", link: "acme.com" })).toBe(true);
  });
  it("measures the time the form was open, never negative", () => {
    expect(elapsedSince(1000, 4500)).toBe(3500);
    expect(elapsedSince(5000, 1000)).toBe(0);
  });
  it("sends trimmed values, the place as City, ST, and only the answers that apply", () => {
    expect(signUpBody(ok, { check: "tok", website: "", elapsed: 5000, remember: true })).toEqual({ email: "a@b.co", name: "Ana Ruiz", kind: "small", org: "Harborline", place: "Troy, NY", link: "", terms: true, check: "tok", website: "", elapsed: 5000, remember: true });
    expect(signUpBody({ ...ok, kind: "individual" }, { check: "", website: "", elapsed: 1, remember: false })).toMatchObject({ org: "" });
    expect(signUpBody({ ...ok, found: "other", foundOther: " A podcast " }, { check: "", website: "", elapsed: 1, remember: false })).toMatchObject({ found: "other", foundOther: "A podcast" });
    expect(signUpBody(ok, { check: "", website: "", elapsed: 1, remember: false })).not.toHaveProperty("found");
  });
  it("asks Turnstile for the invisible widget for sign-up", () => {
    const o = widgetOptions("key", { callback: () => undefined, expired: () => undefined, error: () => undefined });
    expect(o).toMatchObject({ sitekey: "key", action: "signup", appearance: "interaction-only", size: "flexible" });
  });
});


describe("why Request a first read is off", () => {
  it("names what's missing, and nothing once it's ready", () => {
    expect(askBlocker({ chosen: 1, several: false, note: "", noteProblem: undefined })).toBe("Add a note to enable this.");
    expect(askBlocker({ chosen: 0, several: true, note: "  ", noteProblem: undefined })).toBe("Add a note and choose a project to enable this.");
    expect(askBlocker({ chosen: 0, several: true, note: "We use Google Workspace.", noteProblem: undefined })).toBe("Choose a project to enable this.");
    expect(askBlocker({ chosen: 1, several: false, note: "x@y", noteProblem: "Take out the link." })).toBe("Fix the note to enable this.");
    expect(askBlocker({ chosen: 2, several: true, note: "We use Google Workspace.", noteProblem: undefined })).toBeUndefined();
  });
});

describe("a free account's file limits", () => {
  it("states the numbers the API refuses at", () => {
    expect(fileLimitsLine()).toBe("Up to 10 files, 25 MB each and 50 MB in all.");
  });
});


describe("the line above Request a first read", () => {
  const p = (key: string, have: number) => ({ key, outline: { have: Array(have).fill("x") } });
  it("claims an outline only for projects that have some of one", () => {
    expect(outlineClosing([p("PRJ-1", 0)])).toBe("PRJ-1 has no outline yet. You can still request a first read.");
    expect(outlineClosing([p("PRJ-1", 0), p("PRJ-2", 0)])).toMatch(/^PRJ-1 and PRJ-2 have no outline yet/);
    expect(outlineClosing([p("PRJ-1", 0), p("PRJ-2", 3)])).toBe("You've started the outline for PRJ-2. Request the first read when you're ready.");
  });
});

describe("assessmentAt", () => {
  const at = { key: "PRJ-1", first: true, options: false };
  it("asks for an outline only while nothing is asked, answered, or under way", () => {
    expect(assessmentAt(at)).toBe("outline");
    expect(assessmentAt({ ...at, saved: ["PRJ-1"] })).toBe("requested");
    expect(assessmentAt({ ...at, saved: ["PRJ-1"], projects: [{ key: "PRJ-1", sentAt: "2026-12-01" }] })).toBe("sent");
    expect(assessmentAt({ ...at, options: true, projects: [{ key: "PRJ-1", sentAt: "2026-12-01" }] })).toBe("past");
    expect(assessmentAt({ ...at, first: false })).toBe("past");
  });
});


describe("signUpGaps", () => {
  const empty = { email: "", name: "", kind: "", org: "", link: "", terms: false };
  it("names every empty required field, in form order", () => {
    expect(Object.keys(signUpGaps(empty))).toEqual(["email", "name", "kind", "terms"]);
  });
  it("keeps the typed-value message and adds what is still empty", () => {
    expect(Object.keys(signUpGaps({ ...empty, email: "nope", kind: "small" }))).toEqual(["email", "name", "org", "terms"]);
  });
});
