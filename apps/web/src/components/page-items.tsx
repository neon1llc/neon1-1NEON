// apps/web/src/components/page-items.tsx - Items inside a project's page. A line of notes becomes a to-do
// with one press: the item is made on the project, and the words in the page turn into a live chip that
// shows the item's title and status and opens its panel. The page stays the record of the call; the
// item is the work. "#" names an item already on the project, and "Add call notes" starts a call's notes
// with the parts a call leaves behind. References: Linear's "create issue from selection" in project documents, Notion's
// linked mentions, and Plane's issue embeds in Pages.


import { RECORD_KINDS, isFinished, todayIn, type Item } from "@1neon/domain";
import { Extension, Node, mergeAttributes, type Editor } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, useEditorState, type ReactNodeViewProps } from "@tiptap/react";
import { Circle, CircleCheck, CircleDot, ListPlus, NotebookPen } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/api.ts";
import { problem, useProject, useRefresh } from "../lib/hooks.ts";
import { useItemRoute } from "../lib/item-route.ts";
import { ITEM_NODE, lineToTake, mentionAt } from "../lib/pageline.ts";
import { KIND_LABEL } from "../pages/project.tsx";
import { ItemPanel } from "./item-panel.tsx";
import { dateLabel, useToast } from "./ui.tsx";
import { statusWord } from "../lib/statuswords.ts";
import { useOrg } from "../lib/context.ts";


/** The project a page belongs to, which its chips read their items from, and the page's own ID */
export interface PageProject {
  id: string;
  page: string;
  archived?: boolean;
}

/** The chip: the item as it is now, opening its panel; an item since deleted keeps its old title, struck.
 * On an organization's page (no project) it is the title alone */
function Chip({ node, extension }: ReactNodeViewProps) {
  const { org } = useOrg();
  const pid = (extension.options as { pid: string }).pid;
  const id = String(node.attrs.id ?? "");
  const project = useProject(org.id, pid);
  const item = project.data?.items.find((i) => i.id === id);
  const [open, setOpen] = useItemRoute(id);
  const title = item?.title ?? String(node.attrs.title ?? "");
  if (!item) {
    return <NodeViewWrapper as="span" className={`page-item${project.data ? " gone" : ""}`} title={project.data ? "Deleted" : undefined}>{title}</NodeViewWrapper>;
  }
  const done = isFinished(item.status);
  const Icon = item.status === "done" ? CircleCheck : item.status === "doing" ? CircleDot : Circle;
  const label = KIND_LABEL[item.kind]?.[0] ?? "Item";
  return (
    <NodeViewWrapper as="span" className={`page-item${done ? " is-done" : ""}`}>
      <button type="button" className="page-item-open" contentEditable={false} onClick={() => setOpen(true)} title={`${label} · ${statusWord(item.kind, item.status)}`}>
        <Icon size={14} aria-hidden="true" />
        <span>{title}</span>
        <span className="sr">, {statusWord(item.kind, item.status)}</span>
      </button>
      {/* The panel is a dialog of its own, outside the text, so typing in it never reaches the page */}
      {open && createPortal(<ItemPanel item={item} label={label} path={`/t/${org.id}/projects/${pid}`} open={open} onClose={() => setOpen(false)} />, document.body)}
    </NodeViewWrapper>
  );
}


/** The node itself; the API's seed builds pages with the same name and attributes (fixtures/matris.ts) */
export const ItemRef = Node.create<{ pid: string }>({
  name: ITEM_NODE,
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addOptions: () => ({ pid: "" }),
  addAttributes: () => ({ id: { default: "" }, title: { default: "" } }),
  parseHTML: () => [{ tag: "span[data-item]", getAttrs: (el) => ({ id: el.getAttribute("data-item"), title: el.textContent }) }],
  renderHTML: ({ node, HTMLAttributes }) => ["span", mergeAttributes(HTMLAttributes, { "data-item": node.attrs.id }), String(node.attrs.title ?? "")],
  // The plain copy (previews, search, Trin) carries the item's title in place of the chip
  renderText: ({ node }) => String(node.attrs.title ?? ""),
  addNodeView() {
    return ReactNodeViewRenderer(Chip, { as: "span" });
  },
});


