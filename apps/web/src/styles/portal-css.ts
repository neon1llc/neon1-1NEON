// apps/web/src/styles/portal-css.ts - The portal's own rules as one text for tests: app.css, the menu's side.css, then the files split from it.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const read = (name: string) => readFileSync(join(__dirname, name), "utf8");
export const portalCss = [read("app.css"), read("side.css"), ...readdirSync(join(__dirname, "split")).map((name) => read(`split/${name}`))].join("\n");
