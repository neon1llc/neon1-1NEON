// apps/web/src/components/trin.tsx - Trin's conversation, a tab in the panel beside Neo and the chat with
// neon1. Trin answers from this organization's own projects, items, and pages, links to where it found
// things, and leans toward the project in view. It suggests; people decide.


import type { TrinReply } from "@1neon/domain";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { api, HttpError, Unconfirmed } from "../lib/api.ts";
import { problem, useProjects } from "../lib/hooks.ts";
import { Reply } from "./reply.tsx";
import { AiNote } from "./ai-note.tsx";
import { creditRefusal, noteCost } from "../lib/aicredit.ts";


// Questions that show what Trin is for; the summary is offered only with a project in view
const STARTERS = ["What's stuck right now?", "What should we do next?", "What did we decide?"];
const IN_VIEW = "Summarize this project";
// Asking is safe to repeat, unlike other writes whose response is lost
const LOST = "The answer didn't arrive. Ask again; you won't be charged twice.";

// One line in the Trin conversation
interface Line {
  id: number;
  who: "you" | "bot";
  text: string;
  sources?: TrinReply["sources"];
  // Where to add AI credit, when the line is the refusal that says to
  topUp?: string;
  // Not an answer: the question failed, and this line says why
  failed?: true;
}


// Each question still without an answer keeps its id, so asking it again can't be charged twice, whatever was asked in between
// or whether the window was closed meanwhile. Held by the page alone: nothing is saved, and a reload forgets it
const unanswered = new Map<string, string>();
const UNANSWERED_MAX = 50;

/** The last answered questions, sent with the next one so follow-ups make sense. A question that failed goes with the notice
 * that said so: Neo would read the notice as its own answer */
export const history = (lines: Pick<Line, "who" | "text" | "failed">[]) =>
  lines.filter((l, n) => !l.failed && !lines[n + (l.who === "you" ? 1 : 0)]?.failed).slice(-6)
    .map((l) => ({ role: l.who === "you" ? ("user" as const) : ("assistant" as const), text: l.text.slice(0, 4000) }));

/** The conversation for one organization; `close` shuts the window when a link leaves for another page */
export function TrinChat({ org, close }: { org: { id: string; slug: string; name: string }; close?: () => void }) {
  const loc = useLocation();
  const projects = useProjects(org.id);
  // The project in view, from the address
  const key = /\/projects\/([^/?#]+)/.exec(loc.pathname)?.[1];
  const inView = key ? projects.data?.find((p) => p.key === key) : undefined;
  const [lines, setLines] = useState<Line[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const ids = useRef(0);
  // One question at a time, even when Enter and the form's submit land in the same moment
  const asking = useRef(false);
  const shown = useRef(true);
  useEffect(() => { shown.current = true; return () => { shown.current = false; }; }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines, busy]);

  async function ask(q: string) {
    q = q.trim();
    if (!q || asking.current) return;
    asking.current = true;
    setText("");
    const before = lines;
    setLines([...before, { id: ++ids.current, who: "you", text: q }]);
    setBusy(true);
    const key = `${org.id} ${q}`;
    try {
      const requestId = unanswered.get(key) ?? crypto.randomUUID();
      unanswered.set(key, requestId);
      if (unanswered.size > UNANSWERED_MAX) unanswered.delete(unanswered.keys().next().value!);
      const r = await api<TrinReply>(`/t/${org.id}/trin`, { method: "POST", body: { question: q.slice(0, 1000), projectId: inView?.id, history: history(before), requestId } });
      // Shown, so it's answered. A panel that closed meanwhile showed nothing: asking again gets the answer, free
      if (shown.current) unanswered.delete(key);
      noteCost(r.cost);
      setLines((all) => [...all, { id: ++ids.current, who: "bot", text: r.answer, sources: r.sources }]);
    } catch (e) {
      // Already answered and charged, too long ago or too often to be sent again: the next try is a new question
      if (e instanceof HttpError && e.body.error === "trin_spent") unanswered.delete(key);
      setText((t) => t || q);
      setLines((all) => [...all, { id: ++ids.current, who: "bot", failed: true, text: e instanceof Unconfirmed ? LOST : problem(e), topUp: creditRefusal(e)?.topUpUrl }]);
    } finally {
      asking.current = false;
      setBusy(false);
    }
  }

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(text); };
  return (
    <>
      <div ref={log} className="n1chat-log" role="log" aria-live="polite">
        <div className="n1chat-msg n1chat-bot">
          <p>Neo here, with your organization's work open. Ask what's stuck, what was decided, or what's next{inView ? ` on ${inView.key}` : ""}.</p>
        </div>
        {!lines.length && (
          <div className="n1chat-chips">
            {(inView ? [STARTERS[0]!, IN_VIEW, ...STARTERS.slice(1)] : STARTERS).map((q) => <button key={q} type="button" className="n1chat-chip" onClick={() => void ask(q)}>{q}</button>)}
          </div>
        )}
        {lines.map((l) => (
          <div key={l.id} className={`n1chat-msg n1chat-${l.who} n1chat-in`}>
            {l.who === "you" ? l.text : <Reply text={l.text} />}
            {l.topUp && <p className="neo-note"><Link to="/me#credits">Add credit</Link></p>}
            {/* Where it came from, numbered as the answer cites them */}
            {l.sources && l.sources.length > 0 && <div className="trin-sources"><Reply text={l.sources.map((x, n) => `${n + 1}. [${x.title.replace(/[[\]]/g, "")}](${x.href})`).join("\n")} /></div>}
          </div>
        ))}
        {busy && <div className="n1chat-msg n1chat-bot n1chat-typing n1chat-in" aria-label="Neo is thinking"><span /><span /><span /></div>}
      </div>
      <form className="n1chat-form" onSubmit={submit}>
        <textarea
          className="n1chat-input"
          rows={1}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void ask(text); } }}
          aria-label="Ask Neo about this project"
          placeholder="Ask about your work"
        />
        <button type="submit" className="n1chat-send" disabled={busy}>send</button>
      </form>
      <AiNote>Neo reads only {org.name}'s work, and changes nothing. <Link to="/faqs#how-does-neo-help-inside-1neon" className="trin-about" onClick={close}>About this</Link></AiNote>
    </>
  );
}
