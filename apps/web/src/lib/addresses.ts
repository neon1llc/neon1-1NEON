// apps/web/src/lib/addresses.ts - The email addresses in what someone typed or pasted into the invitation box.


/** The addresses in what was pasted, once each. A mail program copies "Dana Lee <dana@example.com>": the one in the brackets is meant */
export const addresses = (typed: string): string[] =>
  [...new Set(typed.replace(/(^|[,;\n])\s*(?:"[^"\n]*"\s*|[^,;\n<>"@]*)<([^<>]*)>/g, "$1 $2 ").replace(/[<>]/g, " ").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
