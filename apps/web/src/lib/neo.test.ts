// apps/web/src/lib/neo.test.ts - Replies become safe pieces: links only inside 1NEON or to neon1's two addresses.


import { describe, expect, it } from "vitest";
import * as neo from "./neo.ts";


describe("reply text", () => {
  it("keeps links inside 1NEON and to neon1's addresses, and drops the rest to their labels", () => {
    const p = neo.pieces("See [Board](/1NEON/o/acme/workflow), [mail](mailto:hello@neon1.tech), [x](https://evil.example), and **this**.");
    expect(p).toContainEqual({ text: "Board", href: "/1NEON/o/acme/workflow", inside: true });
    expect(p).toContainEqual({ text: "mail", href: "mailto:hello@neon1.tech", inside: false });
    expect(p).toContainEqual({ text: "x" });
    expect(p).toContainEqual({ text: "this", bold: true });
    expect(JSON.stringify(p)).not.toContain("evil.example");
  });

  it("makes paragraphs, bulleted lists, and numbered lists", () => {
    const b = neo.blocks("Here's how.\n\n1. Open the board\n2. Drag the card\n\n- one\n- two");
    expect(b.map((x) => x.kind)).toEqual(["p", "ol", "ul"]);
  });

  it("keeps a list under the item it belongs to", () => {
    const [b] = neo.blocks("1. Open Settings\n   - Workflows\n   - Blueprints\n     1. Duplicate one\n2. Save\n- after");
    if (b?.kind !== "ol") throw new Error("not a numbered list");
    expect(b.items.map((i) => i[0]!.text)).toEqual(["Open Settings", "Save"]);
    const under = b.under?.[0];
    expect(under?.kind).toBe("ul");
    expect(under?.items.map((i) => i[0]!.text)).toEqual(["Workflows", "Blueprints"]);
    expect(under?.under?.[1]?.items[0]![0]!.text).toBe("Duplicate one");
    expect(b.under?.[1]).toBeUndefined();
    expect(neo.blocks("1. One\n   - a\n2. Two\n- after").map((x) => x.kind)).toEqual(["ol", "ul"]);
  });
});
