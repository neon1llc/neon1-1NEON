// apps/api/src/mail.test.ts - The sender the walkthrough's pretend inbox shows is the one production mail
// really uses, so the two can't drift apart.


import { readFileSync } from "node:fs";
import { PROSPECT_FINAL_DAYS, PROSPECT_GRACE_DAYS, type Tenant } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { MAIL_FROM, SENDERS } from "./mail.ts";


describe("mail sender", () => {
  it("matches the production sender set in Terraform", () => {
    const tf = readFileSync(new URL("../../../infra/modules/mail/main.tf", import.meta.url), "utf8");
    const prod = readFileSync(new URL("../../../infra/envs/prod/main.tf", import.meta.url), "utf8");
    // The module sends as `<name> <noreply@domain>`; prod's mail domain is notify.neon1.tech
    expect(tf).toContain(`value       = "${MAIL_FROM.name} <noreply@\${var.domain}>"`);
    expect(prod).toContain(MAIL_FROM.address.split("@")[1]!);
  });
  it("sends Cognito's codes from the same name as the API's security notices", () => {
    const tf = readFileSync(new URL("../../../infra/modules/mail/main.tf", import.meta.url), "utf8");
    const prod = readFileSync(new URL("../../../infra/envs/prod/main.tf", import.meta.url), "utf8");
    const dev = readFileSync(new URL("../../../infra/envs/dev/main.tf", import.meta.url), "utf8");
    expect(tf).toContain(`value       = "${SENDERS.security.name} <${SENDERS.security.local}@\${var.domain}>"`);
    // Production sends its sign-in codes as "neon1 Security", like dev, while the API's own mail keeps its senders
    expect(prod).toContain("mail_from                      = module.mail.from_security\n");
    expect(prod).toContain("mail_from             = module.mail.from\n");
    // Dev marks the name and nothing else
    expect(dev).toContain(`security_from = "\\"[DEV] ${SENDERS.security.name}\\" <${SENDERS.security.local}@notify.\${var.domain}>"`);
  });
});


describe("sent-at line", () => {
  it("reads in the given zone with UTC beside it, flips with daylight saving, and defaults to New York", async () => {
    const { sentAt } = await import("./mail.ts");
    expect(sentAt(new Date("2026-01-15T17:00:00Z"), "America/Chicago")).toBe("Sent Jan 15, 2026, 11:00 AM CST (17:00 UTC)");
    expect(sentAt(new Date("2026-07-15T17:00:00Z"), "America/Chicago")).toBe("Sent Jul 15, 2026, 12:00 PM CDT (17:00 UTC)");
    expect(sentAt(new Date("2026-07-15T17:00:00Z"))).toBe("Sent Jul 15, 2026, 1:00 PM EDT (17:00 UTC)");
  });
});


describe("emails take the reader's zone", () => {
  it("security notices and recorded decisions show it in text and HTML; an ordinary notice shows none", async () => {
    const { noticeEmail, passkeyEmail, factorRemovedEmail } = await import("./emails.ts");
    const at = new Date("2026-07-15T13:25:00Z");
    const base = { orgName: "Harborline", trial: false, by: "Tomas", url: "https://x", at, zone: "Asia/Tokyo" };
    for (const m of [noticeEmail({ ...base, action: "decision.approved", summary: "FLOW-1: approved A1" }), passkeyEmail({ url: "https://x", at, zone: "Asia/Tokyo" }), factorRemovedEmail({ url: "https://x", what: "Your authenticator app", how: "removed", at, zone: "Asia/Tokyo" })]) {
      expect(m.text).toMatch(/When\s+Jul 15, 2026, 10:25 PM GMT\+9 \(13:25 UTC\)/);
      expect(m.html).toContain("Jul 15, 2026, 10:25 PM GMT+9 (13:25 UTC)");
    }
    // The mail app shows when an ordinary notice came
    const plain = noticeEmail({ ...base, action: "comment.created", summary: "x" });
    expect(plain.text).not.toMatch(/GMT\+9|\bWhen\b|\bSent\b/);
  });
  it("shows the owner's contact message with its one Sent row in neon1's zone", async () => {
    const { contactMail } = await import("./lib/contactmail.ts");
    const m = contactMail({ name: "D", email: "d@example.com", company: "", about: "Cloud", today: "x", better: "", timing: "", found: "", localTime: "", at: new Date("2026-07-15T13:25:00Z"), zone: "America/New_York" });
    expect(m.text).toMatch(/Sent\s+Jul 15, 2026, 9:25 AM EDT \(13:25 UTC\)/);
    expect(m.html.match(/>Sent<\/td>/g)).toHaveLength(1);
  });
});


