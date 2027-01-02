// apps/web/src/components/small-fixes.test.tsx - Dead ends in confirm and sign-up stay fixed. The web tests
// have no DOM, so state handling is checked in the source, and what can render is rendered.


import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";


// The component's module reads the address bar as it loads, which this run doesn't have
vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/me")));

const source = (name: string) => readFileSync(new URL(name, import.meta.url), "utf8");

describe("confirm it's you", () => {
  const confirm = source("./confirm.tsx");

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

describe("sign-in that ran out", () => {
  it("says so once, and is over when someone is signed in", () => {
    const shell = source("./shell.tsx");
    expect(shell).toContain('late && at.step === "email" ? "Your sign-in ran out after 5 minutes. Start again with your email."');
    expect(shell).toContain("if (stale) clearStep(session());");
    expect(shell).toContain('if (state === "in") clearStep(session());');
  });
});

describe("the agreement's form", () => {
  it("keeps the legal name and address for a reload, and nothing that signs", () => {
    expect(source("./billing.tsx")).toContain("tab.setJson(key, { legalName: next.legalName, address: next.address })");
    for (const page of ["../pages/agreement.tsx", "../pages/project.tsx"]) expect(source(page)).toContain("agree.signed();");
  });
});

describe("the welcome offer", () => {
  it("is answered by closing it, on every device", () => {
    expect(source("./help.tsx")).toContain('onClose={() => { setWelcome(false); void saveTour("done"); }}');
  });
});

describe("sign-up", () => {
  it("stops waiting when the person check's script fails to load", () => {
    expect(source("./sign-up.tsx")).toContain("() => { setNoCheck(true); setWaiting(false); setError(NO_CHECK); }");
  });
});

describe("words that follow the records", () => {
  const project = source("../pages/project.tsx");

  it("reads one hour and one handover step in the singular", () => {
    expect(source("./engagement.tsx")).toContain('f.data.hours === 1 ? "hour" : "hours"');
    expect(project).toContain('steps.length === 1 ? "When the step is done');
  });

  it("asks nothing for a cancelled step or change", () => {
    expect(project).toContain("if (!decider || isFinished(item.status)) return null;");
    expect(source("./engagement.tsx")).toContain("{!agreed && !dropped && !decider && <p");
  });

  it("offers a viewer no update to post, and calls a project handed over only when it was", () => {
    expect(project).toContain('{canWrite && !ended && <Link className="btn btn-ghost btn-sm" to={`${base}/updates#status`}>');
    expect(project).toContain('{handedOver ? "Handed over" : "Closed"}');
  });

  it("drops finished entries from Upcoming, and options already out say no reply is coming", () => {
    expect(source("./coming-up.tsx")).toContain("!(thisMonth && e.done)");
    expect(source("./readiness.tsx")).toContain('{r.steps.options ? "Done." : sentAt ?');
  });
});


describe("billing forms", () => {
  const billing = source("./billing.tsx");

  it("picks neither Discount nor Refund for neon1, and can't save until one is", () => {
    expect(billing).toContain("useState<boolean>()");
    expect(billing).toContain("(Boolean(appliesTo) && refund !== undefined)");
  });

  it("sends the invoices the New invoice form read as issued, when it filled the lines in and since, with the draft", () => {
    const form = billing.slice(billing.indexOf("function NewInvoice"));
    expect(form).toMatch(/setLines\(s\.length \? s : \[\{ text: "", amount: "" \}\]\);\s*setSaw\(issuedNow\(items\)\);/);
    expect(form).toContain("if (open) setSaw((was) => issuedNow(items, was));");
    expect(form).toContain('sawIssued: typed.length && (type === "final" || type === "progress") ? saw : undefined');
  });

  it("never changes a payment's amount under someone entering it", () => {
    const form = billing.slice(billing.indexOf("function RecordPayment"), billing.indexOf("function NewInvoice"));
    expect(form.match(/setAmount\(/g)).toHaveLength(1);
    expect(form).toMatch(/setAmount\(\(left \/ 100\)\.toFixed\(2\)\); \}, \[invoice\?\.id\]\)/);
  });
});

describe("one look and one word for one thing", () => {
  it("folds a project's other dates behind the shared arrow", () => {
    expect(source("../plan/dates-held.tsx")).toContain('<details className="held-more n1-fold n1-more">');
  });

  it("calls a credit a refund by the shared rule, so an older one without the mark reads the same everywhere", () => {
    for (const page of ["./billing.tsx", "../pages/invoice.tsx"]) {
      expect(source(page)).not.toMatch(/f\.refund \? "Refund"/);
      expect(source(page)).toMatch(/isRefund\((inv|it), items\) \? "Refund"/);
    }
  });

  it("names who is working in a proposal", () => {
    expect(source("../pages/proposal.tsx")).toContain("<td>Say when neon1 is working and what it will do");
  });
});

describe("a proposal", () => {
  it("offers the decision above the document and again at its end, off the printed page", () => {
    const page = source("../pages/proposal.tsx");
    expect(page.split("{say}")).toHaveLength(3);
    expect(page).toMatch(/<\/Sheet>\s*\{\/\*[^*]*\*\/\}\s*\{say && <div className="pp-tools pp-end">/);
  });
});


describe("a blueprint whose workflow was deleted", () => {
  it("shows its lines, never the lanes' internal ids", () => {
    const page = source("../pages/settings-workflows.tsx");
    expect(page).not.toContain("<dt>{lane}</dt>");
    expect(page).toContain("<dt>Done when</dt><dd>{line}</dd>");
  });
});
