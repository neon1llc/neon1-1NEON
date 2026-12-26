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


describe.each(Object.entries(blocks))("%s", (file, expected) => {
  const source = readFileSync(new URL(`../legal/${file}`, import.meta.url), "utf8");
  const page = words(renderToStaticMarkup(createElement(Markdown, { source })).replace(/<[^>]+>/g, ""));

  it("draws every block of the export, in order", () => {
    let from = 0;
    const missing = expected.filter((block) => {
      const at = page.indexOf(words(block), from);
      if (at >= 0) from = at + words(block).length;
      return at < 0;
    });
    expect(missing).toEqual([]);
  });

  it("leaves no Markdown undrawn", () => {
    expect(page).not.toMatch(/```|\[!|!\[|\]\(|\*\*/);
  });
});