/** The format bar's "Make a to-do": makes a task on the project from the line and puts its chip there */
export function MakeTodo({ editor, project }: { editor: Editor; project: PageProject }) {
  const { org } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [busy, setBusy] = useState(false);
  const ready = useEditorState({ editor, selector: ({ editor: e }) => Boolean(lineToTake(e)) });
  async function make() {
    const at = lineToTake(editor);
    if (!at) return;
    setBusy(true);
    // The line is followed through whatever is typed while the task is made
    let range = { from: at.from, to: at.to };
    const follow = ({ transaction }: { transaction: { mapping: { map: (pos: number, side?: number) => number } } }) => { range = { from: transaction.mapping.map(range.from, 1), to: transaction.mapping.map(range.to, -1) }; };
    editor.on("transaction", follow);
    try {
      const item = await api<Item>(`/t/${org.id}/projects/${project.id}/items`, { method: "POST", body: { kind: "task", title: at.text, fields: { page: project.page } } });
      // The words become the chip where they were; if someone changed them meanwhile, it goes where the cursor is
      const here = { from: editor.state.selection.to, to: editor.state.selection.to };
      const same = range.from < range.to && editor.state.doc.textBetween(range.from, range.to).trim() === at.text.trim();
      editor.chain().focus().insertContentAt(same ? range : here, { type: ITEM_NODE, attrs: { id: item.id, title: item.title } }).run();
      refresh();
    } catch (e) {
      toast(problem(e));
    } finally {
      editor.off("transaction", follow);
      setBusy(false);
    }
  }
  return (
    <button type="button" className="icon-act" aria-label="Make a to-do" title="Make a to-do" disabled={!ready || busy || project.archived} onMouseDown={(e) => e.preventDefault()} onClick={() => void make()}>
      <ListPlus size={16} aria-hidden="true" />
    </button>
  );
}


/** "Add call notes": a call's heading with today's date, then who was there, what was decided, and the
 * actions, each an empty line to write on; the cursor lands in the first. Goes after the line being written,
 * or in place of an empty one. (Notion's and Confluence's meeting notes) */
export function CallNotes({ editor }: { editor: Editor }) {
  const { org } = useOrg();
  function add() {
    const label = (text: string) => ({ type: "paragraph", content: [{ type: "text", text, marks: [{ type: "bold" }] }] });
    const line = { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] };
    const content = [{ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: `Call on ${dateLabel(todayIn(org.timeZone))}` }] }, label("Who was there"), line, label("Decided"), line, label("Actions"), line];
    const { $from } = editor.state.selection;
    const top = editor.state.doc.childCount ? Math.min($from.depth, 1) : 0;
    const blank = top && $from.node(1).textContent === "" && $from.node(1).type.name === "paragraph";
    const at = !top ? { from: editor.state.doc.content.size, to: editor.state.doc.content.size } : blank ? { from: $from.before(1), to: $from.after(1) } : { from: $from.after(1), to: $from.after(1) };
    editor.chain().focus().insertContentAt(at, content).run();
    // The cursor goes to "Who was there"'s empty line
    let first: number | undefined;
    editor.state.doc.nodesBetween(at.from, editor.state.doc.content.size, (n, pos) => {
      if (first === undefined && n.type.name === "listItem" && !n.textContent) first = pos + 2;
      return first === undefined;
    });
    if (first !== undefined) editor.chain().focus().setTextSelection(first).scrollIntoView().run();
  }
  return (
    <button type="button" className="icon-act" aria-label="Add call notes" title="Add call notes" onMouseDown={(e) => e.preventDefault()} onClick={add}>
      <NotebookPen size={16} aria-hidden="true" />
    </button>
  );
}


/** Arrow keys, Enter, Tab, and Escape go to the item list while it is open (the list sets `key`) */
export const MentionKeys = Extension.create<object, { key?: (k: string) => boolean }>({
  name: "mentionKeys",
  priority: 1000,
  addStorage: () => ({ key: undefined }),
  addKeyboardShortcuts() {
    const go = (k: string) => () => this.storage.key?.(k) ?? false;
    return { ArrowDown: go("down"), ArrowUp: go("up"), Enter: go("pick"), Tab: go("pick"), Escape: go("close") };
  },
});


