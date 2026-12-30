// apps/web/src/components/theme-switch.tsx - The light or dark switch in the sample project's own top bar. Every other public screen has the site's (components/site-frame.tsx).


import type { SiteTheme } from "../lib/sitetheme.ts";


// Light or dark, within the site's chosen theme family
export function ThemeSwitch({ theme, onChange }: { theme: SiteTheme; onChange: (t: SiteTheme) => void }) {
  // The mode changes within the family chosen on the landing
  const dark = theme === "plugged" || theme === "desert-of-the-real";
  const biz = theme === "providence" || theme === "desert-of-the-real";
  return (
    <button className="theme-sw" type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title="light or dark"
      onClick={() => onChange(dark ? (biz ? "providence" : "awake") : biz ? "desert-of-the-real" : "plugged")}>
      <svg className="theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
      <svg className="theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" /></svg>
      <span className="theme-knob" aria-hidden="true" />
    </button>
  );
}
