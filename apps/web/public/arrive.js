// apps/web/public/arrive.js - Runs before the first paint. neon1.tech's pages cross-fade into the next
// page (@view-transition in shared/neon1.css, which this app loads too), so arriving from the site is
// the browser's one fade and nothing here adds another. It's a plain script because the page's CSP
// allows only same-origin scripts, never inline ones.


// The app's bundle failing to load (offline, blocked, or a stale page after a deploy) would leave a
// blank screen, so the shell's plain fallback message is shown instead. Script errors don't bubble,
// so this listens in the capture phase
addEventListener("error", (e) => {
  const el = e.target;
  if (!(el instanceof HTMLScriptElement || el instanceof HTMLLinkElement) || !/\/1NEON\/assets\//.test(el.src || el.href || "")) return;
  const msg = document.getElementById("boot-failed");
  if (msg) msg.hidden = false;
}, true);


// Set the public look before paint, using the same mode migration as the site and lib/style.ts
try {
  const style = localStorage.getItem("neon1.style");
  const sentinel = style === "sentinel" || style === "business";
  const old = localStorage.getItem(sentinel ? "neon1.theme.business" : "neon1.theme");
  const mode = localStorage.getItem("neon1.mode");
  const dark = mode === "dark" || (mode !== "light" && ["matrix", "lamp", "plugged", "desert-of-the-real"].includes(old));
  if (sentinel) document.documentElement.setAttribute("data-style", "sentinel");
  document.documentElement.setAttribute("data-theme", dark ? "matrix" : "awake");
} catch { /* storage blocked: the app sets its look once it loads */ }


// The shared preference record (theme, mode, size; lib/ui/prefs.js): this product's own copy, else the n1_look cookie
// ("theme.mode.scale.motion") or its mirror. Paints the pair, the mode and the size before the first frame
try {
  const THEMES = ["sentinel", "matrix", "harbor", "ember", "dusk", "ink"];
  const parse = (t) => { const m = /^([a-z]+)\.(light|dark|system)(?:\.(\d{3,4}))?(?:\.([fr]))?(?:\.c(\d{3}))?$/.exec(t || ""); return m && THEMES.includes(m[1]) ? { theme: m[1], mode: m[2], scale: m[3] ? (m[3].length === 4 ? Number(m[3]) / 10 : Number(m[3])) : 100, content: m[5] ? Number(m[5]) : 100 } : null; };
  const json = (k) => { try { const j = JSON.parse(localStorage.getItem(k) || "null"); return j && THEMES.includes(j.theme) ? j : null; } catch { return null; } };
  const cookie = /(?:^|;\s*)n1_look=([^;]*)/.exec(document.cookie);
  const rec = json("neon1.prefs.1neon") || (cookie && parse(cookie[1])) || json("neon1.prefs");
  if (rec) {
    const root = document.documentElement;
    const dark = rec.mode === "dark" || (rec.mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    if (rec.theme === "matrix") root.removeAttribute("data-style"); else root.setAttribute("data-style", "sentinel");
    root.setAttribute("data-theme", dark ? "matrix" : "awake");
    root.setAttribute("data-pair", rec.theme); root.setAttribute("data-pair-mode", dark ? "dark" : "light");
    if (["harbor", "ember", "dusk", "ink"].includes(rec.theme)) root.setAttribute("data-rule", "blend"); else root.removeAttribute("data-rule");
    if (rec.theme === "matrix") root.setAttribute("data-effects", "matrix"); else root.removeAttribute("data-effects");
    if (rec.scale && rec.scale !== 100) root.style.setProperty("--ctl-user", String(rec.scale / 100));
    if (rec.content && rec.content !== 100) root.style.setProperty("--content-user", String(rec.content / 100));
  }
} catch { /* the app paints from the record once it loads */ }


// Start the session check now, before the bundle arrives: the app's first read of /me takes this answer
// (lib/api.ts), so on a slow phone the request no longer waits behind the script. Real portal only; the
// demo, the walkthroughs, and a branch preview answer in the browser
if (/^\/1NEON(\/|$)/.test(location.pathname) && !/^\/1NEON\/(demo|live)(\/|$)/.test(location.pathname) && !/\.html$/.test(location.pathname)) {
  try {
    window.__n1me = fetch("/1NEON/api/me", { headers: { "x-1neon": "1" }, credentials: "same-origin" });
    // Unhandled if the app never asks (a stale tab): the failure belongs to the app's own retry
    window.__n1me.catch(() => undefined);
  } catch { /* no fetch: the app asks for itself */ }
}


// Last seen signed in, on Home: fetch Home's page code now too, so it arrives beside the bundle, not after
// the session check and the route. The build lists the files in the page's home-chunks tag
try {
  const home = /^\/1NEON\/(o\/[^/]+\/workspace)?\/?$/.test(location.pathname);
  const list = document.querySelector('meta[name="home-chunks"]');
  if (home && list && localStorage.getItem("1neon.last") === "in") {
    for (const href of list.content.split(",")) {
      const link = document.createElement("link");
      link.rel = "modulepreload";
      link.href = href;
      document.head.appendChild(link);
    }
  }
} catch { /* the page code loads when the route needs it */ }
