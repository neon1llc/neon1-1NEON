// apps/web/src/components/page-file.test.ts - A page saved to Files reads back as it was written: checklist
// boxes survive the trip to Markdown and back, a list's empty last lines leave no stray bullets, and
// the small print under a file never starts or ends on a bare dot.


import type { JSONContent } from "@tiptap/react";
import { describe, expect, it } from "vitest";
import { dots } from "../lib/dots.ts";
import { toMarkdown } from "../lib/pagemd.ts";
import { parseBlocks } from "./Markdown.tsx";


const para = (t: string): JSONContent => ({ type: "paragraph", content: t ? [{ type: "text", text: t }] : [] });
const task = (t: string, checked = false): JSONContent => ({ type: "taskItem", attrs: { checked }, content: [para(t)] });


describe("a page as a Markdown file", () => {
  it("keeps checklist boxes through export and the reader", () => {
    const doc: JSONContent = { type: "doc", content: [{ type: "taskList", content: [task("Count the stock", true), task("Order labels")] }] };
    const md = toMarkdown(doc);
    expect(md).toBe("- [x] Count the stock\n- [ ] Order labels\n\n");
    const [list] = parseBlocks(md);
    expect(list).toMatchObject({ kind: "list", items: ["Count the stock", "Order labels"], checks: [true, false] });
  });

  it("drops empty last items of any list, and a list left with none", () => {
    const doc: JSONContent = { type: "doc", content: [
      { type: "taskList", content: [task("One"), task(""), task("")] },
      { type: "bulletList", content: [{ type: "listItem", content: [para("")] }] },
      para("After"),
    ] };
    expect(toMarkdown(doc)).toBe("- [ ] One\n\n\nAfter\n\n");
  });

  it("leaves a middle blank item alone", () => {
    const doc: JSONContent = { type: "doc", content: [{ type: "taskList", content: [task("A"), task(""), task("B")] }] };
    expect(toMarkdown(doc)).toBe("- [ ] A\n- [ ] \n- [ ] B\n\n");
  });

  it("reads plain lists as lists, without boxes", () => {
    expect(parseBlocks("- one\n- two")[0]).toEqual({ kind: "list", ordered: false, items: ["one", "two"], at: 0 });
  });
});


describe("dots", () => {
  it("joins what is there and never leaves a stray dot", () => {
    expect(dots("Project level", "", "4 KB", undefined, false, "  ")).toBe("Project level · 4 KB");
    expect(dots("", undefined)).toBe("");
    expect(dots("Empty", "2m ago", "In Files")).toBe("Empty · 2m ago · In Files");
  });
});
