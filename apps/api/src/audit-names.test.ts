// apps/api/src/audit-names.test.ts - Every action the code records is in the audit catalog and, when it's emailed, has a title.


import { readdirSync, readFileSync } from "node:fs";
import { AuditAction, groupOf, neon1Only } from "@1neon/domain";
import { expect, it } from "vitest";
import { noticeLabel } from "./emails.ts";

// Actions written as literals: `action: "x.y"`, also either side of a ternary
const roots = [new URL(".", import.meta.url), new URL("../../../packages/domain/src/", import.meta.url)];
const used = new Set(roots.flatMap((root) => (readdirSync(root, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !f.startsWith("fixtures"))
  .flatMap((f) => [...readFileSync(new URL(f, root), "utf8").matchAll(/\baction: ([^,\n]*"[a-z_]+\.[a-z_]+"[^,\n}]*)/g)])
  .flatMap((m) => [...m[1]!.matchAll(/(?<![=!]== )"([a-z_]+\.[a-z_]+)"/g)].map((s) => s[1]!))));

it("lists every recorded action in the catalog", () => {
  expect(used.size).toBeGreaterThan(50);
  expect([...used].filter((a) => !AuditAction.options.includes(a as never)).sort()).toEqual([]);
});

it("titles every action it emails", () => {
  expect([...used].filter((a) => groupOf(a).email && !neon1Only(a) && noticeLabel(a) === "Update").sort()).toEqual([]);
});
