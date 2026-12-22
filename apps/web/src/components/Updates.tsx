// apps/web/src/components/Updates.tsx - A project's Updates lens: write to everyone on the project, then one
// stream, newest first, of messages, status updates, comments on items, and what changed. Everyone else
// gets each message by email and can answer by replying to it. A status update is the same note with a
// health picked (editors only), which sets the project's health; it's the one place updates are posted.
// References: Basecamp's message board (answers from email land in the thread), Linear's project updates
// (health chosen as you write), GitHub's timeline.


import { isClosed, KIND_LAYER, stagesFor, type ItemKind, type Project } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { RowMenu } from "./RowMenu.tsx";
import { api } from "../lib/api.ts";
import { problem, useRefresh, useSubmit } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { gate } from "./Reads.tsx";
import { useOrg } from "./Shell.tsx";
import { ago, Avatar, Health, HEALTH_LABEL, layerSlug, useAsk, useToast } from "./ui.tsx";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** One line of the stream, as GET /stream returns it (apps/api/src/routes/stream.ts) */
type Entry =
  | { type: "message"; id: string; at: string; by: string; authorId: string; body: string; via?: "email" }
  | { type: "update"; id: string; at: string; by: string; authorId?: string; title: string; body: string; health?: string }
  | { type: "comment"; id: string; at: string; by: string; authorId?: string; body: string; itemId: string; itemTitle: string; itemKind: string }
  | { type: "event"; id: string; at: string; by: string; summary: string; action: string; target: string };

// A change's line opens with the person's name in bold, so its summary drops the name and its verb runs on in lower case
const whole = (text: string) => text.replace(/(\$[\d,]+)\.00\b/g, "$1").replace(/ \((?:needs|execution|observation|normalization|normalize)\)/g, "");
const withoutName = (summary: string, by: string) => {
  summary = whole(summary);
  if (!by) return summary;
  const said = summary.startsWith(`${by} `) ? summary.slice(by.length + 1) : summary;
  return /^[A-Z][a-z]*(ed|ent) /.test(said) ? said[0]!.toLowerCase() + said.slice(1) : said;
};


/** Runs of FOLD_AT or more changes in a row become one entry; shorter runs stay as they are */
const FOLD_AT = 4;
function foldRuns<T extends { type: string; id: string; at: string }>(entries: T[]): (T | { run: (T & { type: "event" })[] })[] {
  const out: (T | { run: (T & { type: "event" })[] })[] = [];
  let run: (T & { type: "event" })[] = [];
  const flush = () => { if (run.length >= FOLD_AT) out.push({ run }); else out.push(...run); run = []; };
  for (const e of entries) { if (e.type === "event") run.push(e as T & { type: "event" }); else { flush(); out.push(e); } }
  flush();
  return out;
}

