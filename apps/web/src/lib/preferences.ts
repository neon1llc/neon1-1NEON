// apps/web/src/lib/preferences.ts - Loads and opens the shared preferences dialog (<n1-settings>, lib/ui/settings.js). It loads when its
// button is first pointed at or pressed, or long after the page is up, so the first screen never carries it.


type Dialog = HTMLElement & { open: (from?: HTMLElement) => void };
let loading: Promise<Dialog | undefined> | undefined;


export function loadPreferences(): Promise<Dialog | undefined> {
  return (loading ||= import("./ui/settings.js").then(() => {
    const dialog = document.createElement("n1-settings") as Dialog;
    dialog.setAttribute("product", "1neon");
    // Named for what it is, as on neon1.tech. The pinned @neon1llc/ui takes the name as an attribute from 0.3.26: then this and the line below go
    Object.assign(dialog, { title: () => "Preferences" });
    // Right after the app, so it stands in one place whether Neo's window or it loads first
    (document.getElementById("root") ?? document.body.lastElementChild)?.after(dialog);
    return dialog;
  }).catch(() => { loading = undefined; return undefined; }));
}


/** `from` gets the focus back when the dialog closes */
export async function openPreferences(from: HTMLElement) {
  const dialog = await loadPreferences();
  dialog?.open(from);
  const only = dialog?.querySelector(".n1-use > span");
  if (only) only.textContent = "Use these preferences only on 1NEON";
}
