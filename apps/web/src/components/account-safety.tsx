// apps/web/src/components/account-safety.tsx - Your devices, recent account activity, and your own data, on the profile.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, lazy, Suspense } from "react";
import { useLocation } from "react-router";
import { api } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";
import { lessMotion } from "../lib/motion.ts";
import { saveFile } from "../lib/save-file.ts";
import { useAsk, useToast } from "./ui.tsx";


// The calendar rows load only for someone who has an address (components/calendar-addresses.tsx)
const CalendarAddresses = lazy(() => import("./calendar-addresses.tsx").then((m) => ({ default: m.CalendarAddresses })));


interface Safety {
  devices: { id: string; name: string; place: string; lastSeen: string; current: boolean }[];
  // Private calendar addresses, which read without a sign-in: one per organization, never the address itself
  feeds?: { tenantId: string; org: string; createdAt: string; lastReadAt?: string }[];
  activity: { action: string; summary: string; at: string }[];
  passkeys: { id: string; name: string; added?: string }[] | null;
  held: string | null;
  // When neon1 was asked to delete the account, while that request stands
  deletionAsked?: string | null;
}

const useSafety = () => useQuery({ queryKey: ["safety"], queryFn: () => api<Safety>("/me/security") });

const when = (at: string, zone?: string) => new Date(at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: zone });


/** The passkeys on the account, each removable; shown under Passkey in Two-step verification */
export function Passkeys({ zone, onRemoved }: { zone?: string; onRemoved: () => void }) {
  const { data } = useSafety();
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const remove = async (id: string) => {
    if (!(await ask({ title: "Remove this passkey?", body: "It can no longer sign in or confirm it's you.", yes: "Remove", danger: true }))) return;
    try {
      await api(`/me/passkeys/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Passkey removed.");
      void qc.invalidateQueries({ queryKey: ["safety"] });
      onRemoved();
    } catch (e) {
      toast(problem(e));
    }
  };
  return (
    <>
      {data?.passkeys?.map((p) => (
        <li key={p.id}>
          <span className="muted">{p.name}{p.added ? `, added ${when(p.added, zone)}` : ""}</span>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => void remove(p.id)}>Remove</button>
        </li>
      ))}
    </>
  );
}


export function AccountSafety({ zone }: { zone?: string }) {
  const { data, isError } = useSafety();
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const [all, setAll] = useState(false);
  // The profile lands on an address's spot as it opens, before these cards are drawn, so they land on their own
  const { hash } = useLocation();
  const drawn = Boolean(data);
  useEffect(() => {
    if (drawn && ["#devices", "#activity"].includes(hash)) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: lessMotion() ? "auto" : "smooth" });
  }, [drawn]); // a later change of address is the profile's own to follow
  const signOut = async (id: string, name: string) => {
    if (!(await ask({ title: `Sign out ${name}?`, body: "It will need to sign in again.", yes: "Sign out", danger: true }))) return;
    try {
      await api(`/me/security/devices/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Signed out.");
    } catch (e) {
      toast(problem(e));
    }
    void qc.invalidateQueries({ queryKey: ["safety"] });
  };
  const everywhere = async () => {
    if (!(await ask({ title: "Sign out everywhere?", body: "Every device, this one included, will need to sign in again.", yes: "Sign out everywhere", danger: true }))) return;
    try {
      const { redirect } = await api<{ redirect: string }>("/me/security/signout-all", { method: "POST", body: {} });
      location.assign(redirect);
    } catch (e) {
      toast(problem(e));
    }
  };
  if (isError) return <div className="card small" id="devices"><h2 className="card-h">Your devices</h2><p className="muted">Couldn't load. Reload to try again.</p></div>;
  if (!data) return null;
  const activity = all ? data.activity : data.activity.slice(0, 5);
  // A sign-in with no browser record (a preview) still shows the browser in hand, never an empty list
  const devices = data.devices.length ? data.devices : [{ id: "", name: "This browser", place: "", lastSeen: "", current: true }];
  return (
    <>
      <div className="card small security" id="devices">
        <header className="card-top"><h2 className="card-h">Your devices</h2></header>
        {data.held && (
          <p className="helper warn">Agreement, payment, and people changes are held until {when(data.held, zone)} after a reported sign-in. <button data-content="" className="linkish small" type="button" onClick={() => dispatchEvent(new CustomEvent("1neon:confirm"))}>Use your passkey</button></p>
        )}
        <ul className="factors">
          {devices.map((d) => (
            <li key={d.id}>
              <span><b>{d.name}</b><br /><span className="muted">{d.place ? `${d.place} · ` : ""}{d.lastSeen && when(d.lastSeen, zone)}</span></span>
              {d.current ? <span className="tag client">this device</span> : <button className="btn btn-ghost btn-sm" type="button" onClick={() => void signOut(d.id, d.name)}>Sign out</button>}
            </li>
          ))}
          {/* A calendar app holding a private address reads without signing in, so it is listed with the devices */}
          {data.feeds && <Suspense><CalendarAddresses /></Suspense>}
        </ul>
        <div className="actions"><button className="btn btn-ghost btn-sm" type="button" onClick={() => void everywhere()}>Sign out everywhere</button></div>
      </div>
      {data.activity.length > 0 && (
        <div className="card small security" id="activity">
          <header className="card-top"><h2 className="card-h">Recent activity</h2></header>
          <ul className="factors">
            {activity.map((a) => (
              <li key={`${a.at}${a.action}`}><span>{a.summary}</span><span className="muted">{when(a.at, zone)}</span></li>
            ))}
          </ul>
          {!all && data.activity.length > activity.length && <div className="actions"><button data-content="" className="linkish small" type="button" onClick={() => setAll(true)}>Show all</button></div>}
        </div>
      )}
    </>
  );
}


/** A copy of your own data, and asking neon1 to delete the account: two rows of the profile's Account card */
export function YourData({ zone, neon1 }: { zone?: string; neon1: boolean }) {
  const { data } = useSafety();
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const mine = await api<{ madeAt: string }>("/me/export");
      saveFile(new Blob([JSON.stringify(mine, null, 2)], { type: "application/json" }), `1neon-my-data-${mine.madeAt.slice(0, 10)}.json`);
      void qc.invalidateQueries({ queryKey: ["safety"] });
    } catch (e) {
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const askDeletion = async () => {
    if (!(await ask({ title: "Ask neon1 to delete your account?", body: "neon1 answers by email within 30 days and says what goes and what has to stay. Your organization keeps its projects.", yes: "Ask neon1", danger: true }))) return;
    try {
      await api("/me/deletion-request", { method: "POST", body: {} });
      toast("Asked. neon1 will email you.");
    } catch (e) {
      toast(problem(e));
    }
    void qc.invalidateQueries({ queryKey: ["safety"] });
  };
  return (
    <>
      <div className="settings-row">
        <span><b>Your data</b><br /><span className="muted">Your profile, messages, and activity, as JSON.</span></span>
        <span className="actions"><button className="btn btn-ghost btn-sm" type="button" disabled={busy} onClick={() => void download()}>{busy ? "Preparing…" : "Download"}</button></span>
      </div>
      {!neon1 && (
        <div className="settings-row">
          <span><b>Delete your account</b><br /><span className="muted">{data?.deletionAsked ? `Asked ${when(data.deletionAsked, zone)}. neon1 will email you.` : "neon1 answers by email within 30 days."}</span></span>
          {!data?.deletionAsked && <span className="actions"><button className="btn btn-ghost btn-sm" type="button" onClick={() => void askDeletion()}>Ask neon1</button></span>}
        </div>
      )}
    </>
  );
}
