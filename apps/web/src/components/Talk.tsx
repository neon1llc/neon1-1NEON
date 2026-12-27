// apps/web/src/components/Talk.tsx - The conversation with Pradeep, inside Neo's panel (components/Neo.tsx) and drawn
// with its pieces: the same log, bubbles, composer, and send button. One shared chat per organization, so everyone in
// it sees the same messages with their names. A message sends when Send is pressed; what is typed and not sent is kept
// on this device as a draft. You can edit your own messages. super gets an inbox of every organization, and can write first.


import { blockMessage, CHAT_MAX, chatVisibleTo, type ChatBlock, type ChatMessage, type ChatPrivateState, type ChatThread, type ChatView } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { api, apiOnce } from "../lib/api.ts";
import { problem, useMembers } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { ago, useToast } from "./ui.tsx";


/** A read that failed says so, so an empty list isn't taken for no messages */
function Unread({ again }: { again: () => void }) {
  return <p className="talk-hint" role="alert">Messages didn't load. <button type="button" className="n1chat-tool" onClick={again}>Try again</button></p>;
}


/** The organization a conversation belongs to */
export interface ChatOrg { id: string; name: string; slug: string }

// An open conversation refreshes while it is in view; the launcher's count is read more slowly (Neo.tsx)
const POLL = 15_000;
const VIEW_SHAPE = { messages: "array", hours: "object" } as const;
// The unsent draft, one per organization, in this browser only (listed in the cookie notice)
const DRAFT = (tid: string) => `1neon.chat.draft.${tid}`;
const savedDraft = (tid: string) => { try { return localStorage.getItem(DRAFT(tid)) ?? ""; } catch { return ""; } };
// Who a draft is for stays with it, so a restored private message is never sent to everyone
// `set` once the person picked it; `choose` while nobody is picked and sending waits
interface How { priv?: boolean; to?: string; set?: boolean; choose?: boolean }
const savedHow = (tid: string): How => { try { return JSON.parse(localStorage.getItem(`${DRAFT(tid)}.how`) ?? "{}") as How; } catch { return {}; } };
const keepDraft = (tid: string, text: string, how: How = {}) => {
  try {
    if (text) localStorage.setItem(DRAFT(tid), text); else localStorage.removeItem(DRAFT(tid));
    if (text && (how.priv || how.to || how.set || how.choose)) localStorage.setItem(`${DRAFT(tid)}.how`, JSON.stringify(how)); else localStorage.removeItem(`${DRAFT(tid)}.how`);
  } catch { /* storage blocked: no draft is kept */ }
};


/** When Pradeep next reads, in the reader's own zone: "Saturday 8:00 AM EST" */
const nextWindow = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: "long", hour: "numeric", minute: "2-digit", timeZoneName: "short" });


/** A small action that asks once more before it acts: the first press turns it into "mute?", the second does it, and it relaxes after three seconds */
function Sure({ label, onGo }: { label: string; onGo: () => void }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!ask) return;
    const t = setTimeout(() => setAsk(false), 3000);
    return () => clearTimeout(t);
  }, [ask]);
  return <button type="button" className="n1chat-tool talk-edit-btn" onClick={() => { if (ask) { setAsk(false); onGo(); } else setAsk(true); }}>{ask ? `${label}?` : label}</button>;
}


/** What neon1 and members can do about another member's message */
interface Moderate {
  // A member reports another member's message to neon1
  report: (id: string) => Promise<void>;
  // neon1 pauses the author's chat, or lifts the pause
  mute: (uid: string) => Promise<void>;
  ban: (uid: string) => Promise<void>;
  lift: (uid: string) => Promise<void>;
  // The authors whose chat is paused now (neon1 only)
  blocks: ChatBlock[];
}


