// apps/web/src/lib/docx.ts - A proposal revision as a Word document, and reading a proposal's ID back
// out of a marked-up copy. Both load their libraries only when used (docx, MIT; JSZip, MIT or GPLv3).
// The ID travels in three places a markup keeps: the file name, a custom document property
// (neon1-proposal-id), and the header on every page.


import { dateIn } from "@1neon/domain/src/timing.ts";
import { atEnd, discoveryOf, findProposalRef, hoursRange, hoursText, noteHead, paymentPlan, priceMeaning, priceOf, proposalFileName, proposalRef, type ProposalFields, type ProposalSnapshot } from "@1neon/domain";
import type { StatusReport } from "./statusReport.ts";
import type { Closeout, CloseoutLine } from "./closeout.ts";
import { bindNumbers, closeoutClosing, daysFrom, distance, doneHead, figure, readerDate, runIn, standingOf, statusClosing, unpricedLine, usd, waitingCount } from "./reportText.ts";


// The fictional-sample line, on screen and on every printed page of a Demo proposal
export const FICTIONAL = "Fictional sample: a made-up business and illustrative figures, to show what a real proposal looks like. Not an offer.";

// The property name a markup carries the proposal's ID under
export const ID_PROPERTY = "neon1-proposal-id";

// A long date, the way the letter writes it
const longDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** What one acceptance block says, when the revision was decided */
export interface Acceptance { name: string; email?: string; code: string; title: string; at: string; conditions?: string; initials?: string; signature?: { typedName: string; hash: string } }


/**
 * One piece of a proposal document, in reading order. The Word file is built from these, and a
 * marked-up copy is compared against them, so both read the same words. `opt` names the option a
 * piece belongs to (its code) and `field` what it says, so a change to it can be traced to the
 * option field it came from
 */
export type Block =
  | { t: "title" | "para" | "bar" | "sub" | "bullet"; text: string; opt?: string; field?: string; italics?: boolean; color?: string; size?: number }
  | { t: "head"; code: string; title: string; recommended: boolean; opt: string; field: "title" }
  | { t: "table"; rows: string[][]; opt?: string };

