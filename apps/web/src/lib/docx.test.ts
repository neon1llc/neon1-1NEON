// apps/web/src/lib/docx.test.ts - A marked-up proposal is recognized by its file name, its Word
// property, or its page header, in that order; anything else is an ordinary file.


import JSZip from "jszip";
import { describe, expect, it, vi } from "vitest";
import type { Closeout } from "./closeout.ts";
import { budgetLine, docxParagraphs, downloadCloseoutDocx, downloadStatusReportDocx, proposalRefOf } from "./docx.ts";
import type { StatusReport } from "./status-report.ts";


/** A minimal .docx-shaped zip with an optional custom property and header */
async function word(name: string, opts: { prop?: string; header?: string }) {
  const z = new JSZip();
  if (opts.prop) z.file("docProps/custom.xml", `<Properties xmlns:vt="x"><property fmtid="{x}" pid="2" name="neon1-proposal-id"><vt:lpwstr>${opts.prop}</vt:lpwstr></property></Properties>`);
  if (opts.header) z.file("word/header1.xml", `<w:hdr><w:p><w:r><w:t>${opts.header}</w:t></w:r></w:p></w:hdr>`);
  z.file("word/document.xml", "<w:document/>");
  return new File([await z.generateAsync({ type: "arraybuffer" })], name);
}

describe("markup recognition", () => {
  it("reads the file name first", async () => {
    expect(await proposalRefOf(new File(["x"], "neon1-maple-street-proposal-0039-r2.docx"))).toEqual({ number: 39, rev: 2 });
  });
  it("reads the Word property when the file was renamed", async () => {
    expect(await proposalRefOf(await word("Priya's edits.docx", { prop: "0039-r3" }))).toEqual({ number: 39, rev: 3 });
  });
  it("falls back to the page header", async () => {
    expect(await proposalRefOf(await word("edits.docx", { header: "neon1 · Proposal 0041-r1" }))).toEqual({ number: 41, rev: 1 });
  });
  it("treats anything else as an ordinary file", async () => {
    expect(await proposalRefOf(await word("notes.docx", {}))).toBeUndefined();
    expect(await proposalRefOf(new File(["x"], "receipt.pdf"))).toBeUndefined();
  });
});


/** The paragraphs of the file a download hands to the browser */
async function downloaded(make: () => Promise<void>) {
  let blob: Blob | undefined;
  vi.stubGlobal("document", { createElement: () => ({ click() {}, remove() {} }), body: { append() {} } });
  const url = vi.spyOn(URL, "createObjectURL").mockImplementation((b) => { blob = b as Blob; return "blob:x"; });
  await make();
  url.mockRestore();
  vi.unstubAllGlobals();
  return docxParagraphs(await blob!.arrayBuffer());
}

describe("status report and closeout Word files", () => {
  const at = "2026-12-08T15:00:00.000Z";
  const money = { title: "Annual cost", unit: "$", baseline: 791, latest: 450 };

  it("says a closed project is closed, and dates finished work by when it was done", async () => {
    const report: StatusReport = {
      project: { key: "MORPH-1", name: "Portal", phase: "Normalize", stage: "Closed", daysInStage: 1, closed: true },
      health: { value: "At risk", assessedBy: "neon1", assessedAt: at },
      over: { word: "Closed", at },
      done: [{ title: "Handover", doneAt: at, owner: "Priya" }],
      pastDue: [], next: [], blocked: [], changes: [], risks: [],
      needs: { options: [], files: [], signoffs: [], changes: [], purchases: [], invoices: [] },
      measures: [money],
    };
    const lines = await downloaded(() => downloadStatusReportDocx(report, "Matris", "2026-12-09"));
    expect(lines).toEqual(expect.arrayContaining(["Closed", "December 8, 2026", "Done in the last 7 days", "Handover · Dec 8, 2026 · Priya", "$791", "$450", "\u2014"]));
    expect(lines).not.toContain("Health");
    expect(lines.join(" ")).not.toContain("At risk");
  });

  it("leaves the handover count out when there are no steps, and writes the page's dates", async () => {
    const record: Closeout = {
      project: { key: "MORPH-1", name: "Portal", stage: "Closed", closed: true },
      decisions: [{ title: "Approved: A", at, note: "replaced by a later decision" }],
      changes: [], accepted: [], notAccepted: [], measures: [money], files: [], care: [], carePlanned: false, open: [], lessons: [], priceLabel: "Final price", priceNotes: [],
    };
    const lines = await downloaded(() => downloadCloseoutDocx(record, "Matris", "America/New_York", "2026-12-09"));
    expect(lines).toContain("Approved: A · Dec 8, 2026 · replaced by a later decision");
    expect(lines).toContain("$791");
    expect(lines).not.toContain("Accepted");
  });
});


describe("budgetLine", () => {
  it("gives an estimate's hours, and what it came to when changes or credits moved it", () => {
    const budget = { kind: "estimate" as const, loggedHours: 77, lowHours: 60, highHours: 77, earnedCents: 1_501_500, finalCents: 1_501_500, lowCents: 1_170_000, highCents: 1_501_500 };
    expect(budgetLine(budget)).not.toContain("credits");
    expect(budgetLine({ ...budget, finalCents: 1_421_500 })).toContain("With changes and credits, $14,215.00.");
  });

  it("says which changes a fixed price leaves out", () => {
    const budget = { kind: "fixed" as const, loggedHours: 76, totalCents: 7_283_000, finalCents: 7_283_000, invoicedCents: 6_198_000, paidCents: 4_542_000 };
    expect(budgetLine(budget)).not.toContain("included");
    expect(budgetLine({ ...budget, unpriced: 2 })).toContain("paid. 2 changes without a set amount aren't included.");
  });
});
