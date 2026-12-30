// apps/web/src/components/glitch.tsx - A word that glitches like a dropped Matrix signal, and the
// screen shown when 1NEON can't be reached.


import { useEffect } from "react";
import { SiteFrame } from "./site-frame.tsx";


/** Text that tears and splits in short bursts; still under reduced motion */
export function GlitchWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`glitch ${className}`} data-text={text}>
      {text}
    </span>
  );
}


/** The lost-signal screen: a glitching 1NEON and a retry that also runs on its own */
export function Offline({ onRetry, server }: { onRetry: () => void; server?: boolean }) {
  // Try again when the connection returns, and every 10 seconds while the page is in view
  useEffect(() => {
    const again = () => !document.hidden && onRetry();
    addEventListener("online", again);
    const timer = setInterval(again, 10_000);
    return () => {
      removeEventListener("online", again);
      clearInterval(timer);
    };
  }, [onRetry]);
  return (
    <SiteFrame landing>
    <main id="main" className="signin">
      {/* In the login box, since it stands where the sign-in does */}
      <section className="n1-login lost" role="alert" data-landing-center="">
        <h1 className="n1-logo word"><GlitchWord text="1NEON" /></h1>
        <h2 className="n1-name">{server ? "Something broke on our end." : "Lost the signal."}</h2>
        <p className="n1-lead">{server ? "Give it a moment. 1NEON will try again on its own." : "Check your connection. 1NEON will try again on its own."}</p>
        <form onSubmit={(e) => { e.preventDefault(); onRetry(); }}><button className="n1-go" type="submit">Try again</button></form>
        <nav className="n1-more" aria-label="Elsewhere"><a href="/">Back to neon1.tech</a></nav>
      </section>
    </main>
    </SiteFrame>
  );
}