/** Everything one revision says, as blocks */
export function proposalBlocks(p: Pick<ProposalFields, "number" | "rev" | "issuedAt" | "checkBy" | "note">, s: ProposalSnapshot, opts: { accepted?: Acceptance; fictional?: string } = {}): Block[] {
  const ref = proposalRef(p.number, p.rev);
  const out: Block[] = [];
  const para = (text: string, o: { opt?: string; field?: string; italics?: boolean; color?: string; size?: number } = {}) => out.push({ t: "para", text, ...o });
  const bullet = (text: string, opt?: string) => out.push({ t: "bullet", text, opt });
  const sub = (text: string, opt?: string) => out.push({ t: "sub", text, opt });
  const bar = (text: string) => out.push({ t: "bar", text });
  const table = (rows: string[][], opt?: string) => out.push({ t: "table", rows, opt });
  // Body text as written: blank lines split paragraphs, "- " lines are bullets, "Label:" lines are subheads
  const body = (text: string, opt?: string) => text.replace(/\r\n?/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).forEach((b) => {
    const lines = b.split("\n");
    if (/^[^-].{0,40}:$/.test(lines[0]!)) out.push({ t: "sub", text: lines.shift()!.slice(0, -1), opt, field: opt ? "body" : undefined });
    if (lines.length && lines.every((l) => l.startsWith("- "))) lines.forEach((l) => out.push({ t: "bullet", text: l.slice(2), opt, field: opt ? "body" : undefined }));
    else if (lines.length) out.push({ t: "para", text: lines.join(" "), opt, field: opt ? "body" : undefined });
  });

  out.push({ t: "title", text: `${s.orgName}: ${s.project.name}` });
  para(`Proposal ${ref} · Issued ${longDate(p.issuedAt)} · Prices checked ${longDate(p.issuedAt)}. Recheck after ${longDate(p.checkBy)}`, { color: "59625C" });
  if (opts.fictional) para(opts.fictional, { italics: true, color: "8A5A00" });
  if (p.note) para(`${noteHead(p.rev)}: ${p.note}`, { italics: true });
  table([
    ["Prepared for", s.preparedFor ? `${s.preparedFor.name}${s.preparedFor.title ? `, ${s.preparedFor.title}` : ""}` : s.orgName, "Prepared by", "neon1 LLC"],
    ["Organization", s.orgName, "Proposal", ref],
    ["Contact", s.preparedFor?.email ?? "—", "Wanted by", s.project.targetDate ? longDate(s.project.targetDate) : "—"],
  ]);

  if (s.project.summary || s.requests.length || s.learned.length) bar("Discovery");
  const { today, learned } = discoveryOf(s);
  if (s.project.summary) { sub("What it is"); para(s.project.summary); }
  if (today) { sub("How it works today"); para(today); }
  if (s.requests.length) { sub("What you asked for"); s.requests.forEach((r) => bullet(r.body ? `${r.title}. ${r.body}` : r.title)); }
  if (learned.length) { sub("What we learned"); learned.forEach((q) => bullet(`${runIn(q.title)} ${q.body}`)); }

  if (s.project.outcome || s.measures.length || s.requirements.length) bar("Objectives");
  if (s.project.outcome) { sub("The result"); para(s.project.outcome); }
  if (s.measures.length) { sub("How we'll know it worked"); s.measures.forEach((m) => bullet(m)); }
  if (s.requirements.length) { sub("Requirements"); s.requirements.forEach((r) => bullet(`${r.title} (${r.priority === "must" ? "must have" : r.priority === "could" ? "nice to have" : "should have"})`)); }

  if (s.constraints.length) { bar("Constraints and assumptions"); s.constraints.forEach((c) => bullet(c.body ? `${c.title}. ${c.body}` : c.title)); }

  bar("Options");
  for (const o of s.options) {
    const f = o.fields;
    const opt = o.code;
    out.push({ t: "head", code: o.code, title: o.title, recommended: f.recommended, opt, field: "title" });
    if (o.adds) para(`Adds to: ${o.adds}, which stays in force. This price is on top of it.`, { opt, field: "adds" });
    body(o.body, opt);
    if (f.result) para(`Target result: ${f.result}`, { opt, field: "result" });
    para([f.hours && `neon1's time: ${f.hours}`, f.timeline && `Timeline: ${f.timeline}`, f.cost && `Price: ${f.cost}`, f.outsideCosts && `Paid directly by you: ${f.outsideCosts}`].filter(Boolean).join(" · "), { size: 18, opt, field: "meta" });
    if (f.why) para(`${f.recommended ? "Why neon1 recommends it" : "When to pick it"}: ${f.why}`, { opt, field: "why" });
    // The price, opened up: what kind it is, the work behind the hours, and when it's paid
    const price = priceOf(f);
    if (price) {
      sub("How the price adds up", opt);
      para(priceMeaning(price, !opts.fictional), { opt, field: "meaning" });
      const basis = f.basis ?? [];
      if (basis.length) table([["Work", "Expected"], ...basis.map((b) => [b.work, hoursText(b.hours)]), [`Total${price.kind === "estimate" && price.hoursLow !== price.hoursHigh ? `, within a range of ${hoursRange(price)}` : ""}`, hoursText(basis.reduce((n, b) => n + b.hours, 0))]], opt);
      para(`When you pay: ${paymentPlan(price).join("; ")}.`, { opt, field: "pay" });
    }
    if (f.purchases.length) { sub("Expected purchases", opt); table([["Item", "Estimate", "Bought by", "Why"], ...f.purchases.map((x) => [x.example ? `${x.name} (${x.example})` : x.name, x.estimate || "—", x.buyer === "neon1" ? "neon1, paid back at cost" : "You", x.why || ""])], opt); }
  }

  bar("Costs");
  table([["Option", "neon1's time", "Timeline", "Price", "Paid directly by you"], ...s.options.map((o) => [`${o.code} ${o.title}`, o.fields.hours || "—", o.fields.timeline || "—", o.fields.cost || "—", o.fields.outsideCosts || "None"])]);
  para("Prices are for the work described. A fixed price is the whole price for that work. An estimate is billed for the hours worked" + (opts.fictional ? "" : ", at the rate shown") + ", and never above its high end unless you approve a change first. Accounts and subscriptions are in your name and billed to you directly. Items to buy are bought by you unless you agree, with your initials, that neon1 buys them. Those are paid back at cost, with the receipt.", { size: 18 });

  bar("Comments and agreement");
  bullet(`Prices were checked on ${longDate(p.issuedAt)}. After ${longDate(p.checkBy)}, ask neon1 to refresh them before choosing. Refreshing issues the next revision.`);
  bullet("Choosing an option accepts its scope and price. Work begins under our service agreement, signed once before any paid work.");
  bullet("Neither of us adds work or cost without a written change, which becomes the next revision.");
  bullet("To suggest changes, edit this document (in Word, Google Docs, or Pages) and upload it to the project's Files. neon1 sees what you changed and answers with the next revision.");
  if (opts.accepted) {
    const a = opts.accepted;
    sub("Accepted in 1NEON");
    para(`${a.name}${a.email ? ` (${a.email})` : ""} approved ${a.code}, ${a.title}, on ${longDate(a.at)}.${a.initials ? ` Initialed ${a.initials} for items neon1 buys, paid back at cost.` : ""}${a.signature ? ` Signed electronically as ${a.signature.typedName}; fingerprint ${a.signature.hash.slice(0, 16)}.` : ""}`);
    if (a.conditions) para(`Conditions: ${a.conditions}`);
  } else {
    para(`I, ____________________________ (print name), choose option ${s.options.map((o) => o.code).join(" / ")} for ${atEnd(s.orgName)}`);
    para("Signature ____________________________ Date ______________");
  }
  return out;
}

