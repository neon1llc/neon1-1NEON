// apps/web/src/components/SiteFrame.tsx - neon1.tech's own bar, footer, and landing background around 1NEON's public screens. The site serves them as
// one element, /shared/site-frame.js (neon1-site scripts/site-frame/element.js; public/arrive.js loads it before the app), so nothing of them is kept here.


import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router";
import { onScreen } from "../lib/settled.ts";


declare module "react" {
  namespace JSX {
    interface IntrinsicElements { "n1-frame": HTMLAttributes<HTMLElement> & { product: string; landing?: "" } }
  }
}


/** Ask for the site's frame, unless the page already did; done once it can draw, or can't be loaded */
export function siteFrame(): Promise<void> {
  return (window.__n1frame ??= new Promise((done) => {
    const s = document.createElement("script");
    s.type = "module"; s.src = "/shared/site-frame.js";
    s.onload = s.onerror = () => done();
    setTimeout(done, 5_000);
    document.head.append(s);
  }));
}


/** The frame. `landing` puts what is behind neon1.tech's first screen, in the look in use, behind the page */
export function SiteFrame({ landing = false, children }: { landing?: boolean; children: ReactNode }) {
  // A public screen is drawn: what waits for the first screen may start (lib/settled.ts)
  useEffect(onScreen, []);
  // Until the element is known, only its ground: drawn sooner, the page would stand bare and then move into the frame
  const [known, setKnown] = useState(() => Boolean(customElements.get("n1-frame")));
  useEffect(() => { if (!known) void siteFrame().then(() => setKnown(true)); }, [known]);
  if (!known) return <div className={landing ? "signin" : "content"} aria-busy="true" />;
  return <n1-frame product="1neon" {...(landing ? { landing: "" as const } : {})}>{children}</n1-frame>;
}


/** 1NEON's own public pages, at the end of each of them: the site's footer is the same everywhere, so it doesn't list them. How the row looks
    comes with the frame (neon1-site scripts/site-frame/login.css) */
export function PublicLinks() {
  return (
    <nav className="n1-links clear-of-neo" aria-label="1NEON public pages" data-landing-quiet="">
      <Link to="/faqs" viewTransition>FAQs</Link>
      <Link to="/example" viewTransition>Sample project</Link>
      <Link to="/agreement" viewTransition>Service agreement</Link>
    </nav>
  );
}
