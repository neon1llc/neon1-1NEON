// apps/web/src/components/board-by.tsx - The Phases / Lanes switch on a board: every card under its NEON
// phase, or each workflow's own lanes. The choice lasts while the portal stays open, and nothing is stored.


import type { BoardBy } from "./board.tsx";


// The last choice, held in memory only; lanes until someone switches
let last: BoardBy | undefined;
export const readBoardBy = (d: BoardBy = "lanes"): BoardBy => last ?? d;

/** Two plain toggle buttons, as the List / Board switch */
export function BoardBySwitch({ by, setBy }: { by: BoardBy; setBy: (b: BoardBy) => void }) {
  const pick = (b: BoardBy) => { last = b; setBy(b); };
  return (
    <div className="switch" role="group" aria-label="Columns">
      <button type="button" aria-pressed={by === "phases"} onClick={() => pick("phases")}>Phases</button>
      <button type="button" aria-pressed={by === "lanes"} onClick={() => pick("lanes")}>Lanes</button>
    </div>
  );
}
