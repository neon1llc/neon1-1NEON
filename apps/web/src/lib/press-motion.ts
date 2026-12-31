// lib/press-motion.ts - Motion that waits for a hand on the page, loaded after it (main.tsx)
import { easeChanges } from "@neon1llc/ui/changes";
import { armDropdowns } from "@neon1llc/ui/drop-arm";
import { aimDropdown } from "./motion.ts";

// Folds, and what a press adds, takes away, or rewords, ease; at once with motion reduced
easeChanges();
// A mouse resting on a dropdown turns its arrow to the side its list opens on, before the press
armDropdowns(document, { side: (t) => (t instanceof HTMLSelectElement ? (aimDropdown(t), t.dataset.dir as "up" | "down") : undefined) });
