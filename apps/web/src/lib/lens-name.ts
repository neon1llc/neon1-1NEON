// apps/web/src/lib/lens-name.ts - What a stored or remembered lens name means now. The lenses that still exist
// keep their names; the older Board and Timeline are Work, opening on that layout.


/** The lenses a project can be viewed through (pages/lenses.tsx lists them with their words) */
export const LENS_IDS = ["overview", "page", "updates", "work", "plan", "steps"] as const;
export type Lens = (typeof LENS_IDS)[number];


/** The lens a name stands for, and the Work layout it asks for; undefined for a name no longer used */
export function lensName(name: string | undefined | null): { lens: Lens; layout?: string } | undefined {
  if (name === "board" || name === "timeline") return { lens: "work", layout: name };
  return name && (LENS_IDS as readonly string[]).includes(name) ? { lens: name as Lens } : undefined;
}