/** The blocks as the paragraphs a word processor keeps: one per paragraph, one per table cell, with
 * an option's heading as its code, two spaces, its title, and "(recommended)" when it is */
export function blockParagraphs(blocks: Block[]): { text: string; opt?: string; field?: string }[] {
  return blocks.flatMap((b) => {
    if (b.t === "table") return b.rows.flat().map((text) => ({ text, opt: b.opt }));
    if (b.t === "head") return [{ text: `${b.code}  ${b.title}${b.recommended ? "  (recommended)" : ""}`, opt: b.opt, field: "title" }];
    return [{ text: b.t === "bar" ? ` ${b.text.toUpperCase()} ` : b.text, opt: b.opt, field: b.field }];
  });
}


// The one green and the inks of the printed sheet (styles/sheet.css), as Word writes them
const GREEN = "246F38", INK = "1B1F1C", MUTED = "59625C", RULE = "CFD7D1", MONO = "Consolas";

/** A written number: a price, a count, or hours, as a table column of them should line up at the right */
const NUMBER = /^[-+]?\$?\d[\d,]*(\.\d+)?( (to|-) \$?\d[\d,]*(\.\d+)?)?( (hours?|days?|weeks?))?$/;

/**
 * The pieces every Word file is built from, so the proposal, the status report, and the closeout record look alike: the title in
 * bold 26pt, ink heads, green labels set in a mono face, open tables (a green rule under the column names, hairlines between rows,
 * numbers at the right), and a header and footer on every page. Loaded with the docx library only when a file is built
 */
