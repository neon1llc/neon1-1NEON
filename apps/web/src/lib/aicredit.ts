// apps/web/src/lib/aicredit.ts - The signed-in person's AI credit, shared by Neo, in a project or not: what is left, what the last answer cost, and
// the refusal that says to add credit. One balance per account (the shared ledger, @neon1llc/credits), so both windows show the same
// number. Where credit is off (the demo, production until it ships) the API answers 404 and nothing here shows.


import type { AiCost, AiCredit } from "@1neon/domain";
import { useSyncExternalStore } from "react";
import { api, HttpError } from "./api.ts";


interface State {
  credit?: AiCredit;
  // What the last answer cost, in micro-dollars
  last?: number;
  off?: boolean;
}

let state: State = {};
let loading = false;
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; listeners.forEach((f) => f()); };


/** The credit as it stands; re-renders when an answer or a refusal changes it */
export const useAiCredit = (): State => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => state);


/** Reads the balance once per page load; `force` reads it again */
export async function loadAiCredit(force = false): Promise<void> {
  if (loading || state.off || (state.credit && !force)) return;
  loading = true;
  try {
    set({ credit: await api<AiCredit>("/me/ai-credit") });
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) set({ off: true });
  } finally {
    loading = false;
  }
}


/** An answer's cost: what it cost and what is left, as the API counted them */
export function noteCost(cost?: AiCost): void {
  if (!cost) return;
  set({ last: cost.micro, credit: state.credit && { ...state.credit, availableMicro: cost.leftMicro } });
}


/** The refusal that means "add credit": where to, and the balance it saw */
export function creditRefusal(e: unknown): { topUpUrl: string; leftMicro: number } | undefined {
  if (!(e instanceof HttpError) || e.status !== 402) return undefined;
  const d = e.body.detail as { topUpUrl?: string; balanceMicro?: number } | undefined;
  set({ credit: state.credit && { ...state.credit, availableMicro: d?.balanceMicro ?? 0 } });
  return { topUpUrl: d?.topUpUrl || state.credit?.topUpUrl || "/me#credits", leftMicro: d?.balanceMicro ?? 0 };
}


/** A history figure: whole cents as cents, anything finer to four places, so each line adds up to the next balance */
export const exact = (micro: number) => `$${(micro / 1_000_000).toFixed(micro % 10_000 === 0 ? 2 : 4)}`;


// Under this the balance is called out, about a hundred questions' worth
export const LOW_MICRO = 100_000;


/** Dollars and cents, with more places under a cent so a small answer is never "$0.00" */
export function money(micro: number): string {
  const d = micro / 1_000_000;
  return Math.abs(d) >= 0.01 || d === 0 ? `$${d.toFixed(2)}` : `$${d.toFixed(Math.abs(d) >= 0.001 ? 3 : 4)}`;
}
