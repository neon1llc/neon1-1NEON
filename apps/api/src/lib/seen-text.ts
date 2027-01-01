// apps/api/src/lib/seen-text.ts - Text as a person sees it. Characters that show nothing (tags, zero-width marks, text
// direction, control codes) can carry words to a model, or split a name so a filter misses it, with nobody the wiser.


// Always dropped: control codes but tab and line feed, soft hyphens, fillers, zero-width marks, text direction, variation
// selectors past the two emoji use, and the tag block
const HIDDEN = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0D\uFEFF\uFFA0\uFFF0-\uFFFB\u{1D173}-\u{1D17A}\u{E0000}-\u{E0FFF}]/gu;
// Joiners shape Persian and Hindi words, and join emoji. One stays between two such characters and nowhere else
const JOINERS = /(?<![\p{L}\p{M}\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F])[\u200C\u200D]|(?<=\p{Script=Latin})[\u200C\u200D]|[\u200C\u200D](?![\p{L}\p{M}\p{Extended_Pictographic}])/gu;
// The two emoji selectors stay only on a character that has an emoji form
const SELECTORS = /(?<![\p{Emoji}])[\uFE0E\uFE0F]/gu;

/** `text` with what can't be seen taken out. Line breaks of every kind become a line feed */
export const seenText = (text: string) => text.replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n").replace(HIDDEN, "").replace(SELECTORS, "").replace(JOINERS, "");