async function wordKit() {
  const d = await import("docx");
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Header, Footer, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, PageNumber, TabStopType } = d;
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const hair = { style: BorderStyle.SINGLE, size: 4, color: RULE };
  const rule = { style: BorderStyle.SINGLE, size: 8, color: GREEN };
  const run = (text: string, o: { bold?: boolean; color?: string; size?: number; italics?: boolean; font?: string } = {}) => new TextRun({ text, ...o });
  const kit = {
    d,
    run,
    title: (text: string) => new Paragraph({ heading: HeadingLevel.TITLE, spacing: { after: 100 }, children: [run(bindNumbers(text), { bold: true, size: 52, color: INK })] }),
    /** A small green label in the mono: the kind, who it is for */
    label: (text: string) => new Paragraph({ spacing: { after: 60 }, children: [run(text, { color: GREEN, size: 16, font: MONO })] }),
    /** The muted line under the title */
    line: (text: string) => new Paragraph({ spacing: { after: 160 }, children: [run(text, { color: MUTED, size: 20 })] }),
    /** A part's head in ink; `shown` is the text as the file keeps it (a proposal's heads stay as a marked-up copy is compared by them) */
    head: (shown: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 320, after: 100 }, children: [run(shown, { bold: true, color: INK, size: 26 })] }),
    sub: (text: string) => new Paragraph({ keepNext: true, spacing: { before: 140, after: 60 }, children: [run(text, { bold: true, color: INK, size: 22 })] }),
    para: (text: string, o: { size?: number; color?: string; italics?: boolean; bold?: boolean } = {}) => new Paragraph({ spacing: { after: 120 }, children: [run(text, o)] }),
    bullet: (text: string) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(text)] }),
    /** An open table: rows of text, the first row the column names; a column of numbers aligns right */
    table: (rows: string[][], o: { numeric?: boolean[] } = {}) => {
      const numeric = o.numeric ?? (rows[0] ?? []).map((_c, i) => rows.length > 1 && rows.slice(1).every((r) => !r[i] || r[i] === "—" || NUMBER.test(r[i]!.trim())) && rows.slice(1).some((r) => NUMBER.test((r[i] ?? "").trim())));
      return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: hair, insideVertical: none },
        rows: rows.map((r, i) => new TableRow({ cantSplit: true, tableHeader: i === 0, children: r.map((c, j) => new TableCell({
          borders: { top: none, left: none, right: none, bottom: i === 0 ? rule : hair },
          margins: { top: 50, bottom: 50, left: j === 0 ? 0 : 80, right: j === r.length - 1 ? 0 : 80 },
          children: c.split("\n").map((t, k) => new Paragraph({ alignment: numeric[j] ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [run(t, i === 0 ? { bold: true, color: GREEN, size: 18 } : { size: k ? 16 : 18, color: k ? MUTED : undefined })] })),
        })) })),
      });
    },
    /** The file: a header (the kind and its ID, which a marked-up copy is recognized by), a footer with the slogan and the page, and the body */
    file: (o: { creator?: string; title: string; description: string; header: string; footer: string; fictional?: string; properties?: { name: string; value: string }[]; children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] }) => new Document({
      creator: "neon1",
      title: o.title,
      description: o.description,
      customProperties: o.properties,
      styles: { default: { document: { run: { font: "Calibri", size: 21 } } } },
      sections: [{
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [run(o.header, { size: 16, color: GREEN, font: MONO })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({
          tabStops: [{ type: TabStopType.CENTER, position: 4680 }, { type: TabStopType.RIGHT, position: 9360 }],
          children: [run(`${o.footer}${o.fictional ? ` · ${o.fictional}` : ""}`, { size: 14, color: MUTED, font: MONO }), run("\t1 is glad to be of service.\tPage ", { size: 14, color: GREEN, italics: true }), new TextRun({ children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES], size: 14, color: MUTED, font: MONO })],
        })] }) },
        children: o.children,
      }],
    }),
    /** Hands the file to the browser as a download */
    save: async (doc: InstanceType<typeof Document>, name: string) => {
      const url = URL.createObjectURL(await Packer.toBlob(doc));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    },
  };
  return kit;
}


