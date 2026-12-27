// apps/web/src/components/legal.test.ts - Every block of each policy in the corpus export shows on its
// legal page. blocks.json comes from the corpus's own HTML (scripts/legal.mjs), so a block the copy lost or
// the page can't draw fails here.


import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import blocks from "../legal/blocks.json";
import { Markdown } from "./Markdown.tsx";


// Words only: no tags, entities, or spacing, so the two renderers' markup doesn't matter
const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'" };
const words = (text: string) => text.replace(/&#?x?\w+;/g, (e) => ENTITIES[e] ?? e).replace(/\s+/g, "");


// A box is null until the corpus gives a page one
type Page = { box: { label: string; items: string[] } | null; text: string[] };


describe.each(Object.entries(blocks as Record<string, Page>))("%s", (file, { box, text }) => {
  const source = readFileSync(new URL(`../legal/${file}`, import.meta.url), "utf8");
  const html = renderToStaticMarkup(createElement(Markdown, { source }));
  const page = words(html.replace(/<[^>]+>/g, ""));

  it("draws every block of the export, in order", () => {
    let from = 0;
    const missing = text.filter((block) => {
      const at = page.indexOf(words(block), from);
      if (at >= 0) from = at + words(block).length;
      return at < 0;
    });
    expect(missing).toEqual([]);
  });

  it("draws the summary box, under its label, when the export has one", () => {
    if (!box) return;
    const drawn = words((/<blockquote class="md-summary">([\s\S]*?)<\/blockquote>/.exec(html)?.[1] ?? "").replace(/<[^>]+>/g, ""));
    for (const part of [box.label, ...box.items]) expect(drawn).toContain(words(part));
  });

  it("leaves no Markdown undrawn", () => {
    expect(page).not.toMatch(/```|\[!|!\[|\]\(|\*\*/);
  });
});
