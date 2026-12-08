// apps/web/src/portal/MenuSwitch.tsx - The menu's two look switches: light or dark in the menu's top row, Sentinel or
// Matrix in its bottom row beside neon1.tech. Each app keeps the saved choice its own way and passes it in.


import { Moon, Sun } from "lucide-react";


export function MenuSwitch({ kind, sentinel, dark, onClick }: { kind: "mode" | "family"; sentinel: boolean; dark: boolean; onClick: () => void }) {
  if (kind === "family") {
    return (
      <button className="menu-theme-switch style-switch" type="button" role="switch" aria-checked={sentinel} aria-label="Sentinel theme" title={`Switch to ${sentinel ? "Matrix" : "Sentinel"}`} onClick={onClick}>
        <svg className="switch-sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5v6M12 3.5v9M17 3.5v5M7 14v6.5M12 16.5v4M17 12v8.5" /></svg>
        <svg className="switch-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8h17v11.5h-17zM8.5 8V5.5h7V8M3.5 13h17" /></svg>
        <span className="switch-knob" aria-hidden="true" />
      </button>
    );
  }
  return (
    <button className="menu-theme-switch" type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title={`Switch to ${dark ? "light" : "dark"} mode`} onClick={onClick}>
      <Sun className="switch-sun" size={14} aria-hidden="true" /><Moon className="switch-moon" size={14} aria-hidden="true" /><span className="switch-knob" aria-hidden="true" />
    </button>
  );
}
