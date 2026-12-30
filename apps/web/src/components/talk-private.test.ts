// apps/web/src/components/talk-private.test.ts - After a private message the chat box stays private: an answer or
// a follow-up never goes to the whole organization by accident (release review 2)

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/me")));
const { aimFor, retarget } = await import("./talk.tsx");
const source = readFileSync(new URL("./talk.tsx", import.meta.url), "utf8");

describe("private chat", () => {
  const dana = { privateWith: "dana", from: "member" as const }, sam = { privateWith: "sam", from: "member" as const }, all = { from: "member" as const };
  const answered = { privateWith: "dana", from: "neon1" as const };

  it("aims at the one private conversation being answered", () => {
    expect(aimFor([all, dana], true)).toEqual({ to: "dana" });
    expect(aimFor([all, dana], false)).toEqual({ priv: true });
    expect(aimFor([all], true)).toBeUndefined();
    expect(aimFor([], false)).toBeUndefined();
  });

  it("asks who it's for after a public message, or when two people wrote privately", () => {
    expect(aimFor([dana, all], true)).toEqual({ choose: true });
    expect(aimFor([dana, all], false)).toEqual({ choose: true });
    expect(aimFor([dana, sam], true)).toEqual({ choose: true });
  });

  it("keeps asking about an unanswered private message, however much was said in public since", () => {
    const later = Array.from({ length: 30 }, () => all);
    expect(aimFor([dana, ...later], true)).toEqual({ choose: true });
    expect(aimFor([dana, answered, ...later], true)).toBeUndefined();
    expect(aimFor([answered, ...later], false)).toEqual({ choose: true });
  });

  it("never moves unsent text to other people by itself", () => {
    expect(retarget({ to: "dana" }, true, { choose: true })).toEqual({ choose: true });
    expect(retarget({}, true, { to: "dana" })).toEqual({ choose: true });
    expect(retarget({ to: "", set: true }, true, { to: "dana" })).toEqual({ to: "", set: true });
    expect(retarget({ to: "dana" }, true, { to: "dana" })).toEqual({ to: "dana" });
    expect(retarget({ to: "dana", set: true }, false, { choose: true })).toEqual({ choose: true });
  });

  it("keeps the choice after a send", () => {
    const go = source.slice(source.indexOf("const go = async"), source.indexOf("if (block) return"));
    expect(go).not.toMatch(/setHow\(/);
  });

  it("asks when the API says a private message still waits, however many public ones came since", () => {
    expect(aimFor([all], true, true)).toEqual({ choose: true });
    expect(aimFor([], false, true)).toEqual({ choose: true });
  });
});


it("an unsent message is offered only to the person who typed it", async () => {
  const store: Record<string, string> = {};
  vi.stubGlobal("localStorage", { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } });
  const { keepDraft, savedDraft } = await import("./talk.tsx");
  keepDraft("t1", "priya", "about our budget");
  expect(savedDraft("t1", "tomas")).toBe("");
  keepDraft("t1", "tomas", "hello");
  keepDraft("t1", "tomas", "");
  expect(savedDraft("t1", "priya")).toBe("about our budget");
  vi.unstubAllGlobals();
});