/** Items that answer a `#`: work first, done last, records (invoices, hours) left out */
function matches(items: Item[], query: string) {
  const q = query.toLowerCase();
  return items
    .filter((i) => (!RECORD_KINDS.has(i.kind) || i.kind === "decision") && i.title.toLowerCase().includes(q))
    .sort((a, b) => Number(isFinished(a.status)) - Number(isFinished(b.status)))
    .slice(0, 6);
}


/** The list under a `#` as it's typed: the project's items by title; picking one puts its chip in place of
 * the `#` and the words. Keys move and pick; a tap picks on a phone; Escape closes it until the next `#` */
export function Mentions({ editor, project }: { editor: Editor; project: PageProject }) {
  const { org } = useOrg();
  const items = useProject(org.id, project.id).data?.items ?? [];
  const at = useEditorState({ editor, selector: ({ editor: e }) => { const m = mentionAt(e); return m ? `${m.from}|${m.query}` : ""; } });
  const [shut, setShut] = useState("");
  const [n, setN] = useState(0);
  const id = useId();
  const from = at ? Number(at.slice(0, at.indexOf("|"))) : 0;
  const query = at.slice(at.indexOf("|") + 1);
  const open = Boolean(at) && shut !== String(from);
  const list = open ? matches(items, query) : [];
  useEffect(() => setN(0), [query]);
  function pick(i: Item) {
    const m = mentionAt(editor);
    if (!m) return;
    editor.chain().focus().insertContentAt({ from: m.from, to: m.to }, [{ type: ITEM_NODE, attrs: { id: i.id, title: i.title } }, { type: "text", text: " " }]).run();
  }
  const keys = useRef<(k: string) => boolean>(() => false);
  keys.current = (k) => {
    if (!open) return false;
    if (k === "close") { setShut(String(from)); return true; }
    if (!list.length) return false;
    if (k === "down") setN((x) => (x + 1) % list.length);
    else if (k === "up") setN((x) => (x - 1 + list.length) % list.length);
    else pick(list[Math.min(n, list.length - 1)]!);
    return true;
  };
  useEffect(() => {
    const store = (editor.storage as unknown as Record<string, { key?: (k: string) => boolean }>).mentionKeys;
    if (!store) return;
    store.key = (k) => keys.current(k);
    return () => { store.key = undefined; };
  }, [editor]);
  // A screen reader hears the list from the text: it's open, and which item is lit
  const lit = open && list.length ? `${id}-${Math.min(n, list.length - 1)}` : "";
  useEffect(() => {
    const dom = editor.view.dom;
    if (open) { dom.setAttribute("aria-controls", id); dom.setAttribute("aria-expanded", "true"); } else { dom.removeAttribute("aria-controls"); dom.removeAttribute("aria-expanded"); }
    if (lit) dom.setAttribute("aria-activedescendant", lit); else dom.removeAttribute("aria-activedescendant");
  }, [editor, open, lit, id]);
  if (!open) return null;
  // Under the `#`, inside the page's own box (the sheet is a dialog on top of everything else)
  const host = editor.view.dom.closest(".page-doc")?.getBoundingClientRect();
  const c = editor.view.coordsAtPos(from);
  const left = host ? Math.max(0, Math.min(c.left - host.left, host.width - 280)) : 0;
  // Above the line when the screen has no room below it (a phone's keyboard takes the bottom)
  const room = (window.visualViewport?.height ?? innerHeight) - c.bottom;
  const up = room < 220 && c.top > 220;
  const top = host ? (up ? c.top - host.top - 4 : c.bottom - host.top + 4) : 0;
  return (
    <ul className={`page-mentions${up ? " up" : ""}`} role="listbox" id={id} aria-label="Items" style={{ left, top }}>
      {list.length ? list.map((i, k) => (
        <li key={i.id} id={`${id}-${k}`} role="option" aria-selected={k === n} className={k === n ? "on" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
          {i.status === "done" ? <CircleCheck size={14} aria-hidden="true" /> : i.status === "doing" ? <CircleDot size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
          <span>{i.title}</span>
          <span className="helper">{KIND_LABEL[i.kind]?.[0]}</span>
        </li>
      )) : <li className="helper" role="presentation">No match</li>}
    </ul>
  );
}
