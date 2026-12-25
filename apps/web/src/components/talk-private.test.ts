// apps/web/src/components/talk-private.test.ts - After a private message the chat box stays private: an answer or
// a follow-up never goes to the whole organization by accident (release review 2)

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/me")));
const { followPrivate } = await import("./Talk.tsx");
const source = readFileSync(new URL("./Talk.tsx", import.meta.url), "utf8");

describe("private chat", () => {
  it("aims neon1's box at the person, and a member's at private", () => {
    expect(followPrivate({ privateWith: "dana" }, true)).toEqual({ to: "dana" });
    expect(followPrivate({ privateWith: "dana" }, false)).toEqual({ priv: true });
    expect(followPrivate({}, true)).toBeUndefined();
    expect(followPrivate(undefined, false)).toBeUndefined();
  });

  it("aims again on each new message, and never goes back to everyone after a send", () => {
    expect(source).toContain("}, [org.id, operator, last?.id]);");
    const go = source.slice(source.indexOf("const go = async"), source.indexOf("if (block) return"));
    expect(go).not.toMatch(/setTo\(|setPriv\(/);
  });
});
