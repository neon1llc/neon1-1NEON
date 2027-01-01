// apps/web/src/components/trin-history.test.ts - What goes up with a follow-up question.


import { describe, expect, it, vi } from "vitest";


vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/")));
const { history } = await import("./trin.tsx");


describe("the history sent with a question", () => {
  const you = (text: string) => ({ who: "you" as const, text });
  const bot = (text: string, failed?: true) => ({ who: "bot" as const, text, ...(failed ? { failed } : {}) });

  it("leaves out a question that failed, and the notice that said so", () => {
    expect(history([you("What's stuck?"), bot("The door."), you("Why?"), bot("Neo couldn't answer. Try again.", true)])).toEqual([
      { role: "user", text: "What's stuck?" }, { role: "assistant", text: "The door." },
    ]);
  });

  it("sends each answer's signature back with it", () => {
    expect(history([you("Why?"), { ...bot("The door."), sig: "abc" }])).toEqual([{ role: "user", text: "Why?" }, { role: "assistant", text: "The door.", sig: "abc" }]);
  });

  it("keeps the last three answered questions, starting with the person's", () => {
    const sent = history([1, 2, 3, 4].flatMap((n) => [you(`q${n}`), bot(`a${n}`)]));
    expect(sent.map((x) => x.text)).toEqual(["q2", "a2", "q3", "a3", "q4", "a4"]);
  });
});
