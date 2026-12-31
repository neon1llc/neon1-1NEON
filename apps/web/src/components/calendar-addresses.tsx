// apps/web/src/components/calendar-addresses.tsx - Account safety's rows for private calendar addresses (calendar-subscribe.tsx):
// a calendar app holding one reads without signing in, so each is listed with the devices, by organization and never
// by the address itself, with a way to turn it off. Loaded only for someone who has one.


import { useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.ts";
import { useSession } from "../lib/context.ts";
import { problem } from "../lib/hooks.ts";
import { useAsk, useToast } from "./ui.tsx";


// A read is kept to the hour, so it is said without minutes (lib/calendar-read.ts says the same in the Subscribe panel)
const when = (at: string, zone?: string, minute = true) => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", ...(minute ? { minute: "2-digit" } : {}), timeZone: zone });


/** One row per address, inside the devices list */
export function CalendarAddresses() {
  const zone = useSession().user.timeZone;
  const qc = useQueryClient();
  // What Account safety already loaded (its "safety" read); it draws these rows again whenever that changes
  const list = qc.getQueryData<{ feeds?: { tenantId: string; org: string; createdAt: string; lastReadAt?: string }[] }>(["safety"])?.feeds ?? [];
  const toast = useToast();
  const ask = useAsk();
  const off = async (tid: string, org: string) => {
    if (!(await ask({ title: `Turn off the calendar address for ${org}?`, body: "A calendar using it shows nothing from then on.", yes: "Turn off", danger: true }))) return;
    try {
      await api(`/me/security/calendar/${encodeURIComponent(tid)}`, { method: "DELETE" });
      toast("Turned off.");
    } catch (e) {
      toast(problem(e));
    }
    void qc.invalidateQueries({ queryKey: ["safety"] });
    void qc.invalidateQueries({ queryKey: ["calendar-feed", tid] });
  };
  return (
    <>
      {list.map((f) => (
        <li key={f.tenantId} data-calendar="">
          <span><b>Calendar address</b><br /><span className="muted">{f.org} · {f.lastReadAt ? `last read ${when(f.lastReadAt, zone, false)}` : `made ${when(f.createdAt, zone)}, not read yet`}</span></span>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => void off(f.tenantId, f.org)}>Turn off</button>
        </li>
      ))}
    </>
  );
}
