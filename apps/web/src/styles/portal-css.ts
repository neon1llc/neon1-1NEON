// apps/web/src/styles/portal-css.ts - The portal's own rules as one text for tests: the first screen's sheets in main.tsx's order, then the sheets pages load.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (name: string) => readFileSync(join(__dirname, name), "utf8");
const first = [...read("../main.tsx").matchAll(/^import "\.\/styles\/(entry\/\w+\.css|side\.css)";$/gm)].map((m) => read(m[1]!));
export const portalCss = [...first, ...readdirSync(join(__dirname, "split")).map((name) => read(`split/${name}`))].join("\n");
