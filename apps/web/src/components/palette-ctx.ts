// apps/web/src/components/palette-ctx.ts - What the palette's body reads from the actions on the open project or item. The palette owns it;
// palette-actions.tsx (loaded on a project's page only) fills it.


import { createContext, useContext } from "react";
import type { PaletteAction, Step, StepRow } from "../lib/palette-actions.ts";


/** What the palette's body reads: the actions for this context, the open step, and the ways to take one */
export interface ActionsValue {
  heading: string;
  actions: PaletteAction[];
  step?: Step;
  // What a step's box starts with (hours' description starts as the item's title)
  prefill: string;
  rows: (q: string) => StepRow[];
  pick: (a: PaletteAction) => void;
  choose: (r: StepRow) => void;
  // Back one level; false when already at the list
  back: () => boolean;
}
/** The parts that change with what the person did, as opposed to the ways to act */
export type ActionsData = Pick<ActionsValue, "heading" | "actions" | "step" | "prefill">;
/** The ways to act, read at the moment of use so they are never one render behind */
export type ActionsWays = Pick<ActionsValue, "rows" | "pick" | "choose" | "back">;

const Ctx = createContext<ActionsValue | null>(null);
export const ActionsProvider = Ctx.Provider;

/** The actions where the palette was opened on a project or an item; null elsewhere */
export const useActions = () => useContext(Ctx);