/** One message: its author when it isn't yours, the text, and (for yours) edit. neon1 can open earlier versions */
function Bubble({ m, me, operator, who, edit, mod }: { m: ChatMessage; me: string; operator: boolean; who: (id: string) => string; edit: (id: string, text: string) => Promise<void>; mod: Moderate }) {
  const mine = m.authorId === me;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(m.body);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const blockOf = mod.blocks.find((b) => b.userId === m.authorId);
  const save = async () => {
    setBusy(true);
    try { await edit(m.id, text.trim()); setEditing(false); } catch (e) { toast(problem(e)); } finally { setBusy(false); }
  };
  return (
    <div className={`n1chat-msg n1chat-${mine ? "you" : "bot"} n1chat-in${m.privateWith ? " talk-private" : ""}`}>
      {(!mine || m.privateWith) && (
        <small className="talk-who">
          {!mine && m.authorName}{!mine && m.privateWith ? " · " : ""}{m.privateWith ? (operator ? `private, ${who(m.privateWith)}` : "private") : ""}
        </small>
      )}
      {editing ? (
        <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <textarea className="n1chat-input talk-edit" aria-label="Edit your message" rows={2} maxLength={CHAT_MAX} value={text} onChange={(e) => setText(e.target.value)} />
          <span className="talk-acts">
            <button type="button" className="n1chat-tool" onClick={() => { setText(m.body); setEditing(false); }}>cancel</button>
            <button type="submit" className="n1chat-send" disabled={busy || !text.trim() || text.trim() === m.body}>save</button>
          </span>
        </form>
      ) : (
        <p>{m.body}</p>
      )}
      <small className="talk-meta">
        {ago(m.at)}{m.editedAt ? ", edited" : ""}
        {operator && m.flags?.length ? <b className="talk-flag"> flagged: {m.flags.join(", ")}</b> : null}
        {mine && !editing && <button type="button" className="n1chat-tool talk-edit-btn" onClick={() => { setText(m.body); setEditing(true); }}>edit</button>}
        {/* Another member's words: a member can report them; neon1 can pause their chat, or lift a pause */}
        {!mine && m.from === "member" && !operator && <Sure label="report" onGo={() => void mod.report(m.id)} />}
        {!mine && m.from === "member" && operator && (blockOf ? (
          <>
            <b className="talk-flag"> {blockOf.state === "banned" ? "banned" : "muted"}</b>
            <button type="button" className="n1chat-tool talk-edit-btn" onClick={() => void mod.lift(m.authorId)}>lift</button>
          </>
        ) : (
          <>
            <Sure label="mute" onGo={() => void mod.mute(m.authorId)} />
            <Sure label="ban" onGo={() => void mod.ban(m.authorId)} />
          </>
        ))}
      </small>
      {operator && m.history?.length ? (
        <details className="talk-history n1-fold n1-more">
          <summary>earlier ({m.history.length})</summary>
          {m.history.map((h, i) => <p key={i}>{h.body}</p>)}
        </details>
      ) : null}
    </div>
  );
}


/** One organization super can write to, from the inbox's full list */
interface InboxOrg { id: string; name: string; slug: string; potential: boolean; suspended: boolean; test: boolean; showcase?: boolean }


/**
 * super's inbox: organizations that have written, most recent first, then every other one, so super can write
 * first (an Intercom-style "new conversation"). In Clients filtered to Free it lists potentials only. Picking one opens that
 * organization's own page, so each browser tab keeps its place
 */
