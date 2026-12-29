// apps/web/src/lib/ui/prefs.d.ts - Types for the shared preference record (prefs.js, copied from @neon1llc/ui by scripts/tokens.sh; this file is ours).
export type Theme = "sentinel" | "matrix" | "harbor" | "ember" | "dusk" | "ink";
export type Record_ = { theme: Theme; mode: "light" | "dark" | "system"; scale: number; content: number; motion: "full" | "reduced" };
export type Resolved = { style: "sentinel" | "matrix"; dark: boolean; pair: string | null; effects: string | null; rule: boolean; scale: number; content: number; reduced: boolean; theme: Theme };
export const EVENT: string;
export interface Prefs {
  product: string;
  get(): Record_;
  hasRecord(): boolean;
  isOverride(): boolean;
  set(patch: Partial<Record_>): Record_;
  setOverride(on: boolean): void;
  resolved(): Resolved;
  apply(): Resolved;
  subscribe(cb: (r: Resolved) => void): () => void;
}
export function createPrefs(opts?: { product?: string; env?: unknown }): Prefs;
export function watch(prefs: Prefs, g?: unknown): () => void;
/** The two essential choices made in neon1.tech's privacy panel */
export function keeps(part: "sessions" | "preferences", g?: unknown): boolean;
export function setKeeps(part: "sessions" | "preferences", on: boolean, g?: unknown): void;
export function displayStore(g?: unknown): Storage;
export const DISPLAY: RegExp;
export const KEEP_KEY: string;
