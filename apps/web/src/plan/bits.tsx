// apps/web/src/plan/bits.tsx - The two small pieces Deliverables and Parts share: a progress bar that says its
// number in words, and a fold for a list that stays shut until asked for (the same arrow as Coming up's).


import type { ReactNode } from "react";
import { Arr } from "../components/ui.tsx";
import type { Progress } from "../lib/work.ts";
import { deliverableWords, fillOf } from "./plan-logic.ts";


/** How far something is, as the portal's own bar (.progress); the words are what a screen reader hears */
export function Bar({ progress, late = 0 }: { progress: Progress; late?: number }) {
  return <div className="progress plan-bar" role="img" aria-label={deliverableWords(progress, late)}><i style={{ width: `${fillOf(progress)}%` }} /></div>;
}


/** A list behind its count and an arrow: left when shut, down when open */
export function Fold({ name, count, children }: { name: string; count: number; children: ReactNode }) {
  return (
    <details className="ag-group fold plan-fold">
      <summary><h3>{name} <small>{count}</small></h3><Arr mixed /></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
