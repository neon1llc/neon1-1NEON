// apps/web/src/components/SettingsButton.tsx - The gear that opens the shared settings dialog (theme pair, mode, size, motion), the same one neon1.tech's footer opens.


import { gearSvg } from "../lib/ui/settings.js";


/** A round icon button; the dialog (<n1-settings>, mounted once in main.tsx) opens from any element marked data-n1-settings-open */
export function SettingsButton({ className = "" }: { className?: string }) {
  return <button className={`head-settings ${className}`.trim()} type="button" data-n1-settings-open aria-haspopup="dialog" aria-label="Display settings" title="Display settings" dangerouslySetInnerHTML={{ __html: gearSvg() }} />;
}
