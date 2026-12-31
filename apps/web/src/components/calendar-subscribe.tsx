// apps/web/src/components/calendar-subscribe.tsx - Subscribe, under Home's calendar: a private address a calendar app
// reads this person's dates from and keeps current. The address is shown once, when it is made, because 1NEON keeps
// only a fingerprint of it; after that the panel says when it was made and last read, and offers Replace and
// Turn off. Loaded on the first press of Subscribe.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Power, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { api } from "../lib/api.ts";
import { problem, useSubmit } from "../lib/hooks.ts";
import { lastRead } from "../lib/calendar-read.ts";
import { lessMotion } from "../lib/motion.ts";
import { Act, Acts } from "./act.tsx";
import { useAsk, useToast } from "./ui.tsx";


/** GET /t/:tid/calendar/feed: whether this person may have an address here, and theirs if they do */
interface FeedState { available: boolean; feed?: { createdAt: string; lastReadAt?: string } | null }

const when = (at: string, zone?: string) => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: zone });

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);


/** The Subscribe panel for one organization */
export function CalendarSubscribe({ tid, zone, close }: { tid: string; zone?: string; close: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const [pending, run] = useSubmit();
  // The address, only while this panel that made it is open; the help link beside it opens in a new tab so the address isn't lost
  // The FAQ it opens gives each app's steps as its maker words them (checked 12-30-2026): support.google.com/calendar/answer/37100,
  // support.microsoft.com/en-US/Outlook/import-or-subscribe-to-a-calendar-in-outlook-com-or-outlook-on-the-web, support.apple.com/102301
  const [url, setUrl] = useState<string>();
  const state = useQuery({ queryKey: ["calendar-feed", tid], queryFn: () => api<FeedState>(`/t/${tid}/calendar/feed`) });
  const feed = state.data?.feed;
  // The panel opens under the month, which can be past the card's own end: bring it into view when it opens and when it grows
  const box = useRef<HTMLDivElement>(null);
  const shape = state.data ? `${Boolean(url)}${Boolean(feed)}` : "";
  useEffect(() => { box.current?.scrollIntoView({ block: "nearest", behavior: lessMotion() ? "auto" : "smooth" }); }, [shape]);
  const again = () => void qc.invalidateQueries({ queryKey: ["calendar-feed", tid] });

  const make = (replace: boolean) => void run(async () => {
    if (replace && !(await ask({ title: "Replace the address?", body: "The old address stops at once. A calendar using it shows nothing until it has the new one.", yes: "Replace" }))) return;
    try {
      const made = await api<{ url: string }>(`/t/${tid}/calendar/feed`, { method: "POST", body: {} });
      setUrl(made.url);
      again();
      void qc.invalidateQueries({ queryKey: ["safety"] });
    } catch (e) { toast(problem(e)); }
  });
  const off = () => void run(async () => {
    if (!(await ask({ title: "Turn off the address?", body: "A calendar using it shows nothing from then on.", yes: "Turn off", danger: true }))) return;
    try {
      await api(`/t/${tid}/calendar/feed`, { method: "DELETE" });
      setUrl(undefined);
      toast("Turned off.");
      again();
      void qc.invalidateQueries({ queryKey: ["safety"] });
    } catch (e) { toast(problem(e)); }
  });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url!);
      toast("Copied.");
    } catch {
      toast("Select the address and copy it.");
    }
  };

  return (
    <div ref={box} className="cal-day cal-sub" role="region" aria-label="Subscribe">
      <div className="cal-day-head">
        <b>Subscribe</b>
        <span className="spacer" />
        <button type="button" className="icon-act" onClick={close} aria-label="Close Subscribe" title="Close"><X size={18} aria-hidden="true" /></button>
      </div>
      {state.isError && <p className="muted small">Couldn't load. Close and try again.</p>}
      {state.data && !state.data.available && <p className="muted small">A private calendar address is for a client's own people.</p>}
      {state.data?.available && url && (
        <>
          <div className="cal-sub-url">
            <input readOnly value={url} aria-label="Your private calendar address" onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => void copy()}><Copy size={16} aria-hidden="true" /> Copy</button>
          </div>
          <p className="helper">Paste it where your calendar app adds a calendar by address. <Link to="/faqs#can-my-own-calendar-keep-1neon-s-dates-current" target="_blank" rel="noopener">Where that is</Link>. It's shown this once. Anyone holding it can read these dates, so don't forward it. Calendar apps look for changes on their own schedule, from minutes to more than a day.</p>
        </>
      )}
      {state.data?.available && !url && !feed && (
        <>
          <p className="small">Your calendar app shows every date you can see here, and keeps them current.</p>
          <p className="helper">You get a private address. Anyone holding it can read these dates, so don't forward it. It shows titles, as written, and dates. Making one takes a second step, such as a passkey.</p>
          <div className="form-acts"><button type="button" className="btn btn-primary btn-sm" disabled={pending} onClick={() => make(false)}>{pending ? "Making…" : "Get the address"}</button></div>
        </>
      )}
      {state.data?.available && !url && feed && (
        <div className="cal-sub-on">
          <span className="t">On since {when(feed.createdAt, zone)}<small>{feed.lastReadAt ? cap(lastRead(feed.lastReadAt, feed.createdAt, zone)) : "Not read by a calendar yet"}</small></span>
          <Acts>
            <Act icon={RefreshCw} label="Replace" title="Replace the address with a new one" disabled={pending} run={() => make(true)} />
            <Act icon={Power} label="Turn off" tone="danger" title="Turn off the address" disabled={pending} run={off} />
          </Acts>
        </div>
      )}
      {state.data?.available && !url && feed && <p className="helper">The address isn't kept, so it can't be shown again. Replace makes a new one.</p>}
    </div>
  );
}
