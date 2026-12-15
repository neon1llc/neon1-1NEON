// apps/web/src/lib/pagemd.ts - A page's content as Markdown, for download and for its file in Files.
// Pure, so tests and the editor's lazy chunk share it.


import type { JSONContent } from "@tiptap/react";
import { ITEM_NODE } from "./pageline.ts";


/** A page's content as Markdown, for download and saving to Files */
export function toMarkdown(node: JSONContent, depth = 0): string {
  const inline = (n: JSONContent): string => (n.content ?? []).map((c) => {
    if (c.type === "hardBreak") return "  \n";
    if (c.type === ITEM_NODE) return String(c.attrs?.title ?? "");
    let t = c.text ?? "";
    for (const m of c.marks ?? []) {
      if (m.type === "bold") t = `**${t}**`;
      else if (m.type === "italic") t = `*${t}*`;
      else if (m.type === "code") t = `\`${t}\``;
      else if (m.type === "strike") t = `~~${t}~~`;
      else if (m.type === "link") t = `[${t}](${String(m.attrs?.href ?? "")})`;
    }
    return t;
  }).join("");
  const pad = "  ".repeat(depth);
  const kept = (n: JSONContent) => {
    // A list's empty last lines (a checklist left with a blank box) don't leave "- [ ]" lines behind
    const items = [...(n.content ?? [])];
    const blank = (it: JSONContent) => { const [f, ...r] = it.content ?? []; return !r.length && !(f ? inline(f).trim() : ""); };
    while (items.length && blank(items[items.length - 1]!)) items.pop();
    return items;
  };
  const rows = (n: JSONContent, mark: (i: number, c: JSONContent) => string) => kept(n).map((item, i) => {
    const [first, ...rest] = item.content ?? [];
    return `${pad}${mark(i, item)}${first ? inline(first) : ""}\n${rest.map((r) => toMarkdown({ type: "doc", content: [r] }, depth + 1)).join("")}`;
  }).join("");
  return (node.content ?? []).map((n) => {
    switch (n.type) {
      case "heading": return `${"#".repeat(Number(n.attrs?.level ?? 2))} ${inline(n)}\n\n`;
      case "paragraph": return depth ? `${pad}${inline(n)}\n` : `${inline(n)}\n\n`;
      case "bulletList": return rows(n, () => "- ") + (depth ? "" : "\n");
      case "orderedList": return rows(n, (i) => `${i + 1}. `) + (depth ? "" : "\n");
      case "taskList": return rows(n, (_i, c) => (c.attrs?.checked ? "- [x] " : "- [ ] ")) + (depth ? "" : "\n");
      case "blockquote": return toMarkdown(n).trim().split("\n").map((l) => `> ${l}`).join("\n") + "\n\n";
      case "codeBlock": return `\`\`\`\n${inline(n)}\n\`\`\`\n\n`;
      case "horizontalRule": return "---\n\n";
      default: return inline(n);
    }
  }).join("");
}
