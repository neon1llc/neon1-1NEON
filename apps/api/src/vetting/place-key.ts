// apps/api/src/vetting/place-key.ts - How place names compare, shared by the check (real.ts) and the
// script that builds its list (scripts/vetting-data.mjs), which Node runs with the types stripped.


/** How a place name is compared: case, accents, punctuation, "Saint"/"St", "Mount"/"Mt", "Fort"/"Ft",
 * and a leading "The" don't matter */
export function placeKey(name: string): string {
  return name
    .normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’'`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bsaint\b/g, "st").replace(/\bsainte\b/g, "ste").replace(/\bmount\b/g, "mt").replace(/\bfort\b/g, "ft")
    .replace(/^the /, "")
    .trim();
}
