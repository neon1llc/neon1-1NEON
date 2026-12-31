// apps/web/public/arrive.js - Runs before the first paint. neon1.tech's pages cross-fade into the next
// page (@view-transition in shared/neon1.css, which this app loads too), so arriving from the site is
// the browser's one fade and nothing here adds another. It's a plain script because the page's CSP
// allows only same-origin scripts, never inline ones.


// The page comes with a plain "didn't finish loading" message showing, for a visitor whose connection drops before
// any script arrives. This script arrived, so it puts the message away before the first paint. A file of the app that
// then fails (offline, blocked, or a stale page after a deploy) brings it back. Script errors don't bubble, so this
// listens in the capture phase
let failed = false;
const message = () => document.getElementById("boot-failed");
const parsed = new MutationObserver(() => {
  const msg = message();
  if (!msg) return;
  parsed.disconnect();
  msg.hidden = !failed;
});
parsed.observe(document.documentElement, { childList: true, subtree: true });
addEventListener("error", (e) => {
  const el = e.target;
  if (!(el instanceof HTMLScriptElement || el instanceof HTMLLinkElement) || !/\/1NEON\/assets\//.test(el.src || el.href || "")) return;
  failed = true;
  const msg = message();
  if (msg) msg.hidden = false;
}, true);


// With preferences switched off in neon1.tech's privacy panel, display settings last only as long as the tab (@neon1llc/ui/prefs)
const saved = () => {
  const m = /(?:^|;\s*)n1_keep=([a-z]*)/.exec(document.cookie);
  return (m ? m[1] : localStorage.getItem("neon1.privacy.keep") || "on").includes("p") ? sessionStorage : localStorage;
};
window.neon1Display = saved;   // neon1.tech's rain module keeps its settings there too

// Set the public look before paint, using the same mode migration as the site and lib/style.ts
try {
  const style = saved().getItem("neon1.style");
  // Sentinel until Matrix is picked, as lib/style.ts reads it
  const sentinel = style !== "matrix" && style !== "stylized";
  const old = saved().getItem(sentinel ? "neon1.theme.business" : "neon1.theme");
  const mode = saved().getItem("neon1.mode");
  const dark = mode === "dark" || (mode !== "light" && ["matrix", "lamp", "plugged", "desert-of-the-real"].includes(old));
  const root = document.documentElement;
  root.setAttribute("data-pair", sentinel ? "sentinel" : "matrix"); root.setAttribute("data-pair-mode", dark ? "dark" : "light");
  if (sentinel) root.removeAttribute("data-effects"); else root.setAttribute("data-effects", "matrix");
} catch { /* storage blocked: the app sets its look once it loads */ }


// The shared preference record (theme, mode, size; @neon1llc/ui/prefs): this product's own copy, else the n1_look cookie
// ("theme.mode.scale.motion") or its mirror. Paints the pair, the mode and the size before the first frame
try {
  const THEMES = ["sentinel", "matrix", "harbor", "ember", "dusk", "ink"];
  const parse = (t) => { const m = /^([a-z]+)\.(light|dark|system)(?:\.(\d{3,4}))?(?:\.([fr]))?(?:\.c(\d{3}))?$/.exec(t || ""); return m && THEMES.includes(m[1]) ? { theme: m[1], mode: m[2], scale: m[3] ? (m[3].length === 4 ? Number(m[3]) / 10 : Number(m[3])) : 100, content: m[5] ? Number(m[5]) : 100 } : null; };
  const json = (k) => { try { const j = JSON.parse(saved().getItem(k) || "null"); return j && THEMES.includes(j.theme) ? j : null; } catch { return null; } };
  const cookie = /(?:^|;\s*)n1_look=([^;]*)/.exec(document.cookie);
  const rec = json("neon1.prefs.1neon") || (cookie && parse(cookie[1])) || json("neon1.prefs");
  if (rec) {
    const root = document.documentElement;
    const dark = rec.mode === "dark" || (rec.mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-pair", rec.theme); root.setAttribute("data-pair-mode", dark ? "dark" : "light");
    if (["harbor", "ember", "dusk", "ink"].includes(rec.theme)) root.setAttribute("data-rule", "blend"); else root.removeAttribute("data-rule");
    if (rec.theme === "matrix") root.setAttribute("data-effects", "matrix"); else root.removeAttribute("data-effects");
    if (rec.scale && rec.scale !== 100) root.style.setProperty("--ctl-user", String(rec.scale / 100));
    if (rec.content && rec.content !== 100) root.style.setProperty("--content-user", String(rec.content / 100));
  }
} catch { /* the app paints from the record once it loads */ }


// The site's bar and footer (/shared/site-frame.js) go around the public screens only. Someone last signed in here
// is almost certainly headed for the portal, which never draws them, so on a slow phone they stay out of its way
// until the session check says otherwise; everyone else gets them at once (components/site-frame.tsx waits for them)
const siteFrame = () => (window.__n1frame ||= new Promise((done) => {
  const s = document.createElement("script");
  s.type = "module"; s.src = "/shared/site-frame.js";
  // A frame that can't load leaves the page inside it bare, never blank
  s.onload = s.onerror = () => done();
  setTimeout(done, 5000);   // nor one that never answers
  document.head.append(s);
}));


// The build writes each section's code files here (vite.config.ts); empty in the dev server
const sections = { /* sections */ };
const fetchCode = (files) => {
  for (const f of files) {
    if (!f) continue;
    const l = document.createElement("link"), css = f.endsWith(".css");
    l.rel = css ? "preload" : "modulepreload"; if (css) l.as = "style";
    l.crossOrigin = ""; l.href = f;
    document.head.append(l);
  }
};
const code = (name) => fetchCode(((sections.of || {})[name] || []).map((i) => `/1NEON/assets/${sections.all[i]}`));


// Start the session check now, before the bundle arrives, and the section's reads as soon as it answers: the app's
// first read of each path takes the answer from here (lib/early.ts), so on a slow phone none of them waits behind the
// script. Real portal only; the demo, the walkthroughs, and a branch preview answer in the browser
const at = location.pathname;
let portal = false;
if (/^\/1NEON(\/|$)/.test(at) && !/^\/1NEON\/(demo|live)(\/|$)/.test(at) && !/\.html$/.test(at)) {
  try {
    const last = localStorage.getItem("1neon.last");
    portal = last === "in" && /^\/1NEON(\/?$|\/(o|all|me|contact)(\/|$))/.test(at);
  } catch { /* storage blocked: treated as signed out */ }
  try {
    const early = window.__n1early = {};
    // Unhandled if the app never asks (a stale tab): the failure belongs to the app's own retry
    const read = (path) => { const r = fetch("/1NEON/api" + path, { headers: { "x-1neon": "1" }, credentials: "same-origin" }); r.catch(() => undefined); early[path] = { at: Date.now(), r }; return r; };
    // A copy of an answer to look into; asked for before the app's own look, so the body is still there
    const look = (r) => (r.ok ? r.clone().json() : undefined);

    // What a section other than Home reads first. A wrong guess costs one unused answer, never a wrong page
    const all = { workflow: ["/all/projects"], clients: ["/clients", "/archives", "/prospects", "/suspensions"], settings: ["/platform"] };
    const section = (me, org, page) => {
      const t = `/t/${org.id}`;
      const [, key, view = "overview"] = /^projects\/([^/]+)(?:\/([a-z-]+))?$/.exec(page) || [];
      code(key && key !== "new" ? (["work", "plan", "updates"].includes(view) ? view : "project") : page);
      for (const p of ["", "/members", "/notifications"]) read(t + p);
      const list = read(`${t}/projects`);
      read("/status");
      if (page === "documents") read(`${t}/docs`);
      if (page === "settings" && (me.operator || org.access === "admin")) { read(`${t}/billing/method`); read(`${t}/billing/details`); }
      // One project: its key becomes an id through the list, then the project and what its view shows (pages/project.tsx)
      if (!key || key === "new") return;
      list.then(look).then((projects) => {
        const project = (projects || []).find((p) => p.key === key);
        if (!project || window.__n1app) return;
        const one = `${t}/projects/${project.id}`;
        read(one);
        if (view === "overview" || view === "work" || view === "plan") { read(`${one}/deliverables`); read(`${one}/parts`); }
        if (view === "overview") { read(`${one}/dates`); read(`${one}/pages`); }
        if (view === "work") { read(`${one}/labels`); read(`${t}/views`); }
      }).catch(() => undefined);
    };

    read("/me").then((r) => (r.ok ? look(r) : (siteFrame(), undefined))).then((me) => {
      if (!me || me.locked || window.__n1app) return;
      // The organization whose Home this opens, as App and lib/home-reads.ts choose it. An address that names nothing
      // becomes Home's own here, so the app's router starts on it instead of drawing once to be sent there
      const bare = /^\/1NEON\/?$/.test(at);
      const [, inSlug, inPage = ""] = /^\/1NEON\/o\/([^/]+)(?:\/(.*?))?\/?$/.exec(at) || [];
      const slug = bare ? (me.operator ? undefined : (me.orgs.find((o) => o.slug !== "neon1") || me.orgs[0] || {}).slug) : inSlug;
      const org = slug && me.orgs.find((o) => o.slug === slug);
      if (!org) {
        const [, across] = /^\/1NEON\/all\/([a-z]+)\/?$/.exec(at) || [];
        const paths = me.operator && Object.hasOwn(all, across || "") ? all[across] : /^\/1NEON(\/all)?\/me\/?$/.test(at) ? ["/me/security", "/me/credits"] : [];
        if (paths.length) for (const p of ["/status", ...paths]) read(p);
        if (paths.length) code(across === "settings" ? "all-settings" : across || "me");
        return;
      }
      if (org.off) return;
      if (!bare && inPage !== "workspace") return section(me, org, inPage);
      if (bare && !location.search && !location.hash) history.replaceState(history.state, "", `/1NEON/o/${slug}/workspace`);
      const waiting = new URLSearchParams(location.search).get("needs") === "all";
      const paths = ["", waiting ? "/workspace?waiting=all" : "/workspace", "/calendar", "/members", "/notifications", "/projects"];
      // Only a person who can write sees Next step, which is what asks
      if (!me.operator && (org.access === "editor" || org.access === "admin")) paths.push("/requests");
      for (const p of paths) read(`/t/${org.id}${p}`);
      read("/status");
      // A browser's first date formatter loads its calendar data, a noticeable wait on a slow phone. Home writes several
      // dates, so that happens here, while the code is still downloading
      setTimeout(() => { for (const l of ["en-US", undefined]) new Intl.DateTimeFormat(l, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(0); }, 0);
      // Home's page code too (named by the build, vite.config.ts), beside the bundle that will ask for it
      fetchCode(((document.querySelector('meta[name="home-chunks"]') || {}).content || "").split(","));
    }).catch(() => undefined);
  } catch { /* no fetch: the app asks for itself */ }
}
if (!portal) siteFrame();
