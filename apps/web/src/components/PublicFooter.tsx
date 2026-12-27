// apps/web/src/components/PublicFooter.tsx - The foot of 1NEON's public screens (sign-in, sign-up, the sample project, FAQs, and the legal documents): neon1.tech's own legal strip (shared/neon1.css, .legal), with the settings button, the pages and policies, and "report bug \ feedback". The signed-in portal has none.


import { PRIVACY_POLICY } from "../lib/site.ts";
import { Link } from "react-router";
import { gearSvg } from "../lib/ui/gear.js";
import { ReportBug } from "./BugReport.tsx";
import { OutLink } from "./OutLink.tsx";


// The backslash between footer links, hidden from screen readers
const Sep = () => <span className="sep" aria-hidden="true">\</span>;


/** The same "settings" button the site's footer has; the dialog holds the theme, mode, size, and motion */
function SettingsLink() {
  return (
    <button className="n1-settings-btn" type="button" data-n1-settings-open aria-haspopup="dialog" dangerouslySetInnerHTML={{ __html: `${gearSvg()}settings` }} />
  );
}


/** The strip, the same on every public screen. A walkthrough plays on its own, so it offers no report links */
export function PublicFooter() {
  return (
    <footer className="pub-foot">
      <div className="legal">
        <div className="foot-meta">
          <OutLink href="/">neon1.tech</OutLink>
          <SettingsLink />
        </div>
        <span className="owner">© {new Date().getFullYear()} neon1 LLC, New York<Sep /><a href="/knowledge/company/registration/">state registration</a></span>
        <nav className="pub-links" aria-label="1NEON public pages">
          <span className="policies">
            <Link to="/faqs" viewTransition>FAQs</Link><Sep /><Link to="/example" viewTransition>Sample project</Link><Sep /><Link to="/agreement" viewTransition>Service agreement</Link>
          </span>
          <span className="sep pub-join" aria-hidden="true">\</span>
          <span className="policies">
            <a href={PRIVACY_POLICY}>Privacy</a><Sep /><Link to="/cookies" viewTransition>Cookies</Link><Sep /><Link to="/terms" viewTransition>Terms</Link>
          </span>
        </nav>
        <ReportBug kind="corner" />
      </div>
    </footer>
  );
}
