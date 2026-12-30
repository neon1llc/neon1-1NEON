// apps/web/src/components/arrive.tsx - The box a page or the whole portal fades in with. On a visit that took a while to load
// (a slow phone), the first screen comes in with one short fade it can be read through: whoever waited for the page
// shouldn't wait for two slow ones as well.


import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { whenWhole } from "../lib/whole.ts";


// Past this, the first screen is late (Nielsen's limit for a wait that breaks someone's train of thought)
const LATE_MS = 1_000;
let first = true;

/** The first screen is in: everything after it fades in as designed (main.tsx says when) */
export const arrived = () => { first = false; };

/** A box that fades in as it is mounted, by the class it is given; a `whole` one once all of it is here (lib/whole.ts) */
export function Arrive({ className, style, whole, children }: { className: string; style?: CSSProperties; whole?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(Boolean(whole));
  useLayoutEffect(() => (held && box.current ? whenWhole(box.current, () => setHeld(false)) : undefined), [held]);
  // Kept from the first draw: taking the class away later would play the fade then
  const [late] = useState(() => first && performance.now() > LATE_MS);
  // The first screen's page: while it is held, the bars' contents wait with it (styles/entry/frame.css)
  const [opening] = useState(() => first && Boolean(whole));
  return <div ref={box} className={className} data-late={late || undefined} data-held={held || undefined} data-opening={(held && opening) || undefined} style={style}>{children}</div>;
}
