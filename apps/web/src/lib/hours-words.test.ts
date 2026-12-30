// apps/web/src/lib/hours-words.test.ts - The hours card never says hours went unbilled when they were billed, or names a price nobody agreed.

import { Item } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { billedForWork, hoursRecordWords, pastHighWords } from "./hours-words.ts";

const stamp = { tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u" };
const invoice = (id: string, type: string, cents: number, status = "issued") => Item.parse({ ...stamp, id, kind: "invoice", title: id, status, rank: id, fields: { type, lines: [{ text: "work", qty: 1, unitCents: cents }] } });

describe("hours past the high end", () => {
  it("are not billed until the invoices ask for more than that end", () => {
    expect(pastHighWords(1, "1 hour", 150_000, [invoice("a", "final", 150_000)])).toBe("1 hour past the high end is listed here and not billed.");
    expect(pastHighWords(0.25, "0.25 hours", 150_000, [invoice("a", "final", 153_125)])).toBe("0.25 hours past the high end. Issued invoices for this work come to $1,531.25.");
  });

  it("take credits off what was billed", () => {
    expect(pastHighWords(1, "1 hour", 150_000, [invoice("a", "final", 160_000), invoice("b", "credit", 10_000)])).toContain("not billed");
  });

  it("leave a credit on a voided invoice out: the bill that took its place asks for the rest", () => {
    const voided = invoice("a", "final", 160_000, "void"), credit = Item.parse({ ...invoice("b", "credit", 10_000), fields: { type: "credit", appliesTo: "a", lines: [{ text: "credit", qty: 1, unitCents: 10_000 }] } });
    expect(billedForWork([voided, credit, invoice("c", "final", 150_000)])).toBe(150_000);
  });

  it("don't count drafts, passed-on purchases, or care plan months", () => {
    const beside = [invoice("a", "reimbursement", 200_000), invoice("b", "retainer", 200_000), invoice("c", "final", 200_000, "draft")];
    expect(pastHighWords(2, "2 hours", 150_000, beside)).toContain("not billed");
  });
});

describe("hours with no hourly price", () => {
  it("say a price is fixed only when one was agreed", () => {
    expect(hoursRecordWords({ cost: "$500 fixed" }, true)).toContain("has a fixed price");
    expect(hoursRecordWords({}, false)).toBe("No price is agreed yet, so these hours are a record of the work.");
    expect(hoursRecordWords({}, true)).toBe("These hours are a record of the work.");
  });
});