function Inbox({ pick, only }: { pick: (o: ChatOrg) => void; only?: "potential" }) {
  const q = useQuery({ queryKey: ["chat", "inbox"], queryFn: () => read<{ threads: ChatThread[]; orgs?: InboxOrg[] }>("/chat/inbox", { threads: "array" }), refetchInterval: POLL });
  const [find, setFind] = useState("");
  const orgs = new Map((q.data?.orgs ?? []).map((o) => [o.id, o]));
  const keep = (id: string, name: string) => (!only || orgs.get(id)?.potential) && name.toLowerCase().includes(find.trim().toLowerCase());
  const threads = (q.data?.threads ?? []).filter((t) => keep(t.tenantId, t.orgName));
  const wrote = new Set((q.data?.threads ?? []).map((t) => t.tenantId));
  const rest = [...orgs.values()].filter((o) => !wrote.has(o.id) && keep(o.id, o.name));
  const tag = (id: string, free?: boolean) => {
    const o = orgs.get(id);
    return <>{(o?.potential ?? free) ? <small> potential</small> : null}{o?.suspended ? <small> suspended</small> : null}{o?.showcase ? <small> showcase</small> : o?.test ? <small> test</small> : null}</>;
  };
  return (
    <div className="n1chat-log">
      <input className="talk-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={only ? "Find a potential" : "Find an organization"} aria-label="Find an organization" />
      {q.isPending && <p className="talk-hint">Loading…</p>}
      {q.isError && <Unread again={() => void q.refetch()} />}
      {!q.isPending && !(q.isError && !q.data) && !threads.length && !rest.length && <p className="talk-hint">{find ? "No match." : only ? "No potentials yet." : "No organizations yet."}</p>}
      {threads.map((t) => (
        <button key={t.tenantId} type="button" className={`talk-row${t.ownerUnread ? " new" : ""}`} onClick={() => pick({ id: t.tenantId, name: t.orgName, slug: t.orgSlug })}>
          <span className="talk-row-name">{t.orgName}{tag(t.tenantId, t.free)}{t.ownerUnread ? <b className="talk-badge">{t.ownerUnread}</b> : null}{t.ownerFlagged ? <b className="talk-badge talk-badge-flag" title="Flagged or reported">{t.ownerFlagged}!</b> : null}</span>
          <span className="talk-row-text">{t.lastFrom === "neon1" ? "You" : t.lastBy}: {t.preview}</span>
          <small>{ago(t.lastAt)}</small>
        </button>
      ))}
      {rest.length > 0 && <p className="talk-sep">No messages yet</p>}
      {rest.map((o) => (
        <button key={o.id} type="button" className="talk-row" onClick={() => pick({ id: o.id, name: o.name, slug: o.slug })}>
          <span className="talk-row-name">{o.name}{tag(o.id)}</span>
        </button>
      ))}
    </div>
  );
}


/** How many of the latest messages count as the conversation being answered */
const AIM_WINDOW = 10;

/** Who the recent messages say the box is for. No private one: nothing to say. One private conversation, with the
 * latest message in it: the same people. Otherwise (something public since, or two people writing privately) the
 * sender chooses, so an answer never reaches more people, and an announcement never fewer, than they meant */
export function aimFor(recent: Pick<ChatMessage, "privateWith" | "from">[], operator: boolean, privateState: ChatPrivateState[] = []): How | undefined {
  const window = recent.slice(-AIM_WINDOW);
  const people = new Set(window.flatMap((m) => m.privateWith ?? []));
  // A private message still unanswered is asked about however much was said in public since
  const latest = new Map<string, ChatMessage["from"]>(privateState.map((m) => [m.privateWith, m.from]));
  for (const m of recent) if (m.privateWith) latest.set(m.privateWith, m.from);
  const unanswered = [...latest.values()].includes(operator ? "member" : "neon1");
  if (!people.size) {
    if (operator) return unanswered ? { choose: true } : undefined;
    const lastPrivate = latest.values().next().value as ChatMessage["from"] | undefined;
    if (lastPrivate === "member" && recent.some((m) => !m.privateWith)) return undefined;
    return lastPrivate === "member" ? { priv: true } : lastPrivate === "neon1" ? { choose: true } : undefined;
  }
  if (operator && [...latest.values()].filter((from) => from === "member").length > 1) return { choose: true };
  const last = window[window.length - 1]!.privateWith;
  if (!last || people.size > 1) return { choose: true };
  return operator ? { to: last } : { priv: true };
}

/** Where the box points after new messages. Unsent text keeps a target the sender picked; one they didn't pick
 * that no longer fits is asked for again */
export function retarget(how: How, typed: boolean, next: How | undefined): How {
  if (!next) return how;
  if (!typed) return next;
  if (how.set || (!next.choose && !how.choose && (how.to ?? "") === (next.to ?? "") && Boolean(how.priv) === Boolean(next.priv))) return how;
  return { choose: true };
}


