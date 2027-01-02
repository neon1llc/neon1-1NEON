// apps/web/src/components/page-editor.tsx - One shared page, written together. Tiptap (ProseMirror) on a
// Yjs document kept in step by lib/pagesync.ts, so two people typing at once both keep their words.
// Markdown shortcuts work as typed ("# ", "- ", "[ ] ", "> "); the bar holds the same few formats for
// touch. References: Plane's Pages and Notion for the quiet page, Google Docs for presence.


import Collaboration from "@tiptap/extension-collaboration";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { EditorState } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import { inkOf } from "@neon1llc/tokens/ink";
import { Bold, Heading2, Italic, List, ListChecks, ListOrdered, Quote } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import type * as Y from "yjs";
import { usePageSync, type Here, type PageMeta } from "../lib/pagesync.ts";
import { toMarkdown } from "../lib/pagemd.ts";
export { toMarkdown };
import { CallNotes, ItemRef, MakeTodo, MentionKeys, Mentions, type PageProject } from "./page-items.tsx";
import { Avatar } from "./ui.tsx";
import { History, type HistoryEvent } from "./history.tsx";
import { read } from "../lib/reads.ts";
import { ProjectWait } from "./project-wait.tsx";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** The formats a touch screen can't type as shortcuts, as one row of icon buttons */
function Bar({ editor, aside, project }: { editor: Editor; aside?: ReactNode; project?: PageProject }) {
  const on = useEditorState({ editor, selector: ({ editor: e }) => ({
    h: e.isActive("heading", { level: 2 }), b: e.isActive("bold"), i: e.isActive("italic"),
    ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), todo: e.isActive("taskList"), q: e.isActive("blockquote"),
  }) });
  // Pressing a format keeps the text's selection (mousedown would take focus)
  const btn = (label: string, active: boolean, run: () => void, icon: ReactNode) => (
    <button type="button" className={`icon-act${active ? " on" : ""}`} aria-label={label} title={label} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={run}>{icon}</button>
  );
  const c = () => editor.chain().focus();
  return (
    <div className="page-bar" role="toolbar" aria-label="Format">
      {btn("Heading", on.h, () => c().toggleHeading({ level: 2 }).run(), <Heading2 size={16} aria-hidden="true" />)}
      {btn("Bold", on.b, () => c().toggleBold().run(), <Bold size={16} aria-hidden="true" />)}
      {btn("Italic", on.i, () => c().toggleItalic().run(), <Italic size={16} aria-hidden="true" />)}
      {btn("Bulleted list", on.ul, () => c().toggleBulletList().run(), <List size={16} aria-hidden="true" />)}
      {btn("Numbered list", on.ol, () => c().toggleOrderedList().run(), <ListOrdered size={16} aria-hidden="true" />)}
      {btn("Checklist", on.todo, () => c().toggleTaskList().run(), <ListChecks size={16} aria-hidden="true" />)}
      {btn("Quote", on.q, () => c().toggleBlockquote().run(), <Quote size={16} aria-hidden="true" />)}
      <CallNotes editor={editor} />
      {project && <MakeTodo editor={editor} project={project} />}
      {aside}
    </div>
  );
}


/** Who changed this page, what, and when; read each time it is opened */
function PageHistory({ path }: { path: string }) {
  const [asked, setAsked] = useState(0);
  const history = useQuery({ queryKey: ["page-history", path, asked], queryFn: () => read<HistoryEvent[]>(`${path}/history`, "array"), enabled: asked > 0, placeholderData: (was) => was });
  return <History events={history.data} onOpen={() => setAsked((n) => n + 1)} />;
}


/** How high each task's box stands beside its words, marked through the editor since only it may change its own text (tokens: "The middle line") */
function boxes({ doc }: EditorState) {
  const marks: Decoration[] = [];
  doc.descendants((node, at) => { const words = node.type.name === "taskItem" && node.firstChild?.textContent; if (words) marks.push(Decoration.node(at, at + node.nodeSize, { "data-ink": inkOf(words) })); });
  return DecorationSet.create(doc, marks);
}


/** The editor proper, made once the document has loaded so it never starts from a blank copy */
function Surface({ doc, canEdit, placeholder, onEditor, aside, project }: { doc: Y.Doc; canEdit: boolean; placeholder: string; onEditor: (e: Editor) => void; aside?: ReactNode; project?: PageProject }) {
  const editor = useEditor({
    // Undo comes from the shared document's history, so StarterKit's own is off
    extensions: [
      StarterKit.configure({ undoRedo: false, link: { openOnClick: !canEdit, autolink: true, HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" } } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      // A reader of an empty page is told so, where a writer is invited to write
      Placeholder.configure({ placeholder: canEdit ? placeholder : "Nothing written here yet.", showOnlyWhenEditable: false }),
      // Every page knows item chips, so one that holds them always opens; only a project's page makes them
      ItemRef.configure({ pid: project?.id ?? "" }),
      MentionKeys,
      Collaboration.configure({ document: doc, field: "page" }),
    ],
    editable: canEdit,
    // The editor's base rules live in styles/entry/pages.css: an injected <style> breaks the strict style-src policy
    injectCSS: false,
    editorProps: { decorations: boxes, attributes: { class: "page-text", "aria-label": "Page", "data-motion-ok": "words as they are typed" } },
  }, [doc, canEdit, project?.id]);
  // The live editor goes up for download and the plain copy; a rebuilt one replaces it
  useEffect(() => { if (editor) onEditor(editor); }, [editor, onEditor]);
  if (!editor) return null;
  return (
    <>
      {/* Who else is here sits at the end of the format bar, or alone for a reader */}
      {canEdit ? <Bar editor={editor} aside={aside} project={project} /> : aside && <div className="page-bar">{aside}</div>}
      <EditorContent editor={editor} />
      {canEdit && project && <Mentions editor={editor} project={project} />}
    </>
  );
}


/** Others with the page open, as avatars */
function Present({ here }: { here: Here[] }) {
  if (!here.length) return null;
  const names = here.map((h) => h.name).join(", ");
  return <span className="page-here" title={`Here now: ${names}`} aria-label={`Here now: ${names}`}>{here.slice(0, 4).map((h) => <Avatar key={h.id} id={h.id} name={h.name} size={22} />)}</span>;
}


/**
 * A shared page at `path` (its API path). `head` sits above the text (a title, actions) and gets the
 * editor once there is one, for download and saving. Who else is here shows at the end of the format bar.
 * A project's page passes its `project`, so a line can become one of its to-dos
 */
export function PageEditor({ path, canEdit, project, placeholder = "Write anything: notes, ideas, what you need, links.", head }: { path: string; canEdit: boolean; project?: PageProject; placeholder?: string; head?: (x: { editor?: Editor; meta?: PageMeta }) => ReactNode }) {
  const [editor, setEditor] = useState<Editor>();
  const { doc, ready, here, trouble, meta } = usePageSync(path, () => (editor && !editor.isDestroyed ? editor.getText({ blockSeparator: "\n\n" }) : undefined));
  return (
    <div className="page-doc">
      {head?.({ editor, meta })}
      {trouble && <p className="helper warn" role="status">{trouble}</p>}
      {ready ? <Surface doc={doc} canEdit={canEdit} placeholder={placeholder} onEditor={setEditor} aside={here.length ? <Present here={here} /> : undefined} project={project} /> : !trouble && <ProjectWait kind="page" />}
      {ready && <PageHistory key={path} path={path} />}
    </div>
  );
}
