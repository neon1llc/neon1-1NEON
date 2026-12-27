// packages/domain/src/prospect.test.ts - The prospect allowlist and file rules: everything not listed is
// refused, and a file's declared type and extension must agree.
import { normalizeLink } from "./api.ts";


import { describe, expect, it } from "vitest";
import { formatProspectId, isProspect, isSuspended, prospectFileAllowed, prospectMay, prospectSeatsRefusal } from "./prospect.ts";


describe("prospectMay", () => {
  // Reads are never limited
  it("allows every read", () => {
    expect(prospectMay("GET", "/projects/p1/items")).toBe(true);
    expect(prospectMay("HEAD", "")).toBe(true);
  });

  // The work a prospect came for: projects, needs, comments, files
  it("allows the listed changes", () => {
    for (const [m, p] of [["POST", "/projects"], ["PATCH", "/projects/p1"], ["POST", "/projects/p1/items"], ["PATCH", "/projects/p1/items/i1"], ["POST", "/projects/p1/items/i1/comments"], ["POST", "/docs"], ["POST", "/docs/d1/done"], ["DELETE", "/docs/d1"], ["POST", "/notifications/read-all"], ["POST", "/notifications/ev_1/read"], ["POST", "/trin"]]) {
      expect(prospectMay(m!, p!), `${m} ${p}`).toBe(true);
    }
  });

  // Trailing slashes don't matter, and a long run of them is trimmed in linear time
  it("ignores trailing slashes, however many", () => {
    expect(prospectMay("POST", "/projects//")).toBe(true);
    const started = Date.now();
    expect(prospectMay("POST", "/".repeat(100_000) + "x")).toBe(false);
    expect(Date.now() - started).toBeLessThan(500);
  });

  // Anything that invites, signs, approves, or touches money is refused
  it("lets a free account invite and manage its few people (routes/members.ts holds the limits)", () => {
    for (const [m, p] of [["POST", "/members/invite"], ["PATCH", "/members/u1"], ["POST", "/members/u1/resend"]]) expect(prospectMay(m!, p!), `${m} ${p}`).toBe(true);
  });

  it("lets a free account record its own approvals, initials and acceptance", () => {
    expect(prospectMay("POST", "/agreement/sign")).toBe(true);
    expect(prospectMay("PUT", "/agreement/choices")).toBe(true);
    for (const p of ["/projects/p1/items/i1/approve", "/projects/p1/items/i1/agree", "/projects/p1/items/i1/approve-change", "/projects/p1/items/i1/accept", "/projects/p1/handover/accept"]) expect(prospectMay("POST", p)).toBe(true);
  });

  it("refuses everything else", () => {
    for (const [m, p] of [["DELETE", "/members/u1"], ["POST", "/neon1/remove"], ["PUT", "/stages"], ["POST", "/projects/p1/proposals"], ["POST", "/projects/p1/quote"], ["POST", "/projects/p1/invoices"], ["POST", "/projects/p1/invoices/v1/pay"], ["POST", "/projects/p1/items/i1/comments/c1"], ["PATCH", "/projects"]]) {
      expect(prospectMay(m!, p!), `${m} ${p}`).toBe(false);
    }
  });

  // A path can't sneak past the anchors
  it("matches whole paths only", () => {
    expect(prospectMay("POST", "/projects/p1/items/i1/approve/x")).toBe(false);
    expect(prospectMay("POST", "/projectsx")).toBe(false);
    expect(prospectMay("POST", "/projects/")).toBe(true);
  });
});