/** The box under the conversation. A private toggle for members; for neon1 a recipient, when the organization has more than one person */
function Composer({ org, operator, people, block, send, messages, privateState = [] }: { messages: ChatMessage[]; privateState?: ChatPrivateState[]; org: ChatOrg; operator: boolean; people: { userId: string; name: string }[]; block: ChatBlock | null | undefined; send: (text: string, how: { private?: boolean; to?: string }) => Promise<void> }) {
  const [text, setText] = useState(() => savedDraft(org.id));
  const [how, setHow] = useState(() => savedHow(org.id));
  const to = how.to ?? "", priv = Boolean(how.priv), choose = Boolean(how.choose);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const field = useRef<HTMLTextAreaElement>(null);
  // Another organization (neon1 picking from the inbox) has its own draft. Each new message can move the target
  const last = messages[messages.length - 1]?.id;
  const privateStamp = privateState.map((m) => `${m.privateWith}:${m.from}`).join("|");
  useEffect(() => { setText(savedDraft(org.id)); setHow(savedHow(org.id)); }, [org.id]);
  useEffect(() => {
    // Unsent text goes by what was kept with it
    setHow((now) => {
      const draft = savedDraft(org.id), next = retarget(draft ? savedHow(org.id) : now, Boolean(draft), aimFor(messages, operator, privateState));
      keepDraft(org.id, draft, next);
      return next;
    });
  }, [org.id, operator, last, privateStamp]);
  // The box grows with its text, then scrolls, as Neo's does
  useLayoutEffect(() => {
    const f = field.current;
    if (!f) return;
    f.style.height = "auto";
    f.style.height = `${Math.min(f.scrollHeight, 160)}px`;
    f.style.overflowY = f.scrollHeight > 160 ? "auto" : "hidden";
  }, [text]);
  const change = (v: string) => { setText(v); keepDraft(org.id, v, how); };
  const aim = (picked: How) => { const next = { ...picked, set: true }; setHow(next); keepDraft(org.id, text, next); };
  const go = async () => {
    const t = text.trim();
    if (!t || busy) return;
    if (choose) return toast("Choose who this is for.");
    setBusy(true);
    try {
      await send(t, operator ? (to ? { to } : {}) : priv ? { private: true } : {});
      // Anything typed while it was sending stays, with who it is for
      if (field.current && field.current.value.trim() !== t) return;
      // Who it's for stays as sent: after a private message the next one is private too
      change("");
    } catch (e) {
      // The draft stays in the box
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const gone = operator && to !== "" && !people.some((p) => p.userId === to);
  // A paused chat says so, once, in place of the box; reading stays open
  if (block) return <p className="talk-hint talk-paused" role="status">{blockMessage(block)}</p>;
  return (
    <form className="n1chat-form" onSubmit={(e) => { e.preventDefault(); void go(); }}>
      <textarea ref={field} className="n1chat-input" rows={1} maxLength={CHAT_MAX} value={text} aria-label="Your message" placeholder={operator ? `Write to ${org.name}` : "Write to neon1"}
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void go(); } }} />
      {operator ? (
        // Someone who left can still be who a draft or the last message was for: the picker shows, and asks
        (people.length > 1 || gone || choose) && (
          <select className="talk-to" aria-label="Send to" value={choose ? "?" : to} onChange={(e) => aim({ to: e.target.value })}>
            {choose && <option value="?" disabled>who?</option>}
            {gone && <option value={to} disabled>who?</option>}
            <option value="">all</option>
            {people.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
          </select>
        )
      ) : choose ? (
        <select className="talk-to" aria-label="Send to" value="?" onChange={(e) => aim({ priv: e.target.value === "private" })}>
          <option value="?" disabled>who?</option>
          <option value="all">all</option>
          <option value="private">neon1 only</option>
        </select>
      ) : (
        <button type="button" className={`n1chat-tool talk-priv${priv ? " on" : ""}`} aria-pressed={priv} title="Only neon1 sees it" onClick={() => aim({ priv: !priv })}>private</button>
      )}
      <button type="submit" className="n1chat-send" disabled={busy}>send</button>
    </form>
  );
}