describe("who mail is from", () => {
  it("names what the mail is: 1NEON for the portal and free accounts, Reach for a free account's important actions, neon1 Reach, Bugs, and Feedback for the site", async () => {
    const { fromHeader } = await import("./mail.ts");
    const d = "notify.neon1.tech";
    expect(fromHeader("portal", d)).toBe('"1NEON" <noreply@notify.neon1.tech>');
    expect(fromHeader("trial", d)).toBe('"1NEON" <trial@notify.neon1.tech>');
    expect(fromHeader("reach", d)).toBe('"1NEON Reach" <reach@notify.neon1.tech>');
    expect(fromHeader("requests", d)).toBe('"neon1 Reach" <requests@notify.neon1.tech>');
    expect(fromHeader("bugs", d)).toBe('"neon1 Bugs" <bugs@notify.neon1.tech>');
    expect(fromHeader("feedback", d)).toBe('"neon1 Feedback" <feedback@notify.neon1.tech>');
    expect(fromHeader("alerts", d)).toBe('"neon1 Alerts" <alerts@notify.neon1.tech>');
    expect(fromHeader("billing", d)).toBe('"1NEON Billing" <billing@notify.neon1.tech>');
    expect(fromHeader("security", d)).toBe('"neon1 Security" <security@notify.neon1.tech>');
  });
  it("puts [DEV] first in the sender's display name in dev", async () => {
    const { fromHeader } = await import("./mail.ts");
    expect(fromHeader("bugs", "notify.neon1.tech", true)).toBe('"[DEV] neon1 Bugs" <bugs@notify.neon1.tech>');
    expect(fromHeader("portal", "notify.neon1.tech", true)).toBe('"[DEV] 1NEON" <noreply@notify.neon1.tech>');
    expect(fromHeader("reach", "notify.neon1.tech", true)).toBe('"[DEV] 1NEON Reach" <reach@notify.neon1.tech>');
  });
});


