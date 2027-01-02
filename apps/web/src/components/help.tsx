// apps/web/src/components/help.tsx - Guidance: the welcome tour on first sign-in, the "?" help
// sheet on every page, and the short spotlight tours both start. What they show loads apart
// (help-sheet.tsx, lib/tour.ts).


// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { User } from "@1neon/domain";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { tab } from "@neon1llc/ui/browser-store";
import { api, DEMO, LIVE } from "../lib/api.ts";
import type { Me, OrgResponse } from "../lib/types.ts";
import { useToast } from "./ui.tsx";
import { limitedProspect } from "../lib/prospect.ts";
import { settled } from "../lib/settled.ts";


// The sheet, the welcome offer, and every page's words come once the first screen is in, or when first asked for if that is
// sooner. A download that fails is asked for again the next time
type Sheet = typeof import("./help-sheet.tsx");
let coming: Promise<Sheet> | undefined;
const sheetCode = () => (coming ??= import("./help-sheet.tsx").catch((e: unknown) => { coming = undefined; throw e; }));


// --- Spotlight tours ---------------------------------------------------------------


type Tour = typeof import("../lib/tour.ts");
let tour: Tour | undefined;
// Counts starts and ends, so a tour ended while its code is still loading never appears
let turn = 0;

/** End a tour that's showing without marking it done (the walkthrough rewinding past it) */
export function endTour() {
  turn++;
  tour?.end();
}

/** Run a spotlight tour. Its code loads with the first one (lib/tour.ts) */
function runTour(steps: (t: Tour) => Parameters<Tour["run"]>[0], onDone?: () => void) {
  const mine = ++turn;
  void import("../lib/tour.ts").then((t) => {
    tour = t;
    if (mine === turn) t.run(steps(t), onDone);
  });
}


// --- Help sheet, welcome dialog, and the context that opens them ------------------


// Opens the help sheet and starts the welcome tour from anywhere in the frame
const HelpCtx = createContext<{ open: () => void; welcomeTour: () => void }>({ open: () => undefined, welcomeTour: () => undefined });
export const useHelp = () => useContext(HelpCtx);


/** Provides the "?" sheet and the welcome tour, and offers the tour once per sign-in until it's done */
export function HelpProvider({ me, children }: { me: Me; children: ReactNode }) {
  const qc = useQueryClient();
  const toast = useToast();
  const loc = useLocation();
  const [sheet, setSheet] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const path = loc.pathname;
  const [help, setHelp] = useState<Sheet>();
  useEffect(() => { void settled(qc).then(sheetCode).then(setHelp).catch(() => undefined); }, [qc]);
  // The sheet or the tour, once its words are here
  const withWords = useCallback((then: (g: Sheet) => void) => {
    sheetCode().then((g) => { setHelp(g); then(g); }, () => toast("Help didn't load. Check your connection and try again."));
  }, [toast]);

  // The person's tour choice is kept with their account, so it follows them to every device
  const [name, setName] = useState("");
  const saveTour = useCallback(async (tour: NonNullable<User["tour"]>) => {
    const cur = qc.getQueryData<Me>(["me"]) ?? me;
    // A name typed in the welcome dialog is saved with the choice, so people show by name to others
    const named = !cur.user.name && name ? { name } : {};
    try {
      const user = await api<User>("/me", { method: "PATCH", body: { version: cur.user.version, tour, ...named } });
      qc.setQueryData(["me"], { ...cur, user });
    } catch {
      // Not saved: the offer simply comes back next time. A typed name is said, so it isn't taken as kept
      if (named.name) toast("Your name didn't save. Add it in your profile.");
    }
  }, [me, qc, name, toast]);

  // The organization in view, if any (Trin works inside one)
  const orgId = me.orgs.find((o) => o.slug === /^\/o\/([^/]+)/.exec(loc.pathname)?.[1])?.id;
  const withTrin = Boolean(me.trin && orgId);

  // The whole tour; finishing or closing it counts as done, since ? brings it back
  const welcomeTour = useCallback(() => {
    setSheet(false);
    setWelcome(false);
    withWords((h) => setTimeout(() => runTour((t) => t.welcomeSteps(h.pageTour(path), withTrin, me.operator), () => void saveTour("done")), 250));
  }, [path, saveTour, me.operator, withTrin, withWords]);

  // Offer the tour once per browser session while it's new or postponed
  useEffect(() => {
    // The interactive demo opens on the person's own work; the tour stays under Help. The walkthrough shows the offer as part of its story
    if (me.user.tour === "done") return;
    const offered = tab.text("1neon.tour-offered");
    // In the demo only the browser checks ask for the offer, to check the window itself
    if (offered === "1" || (DEMO && !LIVE && offered !== "ask")) return;
    // Someone who followed a link to one item came for that item: the tour waits for the next visit
    if (window.location.hash.startsWith("#item-")) return;
    // Someone who opened the new-project form came to write: the offer never lands on top of it
    if (window.location.pathname.endsWith("/projects/new")) return;
    // The flag is set when the offer shows, so a remount before then doesn't swallow it. If its code doesn't come, it waits
    // for the next visit
    let here = true;
    const t = setTimeout(() => void sheetCode().then((h) => {
      if (!here) return;
      setHelp(h);
      tab.setText("1neon.tour-offered", "1");
      setWelcome(true);
    }, () => undefined), 700);
    return () => { here = false; clearTimeout(t); };
  }, [me.user.tour]);

  const value = useMemo(() => ({ open: () => withWords(() => setSheet(true)), welcomeTour }), [welcomeTour, withWords]);
  // The organization in the address, once loaded, says whether this person sees the free-account page
  const free = limitedProspect(orgId ? qc.getQueryData<OrgResponse>(["org", orgId])?.org : undefined, me.operator);
  return (
    <HelpCtx.Provider value={value}>
      {children}
      {help && <>
        <help.HelpSheet open={sheet} onClose={() => setSheet(false)} path={path} free={free} trin={withTrin} onFull={welcomeTour}
          onTour={() => { setSheet(false); setTimeout(() => runTour(() => help.pageTour(path)), 250); }} />
        {/* Closing the offer is an answer too, kept with the account, so it isn't asked again on the next device */}
        <help.Welcome open={welcome} onClose={() => { setWelcome(false); void saveTour("done"); }} ask={!me.user.name} neon1={me.operator} onName={setName} onStart={welcomeTour}
          onPutOff={(tour) => { setWelcome(false); void saveTour(tour); }} />
      </>}
    </HelpCtx.Provider>
  );
}
