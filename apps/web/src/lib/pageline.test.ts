// apps/web/src/lib/pageline.test.ts - "Make a to-do" takes the selected words, else the cursor's line
// (a checklist line without its box), and leaves alone a line that already names an item or a selection
// across lines.


import { getSchema, Node } from "@tiptap/core";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { ITEM_NODE, briefOf, lineToTake, mentionAt } from "./pageline.ts";


const Chip = Node.create({ name: ITEM_NODE, group: "inline", inline: true, atom: true, addAttributes: () => ({ id: { default: "" }, title: { default: "" } }) });
const schema = getSchema([StarterKit, TaskList, TaskItem, Chip]);
const p = (...content: unknown[]) => ({ type: "paragraph", content });
const t = (text: string) => ({ type: "text", text });
const doc = schema.nodeFromJSON({ type: "doc", content: [
  p(t("Call with Tank: order badges for the new hires")),
  { type: "taskList", content: [{ type: "taskItem", attrs: { checked: false }, content: [p(t("Book the safety course"))] }] },
  p(t("Done: "), { type: ITEM_NODE, attrs: { id: "i1", title: "Dispatch logins" } }),
  p(),
] });
// Positions: the text of block n starts after its opening tokens; find them by searching the text
const at = (needle: string) => {
  let found = -1;
  doc.descendants((n, pos) => { if (found < 0 && n.isText && n.text!.includes(needle)) found = pos + n.text!.indexOf(needle); });
  return found;
};
const state = (from: number, to = from) => ({ state: EditorState.create({ doc, selection: TextSelection.create(doc, from, to) }) });


describe("lineToTake", () => {
  it("takes the selected words", () => {
    const from = at("order badges");
    expect(lineToTake(state(from, from + "order badges for the new hires".length))?.text).toBe("order badges for the new hires");
  });

  it("takes the whole line with no selection, a checklist line without its box", () => {
    expect(lineToTake(state(at("Tank")))?.text).toBe("Call with Tank: order badges for the new hires");
    expect(lineToTake(state(at("safety")))?.text).toBe("Book the safety course");
  });

  it("leaves a line that already names an item, an empty line, and a selection across lines", () => {
    expect(lineToTake(state(at("Done")))).toBeUndefined();
    expect(lineToTake(state(doc.content.size - 1))).toBeUndefined();
    expect(lineToTake(state(at("Tank"), at("safety")))).toBeUndefined();
  });
});


describe("mentionAt", () => {
  const one = (text: string, cursor = text.length) => {
    const d = schema.nodeFromJSON({ type: "doc", content: [p(...(text ? [t(text)] : []))] });
    return mentionAt({ state: EditorState.create({ doc: d, selection: TextSelection.create(d, 1 + cursor) }) });
  };
  it("finds a # at the start of a line or after a space, with what follows it", () => {
    expect(one("#")).toEqual({ from: 1, to: 2, query: "" });
    expect(one("Ask about #badg")).toEqual({ from: 11, to: 16, query: "badg" });
  });
  it("ignores a # inside a word, after a space has been typed, or before the cursor's word", () => {
    expect(one("page#top")).toBeUndefined();
    expect(one("#badges ")).toBeUndefined();
    expect(one("#badges and more", 3)).toEqual({ from: 1, to: 4, query: "ba" });
  });
});


describe("briefOf", () => {
  const h = (x: string) => ({ heading: true, lines: [x] });
  const l = (...xs: string[]) => ({ heading: false, lines: xs });
  it("takes the first heading and its section, at most three lines", () => {
    expect(briefOf([h("Holiday weeks"), l("No checkout changes", "Returns to January 31"), h("Before the first weekend"), l("Scanner charged")])).toMatchObject({ head: "Holiday weeks", lines: ["No checkout changes", "Returns to January 31"] });
    expect(briefOf([h("First day"), l("a", "b", "c", "d")])?.lines).toEqual(["a", "b", "c"]);
  });
  it("takes the lines before the first heading when the page starts with text", () => {
    expect(briefOf([l("We replace the paper logbooks."), h("Next")])).toMatchObject({ head: undefined, lines: ["We replace the paper logbooks."] });
  });
  it("is nothing for an empty page or one that repeats the project's sentence", () => {
    expect(briefOf([l(" "), l()])).toBeUndefined();
    expect(briefOf([l("Backups that restore.")], "Backups that restore. Nightly.")).toBeUndefined();
  });
});
