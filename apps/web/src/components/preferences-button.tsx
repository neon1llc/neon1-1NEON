// apps/web/src/components/preferences-button.tsx - The sliders button that opens the shared preferences dialog (theme, mode, size,
// motion), the same one neon1.tech's footer opens. Sliders are this person's preferences; the cog is an organization's Settings.


import { loadPreferences, openPreferences } from "../lib/preferences.ts";
import { RollButton } from "@neon1llc/portal/roll-button";


export function PreferencesButton() {
  return <RollButton className="preferences" name="Preferences" again="open preferences" icon={<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" /></svg>} act={(button) => void openPreferences(button)} ready={() => void loadPreferences()} dialog />;
}