/** Build the .docx for one issued revision and hand it to the browser as a download */
export async function downloadDocx(p: Pick<ProposalFields, "number" | "rev" | "issuedAt" | "checkBy" | "note">, s: ProposalSnapshot, slug: string, opts: { accepted?: Acceptance; fictional?: string } = {}) {
  const k = await wordKit();
  const { Paragraph } = k.d;
  const ref = proposalRef(p.number, p.rev);
  // Each block as Word draws it
  const children = proposalBlocks(p, s, opts).map((b) => {
    switch (b.t) {
      case "title": return k.title(b.text);
      case "para": return k.para(b.text, { size: b.size, color: b.color, italics: b.italics });
      // The words stay what blockParagraphs expects (uppercase, padded), so a marked-up copy of an earlier file still compares
      case "bar": return k.head(` ${b.text.toUpperCase()} `);
      case "sub": return k.sub(b.text);
      case "bullet": return k.bullet(b.text);
      case "head": return new Paragraph({ heading: k.d.HeadingLevel.HEADING_3, keepNext: true, spacing: { before: 240, after: 80 }, children: [k.run(`${b.code}  `, { color: GREEN, size: 18, font: MONO }), k.run(b.title, { bold: true, size: 24, color: INK }), k.run(b.recommended ? "  (recommended)" : "", { color: GREEN, size: 18, font: MONO })] });
      case "table": return k.table(b.rows);
    }
  });
  const doc = k.file({ title: `Proposal ${ref}`, description: `${s.orgName}: ${s.project.name}`, properties: [{ name: ID_PROPERTY, value: ref }], header: `neon1 · Proposal ${ref}`, footer: `Proposal ${ref}`, fictional: opts.fictional ? "Fictional sample" : undefined, children });
  await k.save(doc, proposalFileName(slug, p.number, p.rev, "docx"));
}


/** Build and download the report shown on the status report page: the same parts in the same order, and the ones with nothing in them left out */
export async function downloadStatusReportDocx(report: StatusReport, orgName: string, today = new Date().toISOString().slice(0, 10)) {
  const k = await wordKit();
  const { needs, project } = report;
  const count = waitingCount(needs);
  const day = (iso?: string) => (iso ? readerDate(iso) : undefined);
  const standing = standingOf(report, (iso) => readerDate(iso, "long"));
  const children: Parameters<typeof k.file>[0]["children"] = [
    k.label("Status report"),
    k.label(`For ${orgName}`),
    k.title(project.name),
    k.line(`${project.key} · As of ${longDate(today)}`),
    k.table([
      [standing.label, "Phase", ...(project.targetDate ? ["Target date"] : []), "Waiting on you"],
      [[standing.value, standing.note].filter(Boolean).join("\n"), `${project.phase}\n${project.stage}, ${project.daysInStage} ${project.daysInStage === 1 ? "day" : "days"}`, ...(project.targetDate ? [`${longDate(project.targetDate)}${report.over ? "" : `\n${distance(daysFrom(today, project.targetDate))}`}`] : []), String(count)],
    ], { numeric: [false, false, false, false] }),
    ...(project.summary ? [k.para(project.summary)] : []),
    ...(project.outcome ? [k.para(`Done when: ${project.outcome}`)] : []),
    k.head("Needed from you"),
    ...(count || needs.waitingOnYou ? [
      ...(needs.waitingOnYou ? [k.para(needs.waitingOnYou)] : []),
      ...needs.invoices.map((i) => k.bullet(`${i.title}: ${i.amount}, due ${day(i.dueDate)} (${i.state})`)),
      ...needs.options.map((t) => k.bullet(`Choose an option: ${t}`)),
      ...needs.files.map((t) => k.bullet(`Send: ${t}`)),
      ...needs.signoffs.map((t) => k.bullet(t)),
      ...needs.changes.map((t) => k.bullet(`Approve the change: ${t}`)),
      ...needs.purchases.map((t) => k.bullet(`Initial approval: ${t}`)),
    ] : [k.para("Nothing is waiting on you.")]),
  ];
  const part = (title: string, rows: string[]) => { if (rows.length) children.push(k.head(title), ...rows.map((r) => k.bullet(r))); };
  if (report.latestUpdate) part("Latest update", [`${report.latestUpdate.title}${report.latestUpdate.at ? ` · ${day(report.latestUpdate.at)}` : ""}`, ...(report.latestUpdate.body ? [report.latestUpdate.body] : [])]);
  part(doneHead(report), report.done.map((row) => [row.title, day(row.doneAt), row.owner].filter(Boolean).join(" · ")));
  part("Past due", report.pastDue.map((row) => [row.title, `was due ${day(row.dueDate)}`, row.owner, "no new date yet"].filter(Boolean).join(" · ")));
  part("Next up", report.next.map((row) => [row.title, day(row.dueDate), row.owner].filter(Boolean).join(" · ")));
  part("Blocked work", report.blocked.map((row) => row.title));
  part("Risks", report.risks.map((row) => `${row.rating}: ${row.title}. ${row.mitigation}`));
  part("Open changes", report.changes.map((row) => row.title));
  if (report.measures.length) children.push(k.head("Measures"), k.table([["Measure", "Started", "Now", "Target"], ...report.measures.map((m) => [m.title, figure(m.baseline, m.unit), figure(m.latest, m.unit), figure(m.target, m.unit)])], { numeric: [false, true, true, true] }));
  if (report.budget) children.push(k.head("Hours and approved price"), k.para(budgetLine(report.budget)), ...(report.budget.kind === "estimate" && report.budget.burn?.line ? [k.para(`${report.budget.burn.line}.`, { color: MUTED })] : []));
  const closing = statusClosing(report);
  if (closing) children.push(k.para(closing, { color: MUTED }));
  const doc = k.file({ title: `${project.key} status report`, description: `${orgName}: ${project.name}`, header: `neon1 · Status report ${project.key}`, footer: `Status report ${project.key}`, children });
  await k.save(doc, `${project.key.toLowerCase()}-status-${today}.docx`);
}


