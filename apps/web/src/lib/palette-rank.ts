// apps/web/src/lib/palette-rank.ts - Which rows a search shows, and in what order (components/palette.tsx).


import { defaultFilter } from "cmdk";
import { scoreAction } from "./palette-actions.ts";
import { holds } from "./palette-labels.ts";


/** Is every word typed in the text */
export const matches = (words: string[], text: string) => { const t = text.toLowerCase(); return words.every((w) => holds(t, w)); };

// Rank on words only: an id in a value keeps it unique, but its letters would move matches up or down
const ID_IN_VALUE = /^(item|person|file|recent \S+) \S+ /i;
// An action ranks by its label and keywords (lib/palette-actions.ts), so typing "set" lists the verbs
const ACTION_VALUE = /^action \S+ /;
// Every word typed has to be in the row: cmdk's own match takes letters scattered across a title, so
// "inv" led with "Billing server off the basement" and Enter opened it
export const rank = (value: string, search: string, keywords?: string[]) =>
  !ACTION_VALUE.test(value) && !matches(search.trim().toLowerCase().split(/\s+/), `${value.replace(ID_IN_VALUE, "")} ${(keywords ?? []).join(" ")}`) ? 0
  : ACTION_VALUE.test(value) ? scoreAction({ label: value.replace(ACTION_VALUE, ""), words: (keywords ?? []).join(" ") }, search) : defaultFilter!(value.replace(ID_IN_VALUE, "$1 "), search, keywords);
