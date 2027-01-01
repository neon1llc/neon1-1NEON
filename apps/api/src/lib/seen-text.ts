// apps/api/src/lib/seen-text.ts - Text as a person sees it. Characters that show nothing (tags, zero-width marks, text
// direction, control codes) can carry words to a model, or split a name so a filter misses it, with nobody the wiser.


// Always dropped: control codes but tab and line feed, soft hyphens, fillers, zero-width marks, text direction, shorthand
// controls, variation selectors past the two emoji use, and the tag block. Three flags are written in tags (England,
// Scotland, Wales), and only those are kept
const HIDDEN = /(\u{1F3F4}(?:\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}|\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}|\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073})\u{E007F})|[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0D\uFEFF\uFFA0\uFFF0-\uFFFB\u{1BCA0}-\u{1BCA3}\u{1D173}-\u{1D17A}\u{E0000}-\u{E0FFF}]/gu;

// Scripts whose letters change shape at a joiner, and the signs that end a letter's vowel in them
const SHAPED = String.raw`[\p{scx=Arab}\p{scx=Syrc}\p{scx=Mong}\p{scx=Nkoo}\p{scx=Deva}\p{scx=Beng}\p{scx=Guru}\p{scx=Gujr}\p{scx=Orya}\p{scx=Taml}\p{scx=Telu}\p{scx=Knda}\p{scx=Mlym}\p{scx=Sinh}\p{scx=Khmr}\p{scx=Mymr}\p{scx=Tibt}]`;
const VIRAMA = String.raw`[\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0BCD\u0C4D\u0CCD\u0D4D\u0DCA]`;
// One joiner stays where it changes what is seen: between two such letters, after a virama (even at a word's end), before a
// Persian ending ("PDF" and its plural), after an Arabic letter that stays joined at an abbreviation's end, and between two emoji. Any other is dropped
const JOINERS = new RegExp(String.raw`((?<=${SHAPED})[\u200C\u200D](?=${SHAPED})|(?<=${VIRAMA})[\u200C\u200D]|(?<=[^\s\u200C\u200D])\u200C(?=\p{scx=Arab})|(?<=\p{scx=Arab})\u200D|(?<=[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F])\u200D(?=\p{Extended_Pictographic}))|[\u200C\u200D]`, "gu");
// The two emoji selectors stay only on a picture, or on a digit drawn as a key
const SELECTORS = /(?<!\p{Extended_Pictographic})(?!(?<=[0-9#*])\uFE0F\u20E3)[\uFE0E\uFE0F]/gu;

const kept = (_: string, keep?: string) => keep ?? "";

/** `text` with what can't be seen taken out. Line breaks of every kind become a line feed. A rare Japanese or Chinese variant
 * of a character falls back to its usual form: its mark is one of 240 that show nothing by themselves */
export const seenText = (text: string) => text.replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n").replace(HIDDEN, kept).replace(SELECTORS, "").replace(JOINERS, kept);