/** Approved price and actuals in one line for the Word report */
export function budgetLine(budget: NonNullable<StatusReport["budget"]>) {
  const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
  return budget.kind === "estimate"
    ? `${budget.loggedHours} hours logged of ${budget.highHours}; ${budget.lowHours} to ${budget.highHours} hours approved. Earned ${usd(budget.earnedCents)} of ${usd(budget.highCents)} high end.${budget.finalCents === budget.earnedCents ? "" : ` With changes and credits, ${usd(budget.finalCents)}.`}`
    : `${budget.loggedHours} hours logged. Approved price ${usd(budget.totalCents)}; ${usd(budget.invoicedCents)} invoiced and ${usd(budget.paidCents)} paid.${budget.unpriced ? ` ${unpricedLine(budget.unpriced)}.` : ""}`;
}


/** A measure in one line: where it started, where it is, and its target */
export function measureLine(measure: StatusReport["measures"][number]) {
  return `${measure.title}: ${figure(measure.baseline, measure.unit)} → ${figure(measure.latest, measure.unit)} · target ${figure(measure.target, measure.unit)}`;
}


/** Build and download the closeout record shown on its page, part for part, the empty ones folded into one closing line */
export async function downloadCloseoutDocx(record: Closeout, orgName: string, timeZone?: string, today = dateIn(new Date().toISOString(), timeZone)) {
  const k = await wordKit();
  // The same day the page shows for each date
  const day = (iso?: string) => (iso ? readerDate(iso) : undefined);
  const line = (row: CloseoutLine) => [row.title, [row.by, day(row.at)].filter(Boolean).join(", "), row.note].filter(Boolean).join(" · ");
  const steps = record.accepted.length + record.notAccepted.length;
  const budget = record.budget;
  const price = budget && usd(budget.finalCents);
  const children: Parameters<typeof k.file>[0]["children"] = [
    k.label("Closeout record"),
    k.label(`For ${orgName}`),
    k.title(record.project.name),
    k.line(`${record.project.key} · Record of ${longDate(today)}`),
    k.table([
      ["Handed over", ...(steps > 0 ? ["Accepted"] : []), ...(record.ended ? ["Ended"] : []), ...(price ? [record.priceLabel] : [])],
      [record.handover ? readerDate(record.handover.at, "long") : "Not yet", ...(steps > 0 ? [`${record.accepted.length} of ${steps}\nhandover steps`] : []), ...(record.ended ? [readerDate(record.ended.at, "long")] : []), ...(price ? [[price, ...record.priceNotes].join("\n")] : [])],
    ], { numeric: [false, false, false, false] }),
    ...(record.project.summary ? [k.para(record.project.summary)] : []),
    ...(record.project.outcome ? [k.para(`Done when: ${record.project.outcome}`)] : []),
    ...(record.handover?.note ? [k.para(`Handover: ${record.handover.note}`)] : []),
  ];
  const part = (title: string, rows: string[]) => { if (rows.length) children.push(k.head(title), ...rows.map((r) => k.bullet(r))); };
  part("What was agreed", record.decisions.map(line));
  part("Approved changes", record.changes.map(line));
  part("Accepted", [...record.accepted.map(line), ...(record.acceptedNote ? [record.acceptedNote] : []), ...record.notAccepted.map((title) => `Not yet accepted: ${title}`)]);
  if (record.measures.length) children.push(k.head("Results"), k.table([["Measure", "Started", "Now", "Target"], ...record.measures.map((m) => [m.title, figure(m.baseline, m.unit), figure(m.latest, m.unit), figure(m.target, m.unit)])], { numeric: [false, true, true, true] }));
  part("Still open", record.open.map(line));
  part("Care from here", record.care.map(line));
  part("Files", record.files.map((file) => `${file.name} · ${file.phase}`));
  part("What we learned", record.lessons.map(line));
  const closing = closeoutClosing(record);
  if (closing) children.push(k.para(closing, { color: MUTED }));
  const doc = k.file({ title: `${record.project.key} closeout record`, description: `${orgName}: ${record.project.name}`, header: `neon1 · Closeout record ${record.project.key}`, footer: `Closeout record ${record.project.key}`, children });
  await k.save(doc, `${record.project.key.toLowerCase()}-closeout-${today}.docx`);
}


