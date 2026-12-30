// apps/web/src/lib/pageline.ts - Which words of a page "Make a to-do" takes (components/page-items.tsx):
// the selection, else the whole line the cursor is on, without a checklist's box. Kept apart from the
// editor's components so it tests without a browser.


import type { EditorState } from "@tiptap/pm/state";


/** An item named in a page: its ID, and its title when it was placed, for copies made without the app */
export const ITEM_NODE = "itemRef";

/** What a press of "Make a to-do" would turn into one: the selection, else the line the cursor is on */
export function lineToTake({ state }: { state: EditorState }): { from: number; to: number; text: string } | undefined {
  const { from, to, empty, $from } = state.selection;
  const range = empty ? { from: $from.start(), to: $from.end() } : { from, to };
  // A selection that already holds a chip, or spans blocks, stays as it is
  let chip = false;
  state.doc.nodesBetween(range.from, range.to, (n) => { if (n.type.name === ITEM_NODE) chip = true; });
  if (chip || (!empty && !$from.sameParent(state.selection.$to))) return undefined;
  const text = state.doc.textBetween(range.from, range.to, " ").replace(/\s+/g, " ").trim().replace(/^\[[ x]\]\s*/i, "");
  return text ? { ...range, text: text.slice(0, 160) } : undefined;
}

/** A `#` being typed for an item: the words after it, up to the cursor, and where the `#` sits */
export function mentionAt({ state }: { state: EditorState }): { from: number; to: number; query: string } | undefined {
  const { empty, $from } = state.selection;
  if (!empty || !$from.parent.isTextblock) return undefined;
  const before = $from.parent.textBetween(0, $from.parentOffset, undefined, "￼");
  const m = /(?:^|\s)#([^\s#￼]{0,40})$/.exec(before);
  if (!m) return undefined;
  const query = m[1] ?? "";
  return { from: $from.pos - query.length - 1, to: $from.pos, query };
}

/** One top-level block of a page as plain lines: a heading, a paragraph, or a list (a line for each entry) */
export interface Block { heading: boolean; lines: string[] }

/**
 * A project's brief from its page: the first section (its heading, then the lines up to the next heading),
 * or the lines before the first heading, at most three. Nothing when the page is empty or the brief only
 * repeats the project's own sentence
 */
export function briefOf(blocks: Block[], summary = ""): { head?: string; lines: string[] } | undefined {
  const filled = blocks.map((b) => ({ ...b, lines: b.lines.map((l) => l.trim()).filter(Boolean) })).filter((b) => b.lines.length);
  if (!filled.length) return undefined;
  const head = filled[0]!.heading ? filled[0]!.lines.join(" ") : undefined;
  const rest = filled.slice(head ? 1 : 0);
  const until = rest.findIndex((b) => b.heading);
  const section = (until < 0 ? rest : rest.slice(0, until)).flatMap((b) => b.lines);
  const lines = section.slice(0, 3);
  if (!head && !lines.length) return undefined;
  const plain = (x: string) => x.toLowerCase().replace(/\W+/g, " ").trim();
  if (summary && plain(summary).includes(plain([head, ...lines].filter(Boolean).join(" ")))) return undefined;
  return { head, lines };
}
