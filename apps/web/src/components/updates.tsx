// apps/web/src/components/updates.tsx - A project's Updates lens: write to everyone on the project, then one
// stream, newest first, of messages, status updates, comments on items, and what changed. Everyone else
// gets each message by email and can answer by replying to it. A status update is the same note with a
// health picked (editors only), which sets the project's health; it's the one place updates are posted.
// References: Basecamp's message board (answers from email land in the thread), Linear's project updates
// (health chosen as you write), GitHub's timeline.


import { isClosed, KIND_LAYER, stagesFor, type ItemKind, type Project } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Link } from "react-router";
import { arrange, leads, type Change, type Entry } from "./updates-feed.ts";
import { RowMenu } from "./row-menu.tsx";
import { api, apiOnce } from "../lib/api.ts";
import { problem, useRefresh, useSubmit } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { gate } from "./reads.tsx";
import { ago, Avatar, Health, HEALTH_LABEL, layerSlug, useAsk, useToast } from "./ui.tsx";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// A change's line opens with the person's name in bold, so its summary drops the name and its verb runs on in lower case
const whole = (text: string) => text.replace(/(\$[\d,]+)\.00\b/g, "$1").replace(/ \((?:needs|execution|observation|normalization|normalize)\)/g, "");
const withoutName = (summary: string, by: string) => {
  summary = whole(summary);
  if (!by) return summary;
  let said = summary.startsWith(`${by} `) ? summary.slice(by.length + 1) : summary;
  // "Mina Okafor (MO) approved": the initials are on the change itself, and read oddly once the name moves up
  said = said.replace(/^\([^)\s]{1,8}\) (?=approved |agreed )/, "");
  return /^[A-Z][a-z]*(ed|ent) /.test(said) ? said[0]!.toLowerCase() + said.slice(1) : said;
};


// The Updates lens: the writing box, then the stream
export function UpdatesLens({ project: p, base }: { project: Project; base: string }) {
  const { org, canWrite, mayOn } = useOrg();
  const toast = useToast();
  const ask = useAsk();
  const path = `/t/${org.id}/projects/${p.id}/stream`;
  const stream = useQuery({ queryKey: ["stream", p.id], queryFn: () => read<{ entries: Entry[] }>(path, { entries: "array" }), refetchInterval: 30_000 });
  const [note, setNote] = useState("");
  const [composerOpen, setComposerOpen] = useState(true);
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
        await apiOnce(`/t/${org.id}/projects/${p.id}/items`, { kind: "update", title, body, fields: { health } });
        setHealth("");
        toast("Update posted");
        refresh();
      } else await apiOnce(path, { body: sent });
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

  const line = (x: Change) => <><span>{x.by && <b>{x.by}</b>} {withoutName(x.summary, x.by)}</span><time dateTime={x.at}>{ago(x.at)}</time></>;
  return (
    <section className="lens-updates" aria-label="Updates">
      {/* Anyone who may comment may write here, viewers included, as on an item */}
      {!p.archived && (
        <section className="say-panel">
          <div className="n1-settings-head ink-row"><h2>Post an update</h2>{composerOpen ? <button type="button" className="n1-settings-x ink-tap" aria-label="Close draft" onClick={() => setComposerOpen(false)}><X className="ink-cap" aria-hidden="true" /></button> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setComposerOpen(true)}>{note.trim() ? "Continue draft" : "Write an update"}</button>}</div>
          {composerOpen ? (
            <div className="panel-body">
              <form className="say" onSubmit={(e) => { e.preventDefault(); if (note.trim()) void send(); }}>
                <div className="say-note"><textarea ref={box} aria-label="Write to everyone on this project" placeholder={health ? "How is it going? The first line is the headline." : "Write to everyone on this project. They can reply by email."} value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={4000} /></div>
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
            </div>
          ) : null}
        </section>
      )}
      {gate([stream], { compact: true, what: "Loading updates…" })}
      {stream.data && stream.data.entries.length === 0 && <p className="empty-line">No updates yet. Write the first one.</p>}
      <ol className="stream">
        {arrange(stream.data?.entries ?? []).map((e) => {
          if ("run" in e) return (
            <li key={e.run[0]!.id} className="s-event s-fold">
              <details className="n1-fold n1-more">
                <summary>{e.label}<time dateTime={e.run[0]!.at}>{ago(e.run[0]!.at)}</time></summary>
                <ol className="stream">{e.run.map((x) => <li key={x.id} className="s-event">{line(x)}</li>)}</ol>
              </details>
            </li>
          );
          if (e.type === "event" && !leads(e)) return (
            <li key={e.id} className="s-event">{line(e)}</li>
          );
          // A decision or a risk reads like a comment: who, what, when
          if (e.type === "event") return (
            <li key={e.id} className="s-comment">
              <Avatar id={e.authorId ?? (e.by || "neon1")} name={e.by || "neon1"} size={28} />
              <div className="s-body"><p className="s-head"><span className="s-words"><b>{e.by || "neon1"}</b> {withoutName(e.summary, e.by)} <time className="muted small" dateTime={e.at}>{ago(e.at)}</time></span></p></div>
            </li>
          );
          return (
            <li key={e.id} className={`s-${e.type}`}>
              <Avatar id={e.authorId ?? e.by} name={e.by} size={28} />
              <div className="s-body">
                {/* A menu can't stand inside a paragraph */}
                <div className="s-head">
                  <span className="s-words">
                    <b>{e.by}</b>
                    {e.type === "update" && <> posted a status update {e.health && <Health value={e.health as Project["health"]} />}</>}
                    {e.type === "comment" && <> commented on <Link to={itemLink(e.itemId, e.itemKind)}>{e.itemTitle || "an item"}</Link></>}
                    {" "}<time className="muted small" dateTime={e.at}>{ago(e.at)}</time>
                    {e.type === "message" && e.via === "email" && <span className="muted small"> · by email</span>}
                  </span>
                  {e.type === "message" && mayOn(e.authorId, "delete") && <RowMenu label={`More for ${e.by}'s message`} actions={[{ label: "Delete", danger: true, run: () => void remove(e.id) }]} />}
                </div>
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
