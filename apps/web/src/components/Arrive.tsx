// apps/web/src/components/Arrive.tsx - The box a page or the whole portal fades in with. On a visit that took a while to load
// (a slow phone), the first screen comes in with one short fade it can be read through: whoever waited for the page
// shouldn't wait for two slow ones as well.


import { useState, type CSSProperties, type ReactNode } from "react";


// Past this, the first screen is late (Nielsen's limit for a wait that breaks someone's train of thought)
const LATE_MS = 1_000;
let first = true;

/** The first screen is in: everything after it fades in as designed (main.tsx says when) */
export const arrived = () => { first = false; };

/** A box that fades in as it is mounted, by the class it is given */
export function Arrive({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  // Kept from the first draw: taking the class away later would play the fade then
  const [late] = useState(() => first && performance.now() > LATE_MS);
  return <div className={late ? `${className} at-once` : className} style={style}>{children}</div>;
}
