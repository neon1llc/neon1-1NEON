// apps/web/src/components/scroll-x.tsx - A genuinely wide table or strip that scrolls sideways inside its card. A shadow sits on each
// side that has more to show and goes away at that edge (the .scroll-x rules in styles/entry/cards.css, which need no script); the region takes
// focus, so the arrow keys scroll it, and it is named for a screen reader.

import type { ReactNode } from "react";


// A labeled region that scrolls sideways and takes keyboard focus
export function ScrollX({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={`scroll-x scroll-x-block${className ? ` ${className}` : ""}`} role="region" aria-label={label} tabIndex={0}>{children}</div>;
}