describe("notice emails", () => {
  const base = { orgName: "Pradeep Test", trial: true, ref: "NP-0002", by: "Alotta Pickles", byEmail: "a@example.com", at: new Date("2026-11-19T22:45:00Z"), url: "https://x/ws" };

  it("leaves the record's edit count out of an approval's sentence", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const m = noticeEmail({ ...base, action: "decision.approved", summary: 'FLOW-1: approved 0041-r1-B "Solid" (version 2), signed by Raj' });
    expect(m.text).toContain('approved 0041-r1-B "Solid", signed by Raj');
    expect(`${m.subject} ${m.html} ${m.text}`).not.toContain("version 2");
  });

  it("says who did what in a short subject and a plain first sentence, with no placeholders like 'something changed'", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const m = noticeEmail({ ...base, action: "doc.uploaded", summary: 'Uploaded "plan.pdf"', operator: true, important: true });
    expect(m.subject).toBe("File uploaded: Pradeep Test (NP-0002)");
    expect(m.text).toContain('Alotta Pickles uploaded "plan.pdf"');
    // The sentence is the headline; the organization with its reference sits under it
    expect(m.html).toContain('dir="ltr"');
    expect(m.html).toContain("Alotta Pickles uploaded &#34;plan.pdf&#34;");
    expect(m.text.split("\n").slice(0, 2)).toEqual(['Alotta Pickles uploaded "plan.pdf"', "Pradeep Test (NP-0002)"]);
    expect(m.text).not.toMatch(/^(Who|Organization|Project|When)\s/m);
    expect(m.html).not.toMatch(/something (important )?changed/);
    expect(m.subject).not.toContain("plan.pdf");
  });

  it("titles the written notices to pay and of an ending, not 'Update'", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const pay = noticeEmail({ ...base, trial: false, orgName: "Harborline", action: "project.pay_notice", summary: "FLOW-1: Pay the overdue undisputed amount. If it stays unpaid, the affected work may pause from December 16, 2026", projectKey: "FLOW-1", projectUrl: "https://x/p/FLOW-1" });
    expect(pay.subject).toBe("Notice to pay: FLOW-1 · Harborline");
    const end = noticeEmail({ ...base, trial: false, orgName: "Harborline", action: "project.end_notice", summary: "FLOW-1: this project may end on or after January 6, 2027 unless the delay is resolved: the sample file", projectKey: "FLOW-1", projectUrl: "https://x/p/FLOW-1" });
    expect(end.subject).toBe("Notice of ending: FLOW-1 · Harborline");
  });

  it("puts the project and organization under the headline, not in rows", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const m = noticeEmail({ ...base, trial: false, orgName: "Harborline", action: "task.created", summary: 'FLOW-1: added task "Map the stock export"', projectKey: "FLOW-1", projectUrl: "https://x/p/FLOW-1" });
    expect(m.subject).toBe("Task added: FLOW-1 · Harborline");
    expect(m.text).toContain("FLOW-1 · Harborline");
    expect(m.text).toContain('Alotta Pickles added task "Map the stock export"');
  });

  it("picks the sender by what the change is: Reach for neon1's important alerts, Trial for other free-account changes, 1NEON for a client's", async () => {
    const { noticeEmail } = await import("./emails.ts");
    expect(noticeEmail({ ...base, action: "prospect.signedup", summary: "x signed up", operator: true, important: true }).as).toBe("reach");
    expect(noticeEmail({ ...base, action: "member.signedin", summary: "x signed in", operator: true, important: false }).as).toBe("trial");
    expect(noticeEmail({ ...base, action: "doc.uploaded", summary: "Uploaded y", operator: false, important: true }).as).toBe("trial");
    expect(noticeEmail({ ...base, trial: false, action: "doc.uploaded", summary: "Uploaded y", operator: false, important: true }).as).toBe("portal");
    // neon1's own copy of a client's change is an alert; an invoice or payment is billing, to the client
    expect(noticeEmail({ ...base, trial: false, action: "doc.uploaded", summary: "Uploaded y", operator: true, important: true }).as).toBe("alerts");
    expect(noticeEmail({ ...base, trial: false, action: "invoice.issued", summary: "issued", operator: false, important: true }).as).toBe("billing");
    expect(noticeEmail({ ...base, trial: false, action: "payment.failed", summary: "failed", operator: false, important: true }).as).toBe("billing");
  });

  it("lets neon1 reply to the person on a Reach alert, and nobody else", async () => {
    const { noticeEmail } = await import("./emails.ts");
    expect(noticeEmail({ ...base, action: "prospect.signedup", summary: "x signed up", operator: true, important: true }).replyTo).toBe("a@example.com");
    expect(noticeEmail({ ...base, action: "doc.uploaded", summary: "Uploaded y", operator: false, important: true }).replyTo).toBeUndefined();
    expect(noticeEmail({ ...base, by: "You", action: "prospect.signedup", summary: "x signed up", operator: true, important: true }).replyTo).toBeUndefined();
  });

  it("does not repeat security changes or reply instructions", async () => {
    const { passkeyEmail, factorRemovedEmail, requestEmail } = await import("./emails.ts");
    const passkey = passkeyEmail({ url: "https://x/me", what: "A passkey" });
    const removed = factorRemovedEmail({ url: "https://x/me", what: "Your authenticator app", how: "removed" });
    const request = requestEmail({ kind: "assessment", what: "a first read", note: "", who: "Dana", email: "dana@example.com", org: "Kim Dental", free: true, url: "https://x/o", at: new Date("2026-11-19T22:45:00Z") });
    expect(passkey.text).toContain("You can now use it to confirm admin actions.");
    expect(passkey.text).not.toContain("A passkey was just added");
    expect(passkey.text).not.toMatch(/Change\s+Added/);
    expect(removed.text).not.toContain("Your authenticator app was just removed");
    expect(removed.text).not.toMatch(/Change\s+Removed/);
    expect(removed.text.toLowerCase().match(/reply to this email/g)).toHaveLength(1);
    expect(request.text.toLowerCase().match(/reply to this email/g)).toHaveLength(1);
    expect(request.replyTo).toBe("dana@example.com");
  });

  it("escapes what people typed", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const m = noticeEmail({ ...base, orgName: "<b>Org</b>", action: "comment.created", summary: 'FLOW-1: <script>x</script> commented on "y"' });
    expect(m.html).not.toContain("<script>");
    expect(m.html).not.toContain("<b>Org</b>");
  });
});


describe("dev marking", () => {
  it("marks the sender name only, never the subject", async () => {
    const { SesMailer } = await import("./services.ts");
    const sent: { FromEmailAddress: string; Content: { Simple: { Subject: { Data: string } } } }[] = [];
    const mailer = new SesMailer("1NEON <noreply@notify.neon1.tech>", undefined, true) as unknown as { ses: { send: (c: { input: never }) => Promise<void> }; send: InstanceType<typeof SesMailer>["send"] };
    mailer.ses = { send: async (c) => void sent.push(c.input) };
    await mailer.send("pradeep@neon1.tech", "Call requested · Org", "t", "<p>h</p>", undefined, undefined, [], "reach");
    expect(sent[0]!.FromEmailAddress).toBe('"[DEV] 1NEON Reach" <reach@notify.neon1.tech>');
    expect(sent[0]!.Content.Simple.Subject.Data).toBe("Call requested · Org");
  });
});


