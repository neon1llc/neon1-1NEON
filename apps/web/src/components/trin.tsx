// apps/web/src/components/trin.tsx - Trin's conversation, a tab in the panel beside Neo and the chat with
// neon1. Trin answers from this organization's own projects, items, and pages, links to where it found
// things, and leans toward the project in view. It suggests; people decide.


import type { TrinReply } from "@1neon/domain";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { api, Unconfirmed } from "../lib/api.ts";
import { problem, useProjects } from "../lib/hooks.ts";
import { Reply } from "./reply.tsx";


// Questions that show what Trin is for; the summary is offered only with a project in view
const STARTERS = ["What's stuck right now?", "What should we do next?", "What did we decide?"];
const IN_VIEW = "Summarize this project";
// Asking is safe to repeat, unlike other writes whose response is lost
const LOST = "The answer didn't arrive. Ask again.";

// One line in the Trin conversation
interface Line {
  id: number;
  who: "you" | "bot";
  text: string;
  sources?: TrinReply["sources"];
  // Shows the API that an answer sent back with the next question is its own
  sig?: string;
  // Not an answer: the question failed, and this line says why
  failed?: true;
}


/** The last answered questions, sent with the next one so follow-ups make sense. A question that failed goes with the notice
 * that said so: Neo would read the notice as its own answer */
export const history = (lines: Pick<Line, "who" | "text" | "sig" | "failed">[]) =>
  lines.filter((l, n) => !l.failed && !lines[n + (l.who === "you" ? 1 : 0)]?.failed).slice(-6)
    .map((l) => ({ role: l.who === "you" ? ("user" as const) : ("assistant" as const), text: l.text.slice(0, 4000), sig: l.sig }));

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
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines, busy]);

  async function ask(q: string) {
    q = q.trim();
    if (!q || asking.current) return;
    asking.current = true;
    setText("");
    const before = lines;
    setLines([...before, { id: ++ids.current, who: "you", text: q }]);
    setBusy(true);
    try {
      const r = await api<TrinReply>(`/t/${org.id}/trin`, { method: "POST", body: { question: q.slice(0, 1000), projectId: inView?.id, history: history(before) } });
      setLines((all) => [...all, { id: ++ids.current, who: "bot", text: r.answer, sig: r.sig, sources: r.sources }]);
    } catch (e) {
      setText((t) => t || q);
      setLines((all) => [...all, { id: ++ids.current, who: "bot", failed: true, text: e instanceof Unconfirmed ? LOST : problem(e) }]);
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
      <p className="n1chat-note">Neo reads only {org.name}'s work and changes nothing. It can be wrong. <Link to="/faqs#how-does-neo-help-inside-1neon" className="trin-about" onClick={close}>About this</Link></p>
    </>
  );
}