describe("prospect files", () => {
  it("needs a listed type whose extension agrees", () => {
    expect(prospectFileAllowed("plan.pdf", "application/pdf")).toBe(true);
    expect(prospectFileAllowed("photo.JPG", "image/jpeg")).toBe(true);
    expect(prospectFileAllowed("photo.png", "image/jpeg")).toBe(false);
    expect(prospectFileAllowed("tool.exe", "application/octet-stream")).toBe(false);
    expect(prospectFileAllowed("archive.zip", "application/zip")).toBe(false);
    expect(prospectFileAllowed("page.html", "text/html")).toBe(false);
    expect(prospectFileAllowed("noextension", "application/pdf")).toBe(false);
    expect(prospectFileAllowed("macro.docm", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")).toBe(false);
  });
});


describe("prospect state", () => {
  it("reads the tenant's prospect field", () => {
    expect(isProspect({ prospect: undefined })).toBe(false);
    expect(isProspect({ prospect: { since: "2026-11-15T00:00:00Z", terms: "1.0" } })).toBe(true);
    expect(isSuspended({ prospect: { since: "2026-11-15T00:00:00Z", terms: "1.0", suspendedAt: "2026-11-16T00:00:00Z" } })).toBe(true);
    expect(formatProspectId(7)).toBe("NP-0007");
  });
});


describe("quietStep", () => {
  it("checks in at 7 and 14 quiet days, gives final notice at 21, deletes on day 30", async () => {
    const { quietStep } = await import("./prospect.ts");
    expect(quietStep(3, 0)).toBeUndefined();
    expect(quietStep(7, 0)).toBe("nudge");
    expect(quietStep(10, 1)).toBeUndefined();
    expect(quietStep(14, 1)).toBe("nudge");
    expect(quietStep(18, 2)).toBeUndefined();
    expect(quietStep(21, 2)).toBe("final");
    expect(quietStep(25, 2, 4)).toBeUndefined();
    expect(quietStep(30, 2, 9)).toBe("delete");
    // A pass missed for days still sends one email at a time, never a burst
    expect(quietStep(16, 0)).toBe("nudge");
  });
});


describe("free-account expiry", () => {
  const day = 24 * 60 * 60 * 1000;
  const t0 = Date.parse("2026-11-01T12:00:00Z");
  const iso = (d: number) => new Date(t0 + d * day).toISOString();

  it("keeps an account 30 days past the date shown, even when pressed early", async () => {
    const { prospectDeleteOn, prospectKeepUntil, prospectClock } = await import("./prospect.ts");
    const shown = prospectDeleteOn(iso(0));
    expect(shown).toBe(iso(30));
    // Pressed on day 2: the new date is day 60, not day 32
    const until = prospectKeepUntil(shown, new Date(t0 + 2 * day));
    expect(until).toBe(iso(60));
    expect(prospectDeleteOn(prospectClock(iso(2), until))).toBe(iso(60));
    // A real change later than the kept date's clock wins
    expect(prospectClock(iso(45), until)).toBe(iso(45));
  });

  it("never gives less than 30 days from the press", async () => {
    const { prospectKeepUntil } = await import("./prospect.ts");
    expect(prospectKeepUntil(iso(0), new Date(t0 + 5 * day))).toBe(iso(35));
  });

  it("adds an early pause back to the 30-day keep extension", async () => {
    const { quietClock, quietDeletionDue, quietStep } = await import("./prospect.ts");
    const p = { since: iso(0), terms: "x", keptAt: iso(1), keptUntil: iso(60) } as never as Parameters<typeof quietDeletionDue>[0];
    const pauses = [{ from: iso(2), to: iso(5) }];
    const clock = quietClock(p, iso(0), pauses, iso(60));

    expect(clock).toBe(iso(33));
    expect(quietStep((Date.parse(iso(51.1)) - Date.parse(clock)) / day, 2)).toBeUndefined();
    expect(quietStep((Date.parse(iso(54.1)) - Date.parse(clock)) / day, 2)).toBe("final");
    const warned = { ...p, notices: 2, warnedAt: iso(54.1) };
    expect(quietDeletionDue(warned, iso(0), new Date(t0 + 62.9 * day), pauses)).toBe(false);
    expect(quietDeletionDue(warned, iso(0), new Date(t0 + 63.2 * day), pauses)).toBe(true);
  });

  it("is due for quiet deletion only when nothing stops it", async () => {
    const { quietDeletionDue } = await import("./prospect.ts");
    const p = { since: iso(0), terms: "x", notices: 2, noticeAt: iso(21), warnedAt: iso(21) } as never as Parameters<typeof quietDeletionDue>[0];
    const at = new Date(t0 + 30.5 * day);
    expect(quietDeletionDue(p, iso(0), at)).toBe(true);
    expect(quietDeletionDue({ ...p, heldAt: iso(25) }, iso(0), at)).toBe(false);
    expect(quietDeletionDue({ ...p, suspendedAt: iso(25) }, iso(0), at)).toBe(false);
    expect(quietDeletionDue({ ...p, deletingAt: iso(30) }, iso(0), at)).toBe(false);
    // A change after the final notice
    expect(quietDeletionDue(p, iso(26), at)).toBe(false);
    // Not yet nine days after the final notice
    expect(quietDeletionDue(p, iso(0), new Date(t0 + 28 * day))).toBe(false);
  });
});


describe("normalizeLink", () => {
  it("makes typed addresses into full https links and refuses anything else", () => {
    expect(normalizeLink("kimbakery.com")).toBe("https://kimbakery.com/");
    expect(normalizeLink(" https://www.yelp.com/biz/kim-bakery ")).toBe("https://www.yelp.com/biz/kim-bakery");
    expect(normalizeLink("http://example.org/a?b=1")).toBe("http://example.org/a?b=1");
    for (const bad of ["", "kim bakery", "javascript:alert(1)", "ftp://x.com", "localhost", "https://user:pw@x.com", "data:text/html,hi"]) expect(normalizeLink(bad)).toBeUndefined();
  });
});


describe("free account seats", () => {
  const ed = { access: "editor" }, vw = { access: "viewer" }, ad = { access: "admin" };
  it("holds three who edit and five viewers", () => {
    expect(prospectSeatsRefusal([ad, ed], [ad, ed, ed])).toBeUndefined();
    expect(prospectSeatsRefusal([ad, ed, ed], [ad, ed, ed, ed])).toMatch(/room for 3 people who edit/);
    expect(prospectSeatsRefusal([ad, ed, ed], [ad, ed, ed, vw, vw, vw, vw, vw])).toBeUndefined();
    expect(prospectSeatsRefusal([ad, vw, vw, vw, vw, vw], [ad, vw, vw, vw, vw, vw, vw])).toMatch(/room for 5 viewers/);
  });
  it("never refuses a change that frees a seat", () => {
    expect(prospectSeatsRefusal([ad, ed, ed, ed, ed], [ad, ed, ed, ed])).toBeUndefined();
  });
});