describe("every email", () => {
  it("has a short subject with no dev tag, one action, a reason for arriving, and the same facts in text and HTML", async () => {
    const { samples } = await import("./scripts/mail-samples.ts");
    const all = samples();
    expect(all.length).toBeGreaterThanOrEqual(30);
    for (const m of all) {
      const at = `${m.name}: ${m.subject}`;
      expect(m.subject.length, at).toBeLessThanOrEqual(90);
      expect(m.subject, at).not.toContain("[DEV]");
      expect(m.subject, at).not.toMatch(/[\r\n]/);
      // Why it arrived, in both versions; a mail app that shows only text still says it
      // The reason closes both versions, under a rule
      expect(m.text, at).toMatch(/\n-{60}\n[^\n]+\n?[^]*$/);
      expect(m.html, at).toContain('class="muted rule" style="margin:0;padding-top:12px');
      expect(m.html, at).toContain('<html lang="en">');
      expect(m.html, at).toMatch(/<title>[^<]+<\/title>/);
      expect(m.html, at).toContain("prefers-color-scheme:dark");
      expect(m.html, at).toContain('name="color-scheme" content="light dark"');
      // The logo is HTML boxes that recolor with the text, with the image only for Outlook for Windows
      expect(m.html, at).toContain('class="mk"');
      // The wordmark as the site sets it: "neon" at 1.3x and weight 450, the "1" bold
      expect(m.html, at).toContain('font-size:1.3em;font-weight:450">neon</span><span style="font-weight:700">1</span>');
      expect(m.html, at).toContain(".mk{background:#6fe36f !important}");
      expect(m.html, at).toMatch(/\[data-ogsc\] \.muted\{color/);
      expect(m.html, at).toContain('<!--[if mso]><img src="https://neon1.tech/shared/mail/neon1-mark-v6-mid.png"');
      expect(m.html, at).not.toContain("invert(1)");
      // One primary action: a single button, and its address is in the text too
      const buttons = m.html.match(/class="btn" href="([^"]+)"/g) ?? [];
      // A code typed where it was asked for, and news with no page left to open, carry none
      if (/: Your neon1 code|You asked to delete|Organization deleted/.test(at)) { expect(buttons.length, at).toBe(0); continue; }
      expect(buttons.length, at).toBe(1);
      const href = /class="btn" href="([^"]+)"/.exec(m.html)![1]!.replace(/&#38;/g, "&").replace(/&#35;/g, "#").replace(/&#61;/g, "=").replace(/&#37;/g, "%");
      expect(m.text.replace(/\s/g, ""), at).toContain(href.replace(/&#\d+;/g, "").replace(/\s/g, "").slice(0, 20));
      // Nothing to scroll sideways at 320px: no fixed widths wider than a phone
      expect(m.html, at).not.toMatch(/(?<![-\w])width:\s*(?:[4-9]\d\d|\d{4,})px/);
      expect(m.html, at).not.toMatch(/<table[^>]*width="(?:[4-9]\d\d|\d{4,})"/);
      expect(m.html, at).not.toContain("<script");
    }
  });

  it("names its sender by what the email is, one name per kind; only a free account's mail shares the portal's name, from its own address", async () => {
    const { samples } = await import("./scripts/mail-samples.ts");
    const { SENDERS } = await import("./mail.ts");
    const used = new Set(samples().map((m) => m.as));
    for (const k of ["requests", "bugs", "feedback", "reach", "trial", "portal", "billing", "security", "alerts"] as const) expect(used.has(k), k).toBe(true);
    const { trial, ...others } = SENDERS;
    expect(trial.name).toBe(others.portal.name);
    expect(new Set(Object.values(others).map((x) => x.name)).size).toBe(Object.keys(others).length);
    expect(new Set(Object.values(SENDERS).map((x) => x.local)).size).toBe(Object.keys(SENDERS).length);
  });

  it("keeps what people typed out of subjects and escapes it in the body", async () => {
    const { contactMail, contactSubject } = await import("./lib/contactmail.ts");
    const m = { name: "<i>Tomas</i>", email: "d@example.com", company: "A & B", about: "Cloud", today: "<script>alert(1)</script> text", better: "", timing: "", found: "", localTime: "", at: new Date(), zone: "America/New_York" };
    const mail = contactMail(m);
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<i>Tomas</i>");
    expect(mail.html).toContain("&#60;script&#62;");
    expect(contactSubject(m)).not.toContain("alert");
    expect(contactSubject({ ...m, name: "x".repeat(200) }).length).toBeLessThanOrEqual(80);
  });

  it("stacks the facts table on a narrow phone and uses light text on dark in dark mode", async () => {
    const { factMail } = await import("@neon1llc/tokens/email/fact-mail");
    const m = factMail({ kicker: "k", title: "t", preheader: "p", facts: [{ k: "Who", v: "a" }], why: "w" });
    expect(m.html).toMatch(/@media \(max-width:480px\)\{[^]*\.k\{display:block/);
    expect(m.html).toMatch(/@media \(prefers-color-scheme:dark\)[^]*\.card\{background:#16241c/);
    // No fact label is below a 12px size, so a phone doesn't shrink it past reading
    const sizes = [...m.html.matchAll(/font:(?:\d{3} )?(\d+)px/g)].map((x) => Number(x[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  });

  it("lists a signup's details as facts instead of one long sentence", async () => {
    const { noticeEmail, prospectFacts } = await import("./emails.ts");
    const details = prospectFacts({ place: "Troy, NY", link: "https://kimdental.example", prospect: { kind: "other", kindOther: "A dental practice", found: "other", foundOther: "LinkedIn" } });
    const m = noticeEmail({ orgName: "Kim Dental", trial: true, ref: "NP-0002", by: "Tomas Greer", byEmail: "tomas@example.com", action: "prospect.signedup", summary: "Tomas Greer (tomas@example.com) signed up as Kim Dental (NP-0002), A dental practice, Troy, NY", url: "https://x/ws", operator: true, important: true, details });
    expect(m.subject).toBe("Free account created: Kim Dental (NP-0002)");
    expect(m.text).toMatch(/Email\s+tomas@example.com/);
    expect(m.text).toMatch(/Does\s+A dental practice/);
    expect(m.text).toMatch(/Where\s+Troy, NY/);
    expect(m.text).toMatch(/Link\s+https:\/\/kimdental\.example/);
    expect(m.text).toMatch(/Found neon1 via\s+LinkedIn/);
    expect(m.text).toContain("Tomas Greer created a free account\n");
    expect(m.text).not.toContain("signed up as");
  });

  it("says what changed when an edit recorded its changes", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const m = noticeEmail({ orgName: "Harborline", trial: false, by: "Tomas", action: "project.updated", summary: "FLOW-1: updated the project", projectKey: "FLOW-1", url: "https://x", changes: ["health At risk → On track"] });
    expect(m.text).toContain("Health: At risk → On track");
    expect(m.html).toContain("line-through");
    expect(m.text.split("\n")[0]).toBe("Tomas updated FLOW-1");
  });
});


describe("the free account's final notice", () => {
  it("says the closing date once, in the figure, and keeps the clock's mechanics out of the small print", async () => {
    expect(PROSPECT_FINAL_DAYS).toBe(21);
    expect(PROSPECT_GRACE_DAYS).toBe(9);
    const { quietEmail } = await import("./routes/prospects.ts");
    const m = quietEmail({ name: "Kim Dental" } as Tenant, "https://x/1NEON/", "final", "December 9, 2026", "https://x/1NEON/?signup=1");
    expect(m.text).toContain("December 9, 2026");
    expect(m.text).toContain("You have a free 1NEON account for Kim Dental.");
    expect(m.text).not.toMatch(/quiet weeks|nine days later/);
  });
});


describe("the mail layout's parts", () => {
  it("keeps Cognito's code mail under its 20,000 character limit, with the sentence code readers look for", async () => {
    const { signInCodeEmail, codeEmail } = await import("./emails.ts");
    const m = signInCodeEmail({ code: "{####}", portal: "https://dev.neon1.tech/1NEON/", at: new Date("2026-11-06T20:22:00Z") });
    expect(m.html.length).toBeLessThan(18_000);
    expect(m.html).toContain("{####}");
    expect(m.text).toContain("Your 1NEON sign-in code is {####}.");
    expect(m.html).toContain("Your 1NEON sign-in code is {####}. Works for a few minutes.");
    const other = codeEmail({ kind: "reset code", title: "Your reset code", says: "Your 1NEON reset code is", subject: "x", code: "{####}", portal: "https://x/" });
    expect(other.html.length).toBeLessThan(18_000);
  });

  it("reads an invoice's amount, number and date from the stored summary, and gives up when a part is missing", async () => {
    const { invoiceFacts, noticeEmail } = await import("./emails.ts");
    expect(invoiceFacts("invoice.issued", "FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026")).toEqual({ number: "INV-0007", amount: "$1,200.00", due: "December 4, 2026" });
    expect(invoiceFacts("invoice.issued", "FLOW-1: issued INV-0007 for $1,200.00, due Dec 4, 2026")?.due).toBe("December 4, 2026");
    expect(invoiceFacts("invoice.reminded", "FLOW-1: INV-0039-01 was due December 4, 2026, and $950.50 is still owed. Pay it")).toEqual({ number: "INV-0039-01", amount: "$950.50", due: "December 4, 2026" });
    expect(invoiceFacts("payment.failed", "FLOW-1: the bank payment of $1,200.00 on INV-0007 didn't go through. $700.00 is still owed")).toEqual({ number: "INV-0007", amount: "$700.00", bank: true });
    expect(invoiceFacts("payment.received", "FLOW-1: $400.00 received on INV-0007, $800.00 left")).toEqual({ number: "INV-0007", amount: "$400.00" });
    expect(invoiceFacts("invoice.issued", "FLOW-1: issued INV-0007")).toBeUndefined();
    expect(invoiceFacts("invoice.issued", "FLOW-1: issued a credit for $50.00, due December 4, 2026")).toBeUndefined();
    const base = { orgName: "Harborline", trial: false, by: "Pradeep", url: "https://x", important: true };
    const issued = noticeEmail({ ...base, action: "invoice.issued", summary: "FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026", projectKey: "FLOW-1" });
    expect(issued.text.split("\n").slice(0, 4)).toEqual(["Invoice INV-0007", "FLOW-1 · Harborline", "-".repeat(60), "$1,200.00, due December 4, 2026"]);
    const failed = noticeEmail({ ...base, action: "payment.failed", summary: "FLOW-1: the bank payment of $1,200.00 on INV-0007 didn't go through. $1,200.00 is still owed", projectKey: "FLOW-1" });
    expect(failed.text).toContain("The payment for INV-0007 failed");
    expect(failed.text).toContain("The bank payment didn't go through.");
    expect(failed.text).toContain("Pay another way:");
    // A credit is named for what it takes off, with nothing due
    const credit = noticeEmail({ ...base, action: "invoice.issued", summary: "FLOW-1: issued credit INV-0008 for $15.00 against INV-0007", projectKey: "FLOW-1" });
    expect(credit.subject).toContain("Credit issued");
    expect(credit.text.split("\n").slice(0, 4)).toEqual(["Credit INV-0008", "FLOW-1 · Harborline", "-".repeat(60), "$15.00, comes off INV-0007"]);
    expect(credit.text).not.toMatch(/\bdue\b/i);
    // An invoice that charges itself says so to everyone, or someone who can't see the card would pay it twice
    const { hideMethod } = await import("@1neon/domain");
    for (const method of ["Visa •••• 4242", "Bank of America, N.A. bank account •••• 6789", "First Snow Bank bank account •••• 6789"]) {
      const says = `FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026. ${method} is charged that day unless you choose to pay another way`;
      for (const [summary, name] of [[says, method], [hideMethod(says), "a saved card or bank account"]] as const) {
        const auto = noticeEmail({ ...base, action: "invoice.issued", summary, projectKey: "FLOW-1" }).text;
        expect(auto).toContain(`harged to ${name} on December 4, 2026`);
        expect(auto).toContain("To pay another way, choose it on the invoice before December 4, 2026.");
      }
      expect(invoiceFacts("invoice.issued", hideMethod(`FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026. Charged to ${method} now`))?.charge).toBe("a saved card or bank account");
    }
    // Without the numbers it is the general notice
    const bare = noticeEmail({ ...base, action: "invoice.issued", summary: "FLOW-1: issued INV-0007", projectKey: "FLOW-1" });
    expect(bare.text).toContain("Pradeep issued INV-0007");
  });

  it("reads a change string as a key, what it was, and what it is, and shows an odd one whole", async () => {
    const { parseChange } = await import("./emails.ts");
    expect(parseChange("health At risk → On track")).toEqual({ k: "Health", from: "At risk", to: "On track" });
    expect(parseChange("next step Review the export → Send the sample file")).toEqual({ k: "Next step", from: "Review the export", to: "Send the sample file" });
    expect(parseChange("target date Nov 3, 2026 → Nov 10, 2026")).toEqual({ k: "Target date", from: "Nov 3, 2026", to: "Nov 10, 2026" });
    expect(parseChange("due none → Nov 10, 2026")).toEqual({ k: "Due", from: "none", to: "Nov 10, 2026" });
    expect(parseChange('name "Old" → "New"')).toEqual({ k: "Name", from: "Old", to: "New" });
    expect(parseChange("archived")).toEqual({ text: "Archived" });
    expect(parseChange("Listen → Discover")).toEqual({ text: "Listen → Discover" });
  });

  it("puts a comment's own words first, capped at 600 characters, and leaves them out when there are none", async () => {
    const { noticeEmail, quoteOf } = await import("./emails.ts");
    const base = { orgName: "Harborline", trial: false, by: "Tomas", action: "comment.created", summary: 'FLOW-1: Tomas commented on "Stock export format"', projectKey: "FLOW-1", url: "https://x" };
    const m = noticeEmail({ ...base, itemTitle: "Stock export format", quote: "Can the file carry the <b>SKU</b>?" });
    expect(m.text.split("\n").slice(0, 2)).toEqual(["Tomas commented", "Stock export format · FLOW-1"]);
    expect(m.html).toContain("Can the file carry the &#60;b&#62;SKU&#60;/b&#62;?");
    expect(m.html).toContain("Reply in 1NEON");
    expect(m.html.indexOf("Can the file")).toBeLessThan(m.html.indexOf('class="btn"'));
    expect(noticeEmail(base).html).not.toContain('class="quote');
    const cut = quoteOf("word ".repeat(300));
    expect(cut.length).toBeLessThanOrEqual(601);
    expect(cut.endsWith("…")).toBe(true);
  });

  it("draws every kind of figure, escapes what is in it, and says each in plain text", async () => {
    const { factMail } = await import("@neon1llc/tokens/email/fact-mail");
    const mail = (figure: Parameters<typeof factMail>[0]["figure"]) => factMail({ kicker: "k", title: "t", preheader: "p", figure, facts: [], why: "w" });
    const amount = mail({ kind: "amount", value: "$1,200.00", note: "Was due <b>x</b>", tone: "warn" });
    expect(amount.html).toContain("font:700 34px/1.15");
    expect(amount.html).toContain("tabular-nums");
    expect(amount.html).toContain('class="warn"');
    expect(amount.html).not.toContain("<b>x</b>");
    expect(mail({ kind: "date", value: "December 9, 2026" }).html).toContain("font:700 26px/1.15");
    const bar = mail({ kind: "progress", done: 4, of: 6, note: "4 of 6 parts written" });
    expect(bar.html.match(/class="segon"/g)).toHaveLength(4);
    expect(bar.html.match(/class="segoff"/g)).toHaveLength(2);
    expect(bar.text).toContain("4 of 6 parts written");
    const changes = mail({ kind: "changes", rows: [{ k: "Health", from: "At risk", to: "On track" }, { text: "Archived" }] });
    expect(changes.html).toContain("line-through");
    expect(changes.html).toContain('class="dotok"');
    expect(changes.html).toContain('class="dotrisk"');
    expect(changes.text).toContain("Health: At risk → On track");
    const list = mail({ kind: "list", rows: [{ tag: "Added", v: "Nightly <i>sync</i>" }, { tag: "Removed", v: "Old", struck: true }] });
    expect(list.html).not.toContain("<i>sync</i>");
    expect(list.html).toContain('class="pill muted"');
    expect(list.text).toContain("Added: Nightly <i>sync</i>");
  });

  it("lists a quote's options with a price on each row, one option or several, and an option without numbers shows none", async () => {
    const { optionsEmail } = await import("./lib/optionsmail.ts");
    const mk = (...fields: (object | undefined)[]) => optionsEmail({ org: "H", projectKey: "FLOW-1", proposal: "Quote 0041-r1", after: fields.map((f, i) => ({ id: `o${i}`, title: `Option ${i}`, version: 1, ...(f ? { fields: f } : {}) })) as never, named: true, quick: true, url: "https://x", settingsUrl: "https://x/me" });
    const fixed = mk({ pricing: "fixed", cost: "$1,700 fixed" });
    expect(fixed.text).toContain("Option 0. $1,700 fixed");
    expect(fixed.html).not.toContain("font:700 34px/1.15");
    expect(fixed.text).not.toContain("Total");
    expect(mk({ pricing: "estimate", rateCents: 15000, hoursLow: 20, hoursHigh: 24 }).text).toContain("Option 0. $3,000 to $3,600 estimate");
    const several = mk({ pricing: "fixed", cost: "$1,700 fixed" }, { pricing: "estimate", rateCents: 15000, hoursLow: 20, hoursHigh: 24 });
    expect(several.text).toContain("Option 0. $1,700 fixed");
    expect(several.text).toContain("Option 1. $3,000 to $3,600 estimate");
    expect(mk({ cost: "depends on seats" }).text).not.toContain("$");
    expect(mk().text).not.toContain("$");
    expect(mk().subject).toBe("Quote to review: FLOW-1");
  });

  it("never breaks a project key at its hyphen in the headline, the line under it, or the small print, and leaves the plain text alone", async () => {
    const { factMail } = await import("@neon1llc/tokens/email/fact-mail");
    const m = factMail({ kicker: "k", title: "Dana Kim created KD-1", sub: "KD-1 · Kim Dental", preheader: "p", facts: [], why: "You're on FLOW-12 in 1NEON." });
    const keys = m.html.match(/<span style="white-space:nowrap">[A-Z]+-\d+<\/span>/g) ?? [];
    expect(keys).toEqual(expect.arrayContaining(['<span style="white-space:nowrap">KD-1</span>', '<span style="white-space:nowrap">FLOW-12</span>']));
    expect(keys.length).toBe(3);
    expect(m.text).toContain("Dana Kim created KD-1");
    expect(m.text).not.toContain("nowrap");
  });

  it("sets the headline left to right, so a right-to-left name reads in order, and keeps what someone wrote on auto", async () => {
    const { messageMail } = await import("./lib/messagemail.ts");
    const m = messageMail({ by: "ليلى حسن", org: "H", projectKey: "FLOW-1", projectName: "Stock", body: "مرحبا", url: "https://x" });
    expect(m.html).toMatch(/<h1 [^>]*dir="ltr"[^>]*>ليلى حسن wrote/);
    expect(m.html).not.toMatch(/<h1[^>]*><bdi>/);
    expect(m.html).toContain('class="quote ink" dir="auto"');
  });

  it("shows the sender's local time as a plain time and place, and only when it differs from the Sent time", async () => {
    const { localTimeOf } = await import("./lib/contactmail.ts");
    const at = new Date("2026-11-19T22:45:00Z");
    expect(localTimeOf(at, "America/Los_Angeles")).toBe("2:45 PM in Los Angeles");
    expect(localTimeOf(at, "America/Argentina/Buenos_Aires")).toBe("7:45 PM in Buenos Aires");
    expect(localTimeOf(at, "Asia/Tokyo")).toBe("Nov 20, 7:45 AM in Tokyo");
    // The same clock as neon1's, or a zone that is not one: nothing to add
    expect(localTimeOf(at, "America/Toronto")).toBe("");
    expect(localTimeOf(at, "America/New_York")).toBe("");
    expect(localTimeOf(at, "Mars/Olympus")).toBe("");
    expect(localTimeOf(at, undefined)).toBe("");
  });

  it("puts a kept account's new closing date up as the figure, a new project's key under the headline, and a file's name in the headline", async () => {
    const { noticeEmail } = await import("./emails.ts");
    const base = { orgName: "Kim Dental", trial: true, ref: "NP-0002", by: "Dana Kim", url: "https://x", important: false };
    const kept = noticeEmail({ ...base, action: "prospect.kept", summary: "Kim Dental was kept 30 more days, until January 18, 2027", until: "January 18, 2027" });
    expect(kept.text.split("\n").slice(0, 3)).toEqual(["Kim Dental was kept 30 more days", "-".repeat(60), "January 18, 2027, the new closing date"]);
    const made = noticeEmail({ ...base, action: "project.created", summary: "Created KD-1 Billing sheet to system", projectKey: "KD-1" });
    expect(made.text.split("\n").slice(0, 2)).toEqual(["Dana Kim created Billing sheet to system", "KD-1 · Kim Dental"]);
    const file = noticeEmail({ ...base, action: "doc.uploaded", summary: `Uploaded "${"x".repeat(100)}.csv"` });
    expect(file.text.split("\n")[0]).toContain("Dana Kim uploaded");
    expect(file.html).not.toContain('class="ink" style="margin:0 0 16px');
  });

  it("names the cause of a chat flag in the headline", async () => {
    const { chatFlagMail } = await import("./lib/chatmail.ts");
    const f = (reason: string) => chatFlagMail({ name: "Dana Kim", org: "Kim Dental", free: true, reason, body: "hi", url: "https://x" });
    expect(f("Reported by Tomas Greer").text.split("\n")[0]).toBe("Dana Kim's message was reported");
    expect(f("Flagged: obscenity, link").text.split("\n")[0]).toBe("Dana Kim's message was flagged");
    expect(f("Muted automatically for 24 hours: three refused messages").text.split("\n")[0]).toBe("Dana Kim was muted automatically");
    expect(f("Reported by Tomas Greer").html).not.toContain("From Dana Kim");
  });
});
