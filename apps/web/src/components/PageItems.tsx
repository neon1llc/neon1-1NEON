// apps/web/src/components/PageItems.tsx - Items inside a project's page. A line of notes becomes a to-do
// with one press: the item is made on the project, and the words in the page turn into a live chip that
// shows the item's title and status and opens its panel. The page stays the record of the call; the
// item is the work. References: Linear's "create issue from selection" in project documents, Notion's
// linked mentions, and Plane's issue embeds in Pages.


import type { Item } from "@1neon/domain";
import { Node, mergeAttributes, type Editor } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, useEditorState, type ReactNodeViewProps } from "@tiptap/react";
import { Circle, CircleCheck, CircleDot, ListPlus } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/api.ts";
import { problem, useProject, useRefresh } from "../lib/hooks.ts";
import { useItemRoute } from "../lib/itemRoute.ts";
import { ITEM_NODE, lineToTake } from "../lib/pageline.ts";
import { KIND_LABEL } from "../pages/Project.tsx";
import { ItemPanel, statusWord } from "./ItemPanel.tsx";
import { useOrg } from "./Shell.tsx";
import { useToast } from "./ui.tsx";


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
  const done = item.status === "done";
  const Icon = done ? CircleCheck : item.status === "doing" ? CircleDot : Circle;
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
    try {
      const item = await api<Item>(`/t/${org.id}/projects/${project.id}/items`, { method: "POST", body: { kind: "task", title: at.text, fields: { page: project.page } } });
      // The words become the chip where they were; if someone changed them meanwhile, it goes where the cursor is
      const still = lineToTake(editor);
      const range = still?.text === at.text ? still : { from: editor.state.selection.to, to: editor.state.selection.to };
      editor.chain().focus().insertContentAt(range, { type: ITEM_NODE, attrs: { id: item.id, title: item.title } }).run();
      refresh();
    } catch (e) {
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" className="icon-act" aria-label="Make a to-do" title="Make a to-do" disabled={!ready || busy || project.archived} onMouseDown={(e) => e.preventDefault()} onClick={() => void make()}>
      <ListPlus size={16} aria-hidden="true" />
    </button>
  );
}