// The Updates lens: the writing box, then the stream
export function UpdatesLens({ project: p, base }: { project: Project; base: string }) {
  const { org, canWrite, mayOn } = useOrg();
  const toast = useToast();
  const ask = useAsk();
  const path = `/t/${org.id}/projects/${p.id}/stream`;
  const stream = useQuery({ queryKey: ["stream", p.id], queryFn: () => read<{ entries: Entry[] }>(path, { entries: "array" }), refetchInterval: 30_000 });
  const [note, setNote] = useState("");
  const [posting, runPost] = useSubmit();
  // "" sends a message; a health sends a status update that sets the project's health. Overview's
  // "Post an update" opens here with #status, starting from the health the project has now
  const [health, setHealth] = useState("");
  // A status update changes the project's health and its Overview, so the project reloads too
  const refresh = useRefresh(org.id);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (location.hash !== "#status" || !canWrite) return;
    setHealth(p.health);
    box.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Send, then reload; the box clears only if it still holds what was sent. A status update's first line
  // is its headline (Home shows it), the rest its body
  const send = () => runPost(async () => {
    const sent = note;
    try {
      if (health) {
        const [first = "", ...rest] = sent.trim().split("\n");
        const title = first.length > 160 ? `${first.slice(0, 159)}…` : first;
        const body = [first.length > 160 ? first : "", ...rest].join("\n").trim();
        await api(`/t/${org.id}/projects/${p.id}/items`, { method: "POST", body: { kind: "update", title, body, fields: { health } } });
        setHealth("");
        toast("Update posted");
        refresh();
      } else await api(path, { method: "POST", body: { body: sent } });
      setNote((now) => (now === sent ? "" : now));
      void stream.refetch();
    } catch (e) {
      toast(problem(e));
    }
  });
  // Taking a message back asks first, like every delete
  const remove = async (id: string) => {
    if (!(await ask({ title: "Delete this message?", body: "It's deleted for everyone on this project. Emails already sent stay sent.", yes: "Delete", danger: true }))) return;
    try {
      await api(`${path}/${id}`, { method: "DELETE" });
      void stream.refetch();
    } catch (e) {
      toast(problem(e));
    }
  };
  // An item's comment opens that item on its layer's tab
  const itemLink = (id: string, kind: string) => `${base}/${layerSlug(KIND_LAYER[kind as ItemKind] ?? "needs")}#item-${id}`;

  type Change = Extract<NonNullable<typeof stream.data>["entries"][number], { type: "event" }>;
  const line = (x: Change) => <><span>{x.by && <b>{x.by}</b>} {withoutName(x.summary, x.by)}</span><time dateTime={x.at}>{ago(x.at)}</time></>;
  return (
    <section className="lens-updates" aria-label="Updates">
      {/* Anyone who may comment may write here, viewers included, as on an item */}
      {!p.archived && (
        <form className="say" onSubmit={(e) => { e.preventDefault(); if (note.trim()) void send(); }}>
          <textarea ref={box} aria-label="Write to everyone on this project" placeholder={health ? "How is it going? The first line is the headline." : "Write to everyone on this project. They can reply by email."} value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={4000} />
          <div className="say-acts">
            {canWrite && !isClosed(stagesFor(org, p), p.stageId) && (
              <select aria-label="Send as" value={health} onChange={(e) => setHealth(e.target.value)}>
                <option value="">Message</option>
                {(["on_track", "at_risk", "off_track"] as const).map((h) => <option key={h} value={h}>Status: {HEALTH_LABEL[h]}</option>)}
              </select>
            )}
            <button className="btn btn-primary" disabled={!note.trim() || posting}>{posting ? "Sending…" : health ? "Post update" : "Send"}</button>
          </div>
          {health && health !== p.health && <p className="small muted" style={{ margin: 0 }}>Posting changes the project's health from {HEALTH_LABEL[p.health as keyof typeof HEALTH_LABEL]?.toLowerCase() ?? p.health}.</p>}
        </form>
      )}
      {gate([stream], { compact: true, what: "Loading updates…" })}
      {stream.data && stream.data.entries.length === 0 && <p className="empty-line">No updates yet. Write the first one.</p>}
      <ol className="stream">
        {foldRuns(stream.data?.entries ?? []).map((e) => {
          // A long run of field and status changes folds to one line, so comments and updates stay readable
          // (GitHub and Linear fold system events the same way)
          if ("run" in e) return (
            <li key={e.run[0]!.id} className="s-event s-fold">
              <details>
                <summary>{e.run.length} changes<time dateTime={e.run[0]!.at}>{ago(e.run[0]!.at)}</time></summary>
                <ol className="stream">{e.run.map((x) => <li key={x.id} className="s-event">{line(x)}</li>)}</ol>
              </details>
            </li>
          );
          if (e.type === "event") return (
            <li key={e.id} className="s-event">{line(e)}</li>
          );
          return (
            <li key={e.id} className={`s-${e.type}`}>
              <Avatar id={e.authorId ?? e.by} name={e.by} size={28} />
              <div className="s-body">
                <p className="s-head">
                  <span className="s-words">
                    <b>{e.by}</b>
                    {e.type === "update" && <> posted a status update {e.health && <Health value={e.health as Project["health"]} />}</>}
                    {e.type === "comment" && <> commented on <Link to={itemLink(e.itemId, e.itemKind)}>{e.itemTitle || "an item"}</Link></>}
                    {" "}<time className="muted small" dateTime={e.at}>{ago(e.at)}</time>
                    {e.type === "message" && e.via === "email" && <span className="muted small"> · by email</span>}
                  </span>
                  {e.type === "message" && mayOn(e.authorId, "delete") && <RowMenu label={`More for ${e.by}'s message`} actions={[{ label: "Delete", danger: true, run: () => void remove(e.id) }]} />}
                </p>
                {e.type === "update" && <p className="s-title">{e.title}</p>}
                {e.body && <p className="pre">{e.body}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
