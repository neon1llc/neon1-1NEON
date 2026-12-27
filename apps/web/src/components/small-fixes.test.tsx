// apps/web/src/components/small-fixes.test.tsx - Dead ends in confirm, sign-up, and AI credit stay fixed. The web tests
// have no DOM, so state handling is checked in the source, and what can render is rendered.


import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";


// The component's module reads the address bar as it loads, which this run doesn't have
vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/me")));
const { AiCreditFailed } = await import("./AiCredit.tsx");

const source = (name: string) => readFileSync(new URL(name, import.meta.url), "utf8");

describe("confirm it's you", () => {
  const confirm = source("./Confirm.tsx");

  it("frees authenticator setup's button when it opens again", () => {
    const opening = confirm.slice(confirm.indexOf("const mine = ++generation.current"), confirm.indexOf("if (!open) return;"));
    expect(opening).toContain("setBusy(false)");
  });

  it("shows a code's failure after a passkey was missing", () => {
    expect(confirm).toMatch(/const failed = [^\n]*\n\s*setNoPasskey\(false\);/);
    // Only the passkey's own catch sets the message without clearing that first
    expect(confirm.split("setError(stepUpMessage(e))")).toHaveLength(3);
  });
});

describe("sign-up", () => {
  it("stops waiting when the person check's script fails to load", () => {
    expect(source("./SignUp.tsx")).toContain("() => { setNoCheck(true); setWaiting(false); setError(NO_CHECK); }");
  });
});

describe("passkey sign-in", () => {
  it("shows a generic alert and keeps the email form available when this site has no matching passkey", () => {
    const shell = source("./Shell.tsx");
    expect(shell).toContain('problem === "failed" || problem === "no_passkey"');
    expect(shell).toContain('at.step === "not_invited" || at.step === "no_passkey"');
    expect(shell).toContain("signInFailureMessage(problem, fromLink)");
  });

  it("renders sign-up and its entry link while the passkey step is active", () => {
    const shell = source("./Shell.tsx");
    const signupRender = shell.split("\n").find((line) => line.includes("!PICKER && signingUp && (at.step"));
    const signupLink = shell.split("\n").find((line) => line.includes("SIGNUP_HERE && signupOpen && !signingUp"));
    expect(signupRender).toMatch(/\|\| at\.step === "no_passkey"/);
    expect(signupLink).toMatch(/\|\| at\.step === "no_passkey"/);
  });
});

describe("AI credit", () => {
  it("says a failed read and offers another try", () => {
    const html = renderToStaticMarkup(<AiCreditFailed error="Couldn't reach 1NEON." retry={() => {}} />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Try again");
    expect(source("./AiCredit.tsx")).toContain("return error ? <AiCreditFailed");
  });
});
