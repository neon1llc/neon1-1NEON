// apps/web/src/lib/dots.ts - The small print under a row: parts joined with a dot, an empty part leaving no stray dot.


// Join the parts that have text with a middle dot
export const dots = (...parts: (string | false | null | undefined)[]) => parts.filter((x): x is string => Boolean(x && x.trim())).join(" · ");
