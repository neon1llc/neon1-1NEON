// apps/web/src/components/markdown.tsx - A small Markdown renderer for the legal pages: headings,
// paragraphs, lists, tables, bold, italics, code, and links. It builds React elements, never HTML
// strings, so nothing is injected.


import { ScrollX } from "./scroll-x.tsx";
import { ownSite } from "../lib/site.ts";
import { OutLink } from "@neon1llc/portal/out-link";
import { Fragment, type ReactNode } from "react";


/** Text with a search's words marked; the pattern has one capture group, so matches land at odd places */
export function marked(text: string, mark?: RegExp): ReactNode {
  if (!mark) return text;
  return text.split(mark).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}


/** Inline formatting inside one line of text */
function inline(text: string, key = 0, mark?: RegExp): ReactNode[] {
  const out: ReactNode[] = [];
  // Order matters: code first (its contents stay literal), then links, bold, italics
  const re = /(`[^`]+`)|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(<Fragment key={`${key}-t${last}`}>{marked(text.slice(last, m.index), mark)}</Fragment>);
    const k = `${key}-${m.index}`;
    if (m[1]) out.push(<code key={k}>{m[1].slice(1, -1)}</code>);
    // Only plain web, mail, and same-site links; anything else renders as text
    else if (m[2] && m[3]) {
      // Web, mail, and phone destinations leave 1NEON; same-origin site paths stay in the current tab
      const allowed = /^(https:|mailto:|tel:|\/|#)/i.test(m[3]);
      if (!allowed) {
        out.push(<Fragment key={k}>{marked(m[2], mark)}</Fragment>);
        last = m.index + m[0].length;
        continue;
      }
      const href = ownSite(m[3]);
      const leaves = /^(https?:|mailto:|tel:)/i.test(href);
      out.push(leaves ? <OutLink key={k} href={href}>{marked(m[2], mark)}</OutLink> : <a key={k} href={href}>{marked(m[2], mark)}</a>);
    }
    else if (m[4]) out.push(<b key={k}>{inline(m[4], key + 1, mark)}</b>);
    else if (m[5]) out.push(<em key={k}>{inline(m[5], key + 1, mark)}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={`${key}-t${last}`}>{marked(text.slice(last), mark)}</Fragment>);
  return out;
}


// Split a table row into trimmed cells, ignoring the outer pipes
const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());


/** One block of a document, before rendering */
export type Block =
  | { kind: "heading"; level: 1 | 2 | 3; text: string; at: number }
  | { kind: "list"; ordered: boolean; items: string[]; checks?: (boolean | undefined)[]; at: number }
  | { kind: "table"; head: string[]; rows: string[][]; at: number }
  | { kind: "quote"; summary?: boolean; title?: string; body: string; at: number }
  | { kind: "para"; lines: string[]; at: number };


// A line that starts a block of its own kind (heading, list item, table row, or quote)
const STARTS_BLOCK = /^(#{1,3}\s|\s*([-*]|\d+\.)\s|\s*\||>)/;


// A heading's anchor, as the corpus renderer names it, so the corpus's #links land
const slug = (text: string) => text.toLowerCase().replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");


/**
 * Split a document into blocks. Every pass of the loop consumes at least one line: anything that
 * doesn't complete a heading, list, or table (a lone "|row|", a stray pipe) becomes a plain
 * paragraph, so no input can hold the loop at one line
 */
export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i]!;
    // Blank lines only separate blocks
    if (!line.trim()) {
      i++;
      continue;
    }
    // Headings: levels one to three
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      blocks.push({ kind: "heading", level: h[1]!.length as 1 | 2 | 3, text: h[2]!, at: i });
      i++;
      continue;
    }
    // Quotes: consecutive "> " lines; "> [!note] Title" opens a callout, "> [!summary] Label" the summary box
    if (line.startsWith(">")) {
      const at = i;
      const inner: string[] = [];
      while (i < lines.length && lines[i]!.startsWith(">")) inner.push(lines[i++]!.replace(/^> ?/, ""));
      const call = /^\[!(summary|note|tip|important|warning|caution|example)\]\s*(.*)$/i.exec(inner[0] ?? "");
      if (call) inner.shift();
      const title = call ? call[2] || call[1]![0]!.toUpperCase() + call[1]!.slice(1).toLowerCase() : undefined;
      blocks.push({ kind: "quote", ...(call?.[1] === "summary" ? { summary: true } : {}), ...(title ? { title } : {}), body: inner.join("\n"), at });
      continue;
    }
    // Lists: consecutive "- " or "1. " lines
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const at = i;
      const items: string[] = [];
      // "- [ ] " and "- [x] " lines are checklist items: the box is kept apart from the words
      const checks: (boolean | undefined)[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]!)) {
        const text = lines[i++]!.replace(/^\s*([-*]|\d+\.)\s+/, "");
        const box = /^\[([ xX])\](?:\s+|$)/.exec(text);
        checks.push(box ? box[1] !== " " : undefined);
        items.push(box ? text.slice(box[0].length) : text);
      }
      blocks.push({ kind: "list", ordered: /^\s*\d+\./.test(line), items, ...(checks.some((c) => c !== undefined) ? { checks } : {}), at });
      continue;
    }
    // Tables: a header row, a separator row, then body rows
    if (line.trim().startsWith("|") && /^\s*\|?\s*-{3}/.test(lines[i + 1] ?? "")) {
      const at = i;
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.trim().startsWith("|")) rows.push(cells(lines[i++]!));
      blocks.push({ kind: "table", head, rows, at });
      continue;
    }
    // Paragraphs: this line always, then following plain lines
    const at = i;
    const para = [lines[i++]!];
    while (i < lines.length && lines[i]!.trim() && !STARTS_BLOCK.test(lines[i]!)) para.push(lines[i++]!);
    blocks.push({ kind: "para", lines: para, at });
  }
  return blocks;
}


/** Render a Markdown document as blocks; level one headings use the page title style */
export function Markdown({ source, mark }: { source: string; mark?: RegExp }) {
  return (
    <>
      {parseBlocks(source).map((b) => {
        const i = b.at;
        if (b.kind === "heading") {
          const Tag = b.level === 1 ? "h1" : b.level === 2 ? "h2" : "h3";
          return <Tag key={i} id={slug(b.text)} className={b.level === 1 ? "page-title" : "section-h"}>{inline(b.text, i, mark)}</Tag>;
        }
        if (b.kind === "list") {
          // A checklist keeps its boxes, read-only here (a page's own editor is where they change)
          const items = b.items.map((t, j) => {
            const done = b.checks?.[j];
            return done === undefined
              ? <li key={j}>{inline(t, i * 100 + j, mark)}</li>
              : <li key={j} className="task" data-checked={done}><input type="checkbox" checked={done} disabled aria-label={done ? "Done" : "Not done"} /><span>{inline(t, i * 100 + j, mark)}</span></li>;
          });
          return b.ordered ? <ol key={`l${i}`}>{items}</ol> : <ul key={`l${i}`} className={b.checks ? "tasks" : undefined}>{items}</ul>;
        }
        if (b.kind === "table") {
          return (
            <ScrollX key={`t${i}`} label={`Table: ${b.head.join(", ")}`}>
              <table className="md-table">
                <thead><tr>{b.head.map((c, j) => <th key={j}>{inline(c, j, mark)}</th>)}</tr></thead>
                <tbody>{b.rows.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j}>{inline(c, ri * 100 + j, mark)}</td>)}</tr>)}</tbody>
              </table>
            </ScrollX>
          );
        }
        if (b.kind === "quote") {
          return (
            <blockquote key={`q${i}`} className={b.summary ? "md-summary" : "md-quote"}>
              {b.title && <p><b>{inline(b.title, i, mark)}</b></p>}
              <Markdown source={b.body} mark={mark} />
            </blockquote>
          );
        }
        return <p key={`p${i}`}>{b.lines.map((p, j) => <Fragment key={j}>{j > 0 && <br />}{inline(p, i * 10 + j, mark)}</Fragment>)}</p>;
      })}
    </>
  );
}


/** Plain text that may hold "- " lists (a proposal option's scope): lists draw as lists, anything else stays as written */
export function Listed({ text }: { text: string }) {
  return /^\s*[-*] \S/m.test(text) ? <Markdown source={text} /> : <>{text}</>;
}