/** The paragraphs of a Word file's body, in order: each paragraph's text (tabs as spaces), table
 * cells included, page headers and footers left out. Empty paragraphs are skipped */
export async function docxParagraphs(data: ArrayBuffer): Promise<string[]> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(data);
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) return [];
  const out: string[] = [];
  // Each <w:p>…</w:p>: its runs' text (<w:t>), tabs and breaks as spaces
  for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g)) {
    const text = m[0].replace(/<w:(tab|br|cr)\b[^>]*\/>/g, " ").replace(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<[^>]+>/g, (_x, t: string | undefined) => t ?? "");
    const clean = decode(text).replace(/\s+/g, " ").trim();
    if (clean) out.push(clean);
  }
  return out;
}

// XML entities back to characters
const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_x, n: string) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_x, n: string) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, "&");


/**
 * Which proposal revision an uploaded file is a markup of, if any: the file name first, then the
 * Word file's custom property, then its page header. Undefined for anything that isn't one
 */
export async function proposalRefOf(file: File): Promise<{ number: number; rev: number } | undefined> {
  const byName = findProposalRef(file.name);
  if (byName) return byName;
  if (!/\.docx$/i.test(file.name)) return undefined;
  try {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const custom = await zip.file("docProps/custom.xml")?.async("string");
    const prop = custom && new RegExp(`name="${ID_PROPERTY}"[^>]*>\\s*<vt:lpwstr>([^<]+)<`).exec(custom)?.[1];
    if (prop && findProposalRef(prop)) return findProposalRef(prop);
    for (const name of Object.keys(zip.files).filter((n) => /^word\/header\d*\.xml$/.test(n))) {
      const text = (await zip.file(name)!.async("string")).replace(/<[^>]+>/g, "");
      if (findProposalRef(text)) return findProposalRef(text);
    }
  } catch {
    // Not a readable Word file: treat it as an ordinary file
  }
  return undefined;
}
