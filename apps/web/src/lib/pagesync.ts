// apps/web/src/lib/pagesync.ts - Keeps one page's Yjs document in step with the API. Local edits queue
// as Yjs updates and go out a moment after typing stops; every couple of seconds (while the tab is
// visible) the page asks for what others wrote. A failed send keeps its updates for the next try, so
// nothing typed is lost to a dropped connection. The server merges (routes/pages.ts).


import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";
import { api, HttpError } from "./api.ts";
import { problem } from "./hooks.ts";


// How often an open page asks for others' changes, and how long after a keystroke it sends
const POLL_MS = 2_000;
const SEND_MS = 500;
// Updates this page applied from the server, so they aren't sent back
const REMOTE = Symbol("remote");

// Yjs updates travel as base64
const enc = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const dec = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));


/** Someone else with the page open */
export interface Here {
  id: string;
  name: string;
}

/** A page as the API lists it */
export interface PageMeta {
  id: string;
  projectId?: string;
  title: string;
  preview: string;
  updatedAt: string;
  updatedBy: string;
  version: number;
  // The page's saved copy in Files, once there is one; lists only say whether there is
  file?: { id: string; name: string; savedAt: string; state: string };
  saved?: boolean;
}


/**
 * One page's live document. `path` is the page's API path; `text` gives the plain copy sent with
 * changes. Returns the Y.Doc (for the editor), whether it loaded, who else is here, and a problem
 * worth showing (a failed send keeps retrying underneath)
 */
export function usePageSync(path: string, text: () => string | undefined) {
  const doc = useMemo(() => new Y.Doc(), [path]);
  const [ready, setReady] = useState(false);
  const [here, setHere] = useState<Here[]>([]);
  const [trouble, setTrouble] = useState<string>();
  const [meta, setMeta] = useState<PageMeta>();
  const qc = useQueryClient();
  const textRef = useRef(text);
  textRef.current = text;

  useEffect(() => {
    let alive = true;
    let pending: Uint8Array[] = [];
    let busy = false;
    let flying = 0; // updates in the request now out: unsent until it answers
    let again = false;
    let sendTimer: ReturnType<typeof setTimeout> | undefined;
    setReady(false);
    setTrouble(undefined);

    // The plain copy; a page that can't give one still sends its changes
    const plain = () => { try { return textRef.current()?.slice(0, 40_000); } catch { return undefined; } };

    // One round trip: send what's queued with this copy's state, apply what comes back
    async function sync() {
      if (!loaded) return load();
      if (busy) { again = true; return; }
      busy = true;
      const out = pending;
      pending = [];
      flying = out.length;
      try {
        const r = await api<{ update: string; here: Here[] }>(`${path}/sync`, {
          method: "POST",
          body: { update: out.length ? enc(Y.mergeUpdates(out)) : undefined, vector: enc(Y.encodeStateVector(doc)), text: out.length ? plain() : undefined },
        });
        Y.applyUpdate(doc, dec(r.update), REMOTE);
        if (alive) { setHere(r.here); setTrouble(undefined); }
        // The project's Overview shows how the page starts, so its copy is out of date: read again now if it's open, or when it next opens
        if (out.length) void qc.invalidateQueries({ queryKey: ["pages"], refetchType: alive ? "none" : "active" });
      } catch (e) {
        // Keep the unsent changes in front of anything typed meanwhile
        pending = [...out, ...pending];
        if (alive) setTrouble(e instanceof HttpError ? problem(e) : "Can't reach 1NEON. Your changes are kept and will be sent.");
        // The page was left, so no poll will try again: keep trying until they land, unless the API refuses them
        else if (pending.length && !(e instanceof HttpError && e.status < 500)) setTimeout(() => void sync(), 5_000);
      } finally {
        busy = false;
        flying = 0;
        // Changes made while that was out go now, whether or not the page is still open
        if (again) { again = false; if (alive || pending.length) void sync(); }
      }
    }

    // Local edits queue and go out shortly after typing stops
    const onUpdate = (u: Uint8Array, origin: unknown) => {
      if (origin === REMOTE) return;
      pending.push(u);
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => void sync(), SEND_MS);
    };

    // Load, then start listening and polling; a load that fails is tried again by the same poll
    let loaded = false, loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        const x = await api<PageMeta & { state: string; here: Here[] }>(path);
        if (!alive) return;
        if (x.state) Y.applyUpdate(doc, dec(x.state), REMOTE);
        setMeta(x);
        setHere(x.here);
        doc.on("update", onUpdate);
        setReady(true);
        setTrouble(undefined);
        loaded = true;
      } catch (e) {
        if (alive) setTrouble(e instanceof HttpError ? problem(e) : "Can't reach 1NEON.");
      } finally {
        loading = false;
      }
    }
    void load();
    const poll = setInterval(() => { if (!document.hidden && alive) void sync(); }, POLL_MS);
    const back = () => { if (!document.hidden && alive) void sync(); };
    document.addEventListener("visibilitychange", back);
    // Leaving with changes still queued: send them now
    const flush = () => { if (pending.length) void sync(); };
    window.addEventListener("pagehide", flush);
    // Closing the tab while something is unsent asks first
    const hold = (e: BeforeUnloadEvent) => { if (pending.length || flying) e.preventDefault(); };
    window.addEventListener("beforeunload", hold);

    return () => {
      alive = false;
      flush();
      clearInterval(poll);
      clearTimeout(sendTimer);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", hold);
      doc.off("update", onUpdate);
    };
  }, [doc, path, qc]);

  return { doc, ready, here, trouble, meta };
}
