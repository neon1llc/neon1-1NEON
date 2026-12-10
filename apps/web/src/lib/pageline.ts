// apps/web/src/lib/pageline.ts - Which words of a page "Make a to-do" takes (components/PageItems.tsx):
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

/**
 * A project's brief from its page's plain text (the page list's preview): the first line as a heading when
 * it reads like one (short, no closing stop), then up to three lines. Nothing when the page is empty or the
 * text only repeats the project's own sentence
 */
export function briefOf(text: string, summary = ""): { head?: string; lines: string[] } | undefined {
  const all = text.split(/\n+/).map((l) => l.replace(/^\[[ x]\]\s*/i, "").trim()).filter(Boolean);
  if (!all.length) return undefined;
  const looksHead = all[0]!.length <= 60 && !/[.!?:,;]$/.test(all[0]!) && all.length > 1;
  const head = looksHead ? all[0] : undefined;
  const lines = all.slice(looksHead ? 1 : 0, (looksHead ? 1 : 0) + 3);
  const plain = (s: string) => s.toLowerCase().replace(/\W+/g, " ").trim();
  if (summary && plain(summary).includes(plain([head, ...lines].filter(Boolean).join(" ")))) return undefined;
  // The preview stops at 240 characters; a line it cut says so
  if (text.length >= 240 && lines.at(-1) === all.at(-1)) lines[lines.length - 1] += "…";
  return { head, lines };
}
