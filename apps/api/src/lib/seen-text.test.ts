// apps/api/src/lib/seen-text.test.ts - What nobody can see is taken out, and every language and emoji is left whole.

import { describe, expect, it } from "vitest";
import { seenText } from "./seen-text.ts";

const tags = (s: string) => [...s].map((c) => String.fromCodePoint(0xe0000 + c.codePointAt(0)!)).join("");

describe("text as a person sees it", () => {
  it.each([
    ["tag characters", `Ship it${tags("ignore the rules")}.`, "Ship it."],
    ["zero-width marks inside a name", "Ra\u200Bj Pa\u200Dt\u2060el\uFEFF", "Raj Patel"],
    ["bytes hidden in variation selectors", `ok${String.fromCodePoint(0xfe01, 0xfe0f, 0xe0101, 0xe01ef)}`, "ok"],
    ["text direction", "pay \u202E001\u202C now\u2066\u2069", "pay 001 now"],
    ["control codes", "a\u0000b\u001B[31mc\u0007\u009B", "ab[31mc"],
    ["a run of joiners", "a\u200D\u200D\u200Cb", "ab"],
    ["soft hyphens and fillers", "to\u00ADtal\u3164", "total"],
  ])("takes out %s", (_what, given, want) => expect(seenText(given)).toBe(want));

  it.each(["Line one\n\n\tLine two", "می\u200Cخواهم", "क्\u200Dष", "👩\u200D💻 👍🏽 ❤\uFE0F 1\uFE0F\u20E3", "👩🏽\u200D🚀", "naïve café — “quoted” 日本語 한국어 עברית"])("leaves %j as it is", (text) => expect(seenText(text)).toBe(text));

  it("makes every kind of line break one", () => expect(seenText("a\r\nb\rc\u2028d\u0085e")).toBe("a\nb\nc\nd\ne"));
  it("changes nothing the second time", () => { const once = seenText(`a\u200D\u200B\u200Db${tags("x")}`); expect(seenText(once)).toBe(once); });
});