/** One organization's conversation. `active` is true while the panel shows it: only then is it read, which marks it seen */
function Thread({ org, me, operator, active, inbox, note }: { org: ChatOrg; me: string; operator: boolean; active: boolean; inbox: () => void; note?: string }) {
  const qc = useQueryClient();
  const log = useRef<HTMLDivElement>(null);
  const members = useMembers(org.id);
  const people = (members.data ?? []).filter((m) => m.status === "joined" && m.userId !== me).map((m) => ({ userId: m.userId, name: m.name || m.email }));
  const q = useQuery({ queryKey: ["chat", org.id], queryFn: () => read<ChatView>(`/t/${org.id}/chat`, VIEW_SHAPE), enabled: active, refetchInterval: POLL });
  const messages = (q.data?.messages ?? []).filter((m) => chatVisibleTo(m, me, operator));
  // The newest message stays in view
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages.length, org.id]);
  const who = (id: string) => people.find((p) => p.userId === id)?.name ?? "member";
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ["chat", org.id] }), qc.invalidateQueries({ queryKey: ["chat", "unread"] })]);
  const send = async (text: string, how: { private?: boolean; to?: string }) => {
    const r = await apiOnce<{ message: ChatMessage }>(`/t/${org.id}/chat`, { text, ...how });
    // The sent message shows at once, without waiting for the refresh below
    qc.setQueryData<ChatView>(["chat", org.id], (v) => (v ? { ...v, messages: [...v.messages.filter((m) => m.id !== r.message.id), r.message] } : v));
    await refresh();
  };
  const edit = async (id: string, text: string) => { await api(`/t/${org.id}/chat/${id}`, { method: "PATCH", body: { text } }); await refresh(); };
  const toast = useToast();
  const act = async (call: () => Promise<unknown>, done: string) => { try { await call(); toast(done); await refresh(); } catch (e) { toast(problem(e)); } };
  const mod: Moderate = {
    blocks: q.data?.blocks ?? [],
    report: (id) => act(() => api(`/t/${org.id}/chat/${id}/report`, { method: "POST", body: {} }), "Reported to neon1"),
    mute: (uid) => act(() => api(`/t/${org.id}/chat/block/${uid}`, { method: "POST", body: { state: "muted", hours: 24 } }), `Muted ${who(uid)} for 24 hours`),
    ban: (uid) => act(() => api(`/t/${org.id}/chat/block/${uid}`, { method: "POST", body: { state: "banned" } }), `Banned ${who(uid)} from chat`),
    lift: (uid) => act(() => api(`/t/${org.id}/chat/block/${uid}`, { method: "DELETE" }), `Chat is back for ${who(uid)}`),
  };
  const h = q.data?.hours;
  return (
    <>
      {/* One short line above the conversation, which scrolls under it */}
      {operator && <p className="talk-hint"><button type="button" className="n1chat-tool" onClick={inbox}>inbox</button> {org.name}</p>}
      {h && !operator && <p className="talk-hint">{h.open ? "neon1 is reading now." : `neon1 next reads messages ${nextWindow(h.nextAt)}.`}{note ? ` ${note}` : ""}</p>}
      <div ref={log} className="n1chat-log" role="log" aria-live="polite">
        {q.isError && <Unread again={() => void q.refetch()} />}
        {messages.map((m) => <Bubble key={m.id + (m.editedAt ?? "")} m={m} me={me} operator={operator} who={who} edit={edit} mod={mod} />)}
      </div>
      <Composer org={org} operator={operator} people={people} block={q.data?.block} send={send} messages={messages} privateState={q.data?.privateState} />
    </>
  );
}


/** The neon1 tab: a member's own organization; for neon1, the inbox and any organization chosen from it */
export function Talk({ org, me, operator, active, pick, note, only }: { org: ChatOrg | undefined; me: string; operator: boolean; active: boolean; pick: (o: ChatOrg) => void; note?: string; only?: "potential" }) {
  const [inbox, setInbox] = useState(operator && !org);
  // Choosing an organization (from the inbox, or by moving to one) shows its conversation
  useEffect(() => { if (org) setInbox(false); }, [org?.id]);
  if (operator && (inbox || !org)) return <Inbox only={only} pick={(o) => { pick(o); setInbox(false); }} />;
  if (!org) return null;
  return <Thread org={org} me={me} operator={operator} active={active} inbox={() => setInbox(true)} note={note} />;
}


// The launcher's count of what is new from Pradeep (or, for neon1, from everyone): read now and then, never marking anything seen
export function useUnread(org: ChatOrg | undefined, operator: boolean, watching: boolean) {
  const q = useQuery({
    queryKey: ["chat", "unread", org?.id ?? "", operator],
    queryFn: async () => (operator
      ? (await api<{ threads: { ownerUnread: number }[] }>("/chat/inbox")).threads.reduce((n, t) => n + t.ownerUnread, 0)
      : (await api<{ unread: number }>(`/t/${org!.id}/chat/unread`)).unread),
    enabled: (operator || Boolean(org)) && !watching,
    refetchInterval: 60_000,
  });
  return watching ? 0 : q.data ?? 0;
}
