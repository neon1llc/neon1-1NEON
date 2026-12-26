// apps/web/src/lib/neo.ts - A reply's text (Trin's answers) turned into safe pieces: paragraphs, lists, bold, and
// links that stay inside 1NEON or go to neon1's two addresses.


// --- Reply text -------------------------------------------------------------------------

/** One piece of a line: plain text, bold text, or a link (inside 1NEON, or one of neon1's two addresses) */
export type Piece = { text: string; bold?: boolean } | { text: string; href: string; inside: boolean };
/** A list: its items, and under any of them a list of its own */
export type List = { kind: "ul" | "ol"; items: Piece[][]; under?: (List | undefined)[] };
/** One block: a paragraph, or a bulleted or numbered list */
export type Block = { kind: "p"; lines: Piece[][] } | List;

// The only links a reply may carry: inside 1NEON, neon1's knowledge center, and neon1's two addresses
const SAFE = /^(\/1NEON\/[A-Za-z0-9/_#?=&.%-]*|https:\/\/neon1\.tech\/knowledge\/[A-Za-z0-9/_#?=&.%-]*|mailto:(hello|security)@neon1\.tech)$/;
const INLINE = /\[([^\]]{1,200})\]\(([^)\s]{1,400})\)|\*\*([^*]{1,300})\*\*/g;

/** A line's pieces: links stay only when safe, otherwise their label stays as text */
export function pieces(line: string): Piece[] {
  const out: Piece[] = [];
  let last = 0;
  for (const m of line.matchAll(INLINE)) {
    if (m.index > last) out.push({ text: line.slice(last, m.index) });
    if (m[3] !== undefined) out.push({ text: m[3], bold: true });
    else if (SAFE.test(m[2]!)) out.push({ text: m[1]!, href: m[2]!, inside: m[2]!.startsWith("/1NEON/") });
    else out.push({ text: m[1]! });
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last) });
  return out;
}

/** Blank lines split blocks; runs of "- " or "1. " lines become lists, and indented ones lists within them */
export function blocks(text: string): Block[] {
  const out: Block[] = [];
  for (const chunk of text.trim().split(/\n\s*\n/)) {
    let cur: Block | undefined;
    // The lists open at each depth of indent, outermost first
    let open: { indent: number; list: List }[] = [];
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      const bullet = /^[-*•]\s+(.*)$/.exec(line);
      const num = /^\d{1,2}[.)]\s+(.*)$/.exec(line);
      const kind = bullet ? "ul" : num ? "ol" : "p";
      const body = pieces(bullet?.[1] ?? num?.[1] ?? line);
      if (kind === "p") {
        open = [];
        if (cur?.kind === "p") cur.lines.push(body);
        else out.push((cur = { kind, lines: [body] }));
        continue;
      }
      const indent = /^[ \t]*/.exec(raw)![0].replace(/\t/g, "  ").length;
      while (open.length > 1 && indent < open[open.length - 1]!.indent) open.pop();
      const top = open[open.length - 1];
      // Two or more spaces deeper than the list above, to three levels: a list under its last item
      if (top && indent >= top.indent + 2 && open.length < 3) {
        // An item may already have a list under it (an outdent landed between two depths): join it
        const at = top.list.items.length - 1;
        const have = top.list.under?.[at];
        const list: List = have ?? { kind, items: [] };
        list.items.push(body);
        (top.list.under ??= [])[at] = list;
        open.push({ indent, list });
      } else if (top && (top.list.kind === kind || open.length > 1)) top.list.items.push(body);
      else {
        // The first list of the block, or a change of kind at the top: a new block
        const list: List = { kind, items: [body] };
        out.push((cur = list));
        open = [{ indent, list }];
      }
    }
  }
  return out;
}
