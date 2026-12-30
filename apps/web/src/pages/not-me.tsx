// apps/web/src/pages/not-me.tsx - "This wasn't me", from a security email. Public. Opening the link
// changes nothing, since mail scanners open links; the button signs every device out.


import { useState } from "react";
import { SiteFrame } from "../components/site-frame.tsx";
import { api, HttpError } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";
import { useDocumentScroll } from "@neon1llc/portal/edge";
import { useSiteTheme } from "../lib/sitetheme.ts";
import "../styles/split/public-work.css";
import "../styles/split/public.css";
import "../styles/split/home-public-work.css";


export function NotMe() {
  useDocumentScroll();
  useSiteTheme();
  // Kept in the fragment, which is never sent to a server or written to a log
  const [token] = useState(() => location.hash.slice(1));
  const [state, setState] = useState<"ask" | "busy" | "done" | "used">(token ? "ask" : "used");
  const [error, setError] = useState("");
  const go = async () => {
    setState("busy");
    setError("");
    try {
      await api("/auth/not-me", { method: "POST", body: { token } });
      history.replaceState(null, "", location.pathname);
      setState("done");
    } catch (e) {
      if (e instanceof HttpError && (e.status === 410 || e.status === 400)) setState("used");
      else { setState("ask"); setError(problem(e)); }
    }
  };
  return (
    <SiteFrame>
      <main id="main" data-type="reading" className="content legal-doc pub-page" style={{ maxWidth: "30rem", margin: "0 auto" }}>
        <div className="card form">
          {state === "done" ? (
            <>
              <h1 className="page-title" style={{ margin: 0 }}>Signed out everywhere</h1>
              <p>Passkeys, other sign-in methods, and phone numbers added in the last 7 days were removed. Change your mailbox password first. Then sign in with an emailed code and check Security.</p>
              <p>Agreement, payment, and people changes are held for 24 hours, or until you use your passkey.</p>
              <a className="btn btn-primary" href="/1NEON/me#security">Sign in</a>
            </>
          ) : state === "used" ? (
            <>
              <h1 className="page-title" style={{ margin: 0 }}>This link no longer works</h1>
              <p>Sign in and choose Sign out everywhere under Security, or email <a href="mailto:security@neon1.tech">security@neon1.tech</a>.</p>
              <a className="btn btn-primary" href="/1NEON/me#devices">Sign in</a>
            </>
          ) : (
            <>
              <h1 className="page-title" style={{ margin: 0 }}>Wasn't you?</h1>
              <p>This signs every device out of your account, yours included, and removes passkeys, other sign-in methods, and phone numbers for texts added in the last 7 days.</p>
              {error && <p className="helper warn" role="alert">{error}</p>}
              <button className="btn btn-primary" type="button" disabled={state === "busy"} onClick={() => void go()}>{state === "busy" ? "Signing out…" : "Sign out everywhere"}</button>
            </>
          )}
        </div>
      </main>
    </SiteFrame>
  );
}
