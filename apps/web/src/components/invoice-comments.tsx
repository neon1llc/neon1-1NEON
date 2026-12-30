// apps/web/src/components/invoice-comments.tsx - Comments and history on an invoice stay with the invoice, including when the client opens its own page.


import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { looksSecret, SECRET_HINT } from "@1neon/domain";
import { useState } from "react";
import { api } from "../lib/api.ts";
import { problem, useSubmit } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { Act } from "./act.tsx";
import { gate } from "./reads.tsx";
import { ago, Avatar, useAsk, useToast } from "./ui.tsx";
import { History, type HistoryEvent } from "./history.tsx";
import { useOrg } from "../lib/context.ts";


// A comment as the API returns it
interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  at: string;
  body: string;
}


/** The same item conversation shown in work panels, available beside the invoice. */
export function InvoiceComments({ projectId, invoiceId }: { projectId: string; invoiceId: string }) {
  const { org, may, mayOn } = useOrg();
  const toast = useToast();
  const ask = useAsk();
  const [note, setNote] = useState("");
  const [posting, runPost] = useSubmit();
  const path = `/t/${org.id}/projects/${projectId}/items/${invoiceId}/comments`;
  const thread = useQuery({
    queryKey: ["comments", invoiceId],
    queryFn: () => read<{ comments: Comment[]; history: HistoryEvent[] }>(path, { comments: "array", history: "array" }),
  });
  const send = () => runPost(async () => {
    const sent = note;
    try {
      await api(path, { method: "POST", body: { body: sent } });
      setNote((now) => now === sent ? "" : now);
      void thread.refetch();
    } catch (e) { toast(problem(e)); }
  });
  const remove = async (id: string) => {
    if (!(await ask({ title: "Delete this comment?", body: "It's deleted for everyone on this project.", yes: "Delete", danger: true }))) return;
    try {
      await api(`${path}/${id}`, { method: "DELETE" });
      void thread.refetch();
    } catch (e) { toast(problem(e)); }
  };
  return (
    <section className="content invoice-comments" aria-labelledby="invoice-comments-h">
      <h2 id="invoice-comments-h" className="section-h">Comments</h2>
      {gate([thread], { compact: true, what: "Loading comments…" })}
      {!!thread.data?.comments.length && <ul className="comments">
        {thread.data.comments.map((cm) => <li key={cm.id}>
          <Avatar id={cm.authorId} name={cm.authorName} size={24} />
          <div><b>{cm.authorName}</b> <time className="muted small">{ago(cm.at)}</time><p className="pre">{cm.body}</p></div>
          {mayOn(cm.authorId, "delete", "read") && <Act icon={Trash2} label="Delete" tone="danger" title="Delete comment" run={() => void remove(cm.id)} />}
        </li>)}
      </ul>}
      {may("comment") && <form className="comment-box" onSubmit={(e) => { e.preventDefault(); if (note.trim()) void send(); }}>
        <textarea aria-label="Write a comment" placeholder="Write a comment" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={4000} />
        <button className={`btn btn-sm ${note.trim() ? "btn-primary" : "btn-ghost"}`} disabled={!note.trim() || posting}>{posting ? "Sending…" : "Send"}</button>
      </form>}
      {looksSecret(note) && <p className="small warn-text" role="status">{SECRET_HINT}</p>}
      {!!thread.data?.history.length && <History events={thread.data.history} />}
    </section>
  );
}
