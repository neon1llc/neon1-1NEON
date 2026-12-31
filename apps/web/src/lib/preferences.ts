// apps/web/src/lib/preferences.ts - Loads and opens the shared preferences dialog (<n1-settings>, @neon1llc/ui/settings). It loads when its
// button is first pointed at or pressed, or long after the page is up, so the first screen never carries it.

import { prefs } from "./style.ts";


type Dialog = HTMLElement & { open: (from?: HTMLElement) => void };
let loading: Promise<Dialog | undefined> | undefined;


export function loadPreferences(): Promise<Dialog | undefined> {
  return (loading ||= Promise.all([import("@neon1llc/ui/settings"), import("@neon1llc/ui/privacy")]).then(([, { privacyPanel, ABOUT }]) => {
    // @neon1llc/ui says public pages only until its next version
    ABOUT.public = ["Visits, activity, sources, and returns are recorded on neon1.tech and, where that is allowed, inside 1NEON. Both follow the choice made there."];
    // Its "cookies: manage" row opens the privacy panel: sessions and preferences as on neon1.tech, which govern 1NEON's sign-in too
    privacyPanel({ sessions: true });
    const dialog = document.createElement("n1-settings") as Dialog;
    dialog.setAttribute("product", "1neon");
    // Named for what it is, as on neon1.tech
    dialog.setAttribute("noun", "preferences");
    dialog.setAttribute("cookies", "");
    // The page's own store, so the dialog opens on the look in use even before a choice is saved in this browser
    Object.assign(dialog, { prefs });
    // Into the place index.html keeps for it, so its arrival moves nothing else in the page
    (document.getElementById("preferences-window") ?? document.body).append(dialog);
    return dialog;
  }).catch(() => { loading = undefined; return undefined; }));
}


/** `from` gets the focus back when the dialog closes */
export async function openPreferences(from: HTMLElement) {
  (await loadPreferences())?.open(from);
}
