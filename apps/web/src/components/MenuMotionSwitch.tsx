// apps/web/src/components/MenuMotionSwitch.tsx - Dev only: choose how the menu opens (see lib/menustyle.ts). Never shown on production hosts.
import { useState } from "react";
import { MENU_STYLES, menuSwitchShown, setMenuStyle, type MenuStyle } from "../lib/menustyle.ts";

export function MenuMotionSwitch() {
  const [now, setNow] = useState<string>(() => document.documentElement.getAttribute("data-menu") ?? "draw");
  if (!menuSwitchShown()) return null;
  return (
    <div className="menu-motion-switch" role="group" aria-label="Menu motion (dev only)">
      <span className="menu-motion-name" aria-live="polite">motion: {now}</span>
      {MENU_STYLES.map((s) => (
        <button key={s} type="button" aria-pressed={now === s} onClick={() => { setMenuStyle(s as MenuStyle); setNow(s); }}>{s}</button>
      ))}
    </div>
  );
}
