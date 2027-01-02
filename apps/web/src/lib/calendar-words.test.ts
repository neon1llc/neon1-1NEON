// apps/web/src/lib/calendar-words.test.ts - Calendar labels and item destinations.

import { describe, expect, it, vi } from "vitest";
import { KIND_WORD, REPEAT_WORD, itemLink } from "./calendar-words.ts";
import type { CalEntry } from "./types.ts";

vi.mock("../components/ui.tsx", () => ({ layerSlug: (layer: string) => layer }));
vi.mock("./context.ts", () => ({ useOrg: () => ({ org: { timeZone: "UTC" } }) }));

describe("calendar words and links", () => {
  it("names common calendar kinds and repeat options", () => {
    expect(KIND_WORD.task).toBe("Task");
    expect(KIND_WORD.file_request).toBe("File");
    expect(REPEAT_WORD.none).toBe("Doesn't repeat");
    expect(REPEAT_WORD.monthly).toBe("Every month");
  });

  it("opens invoices on their page and other items in their layer", () => {
    const entry = { projectKey: "proj", itemId: "item", kind: "invoice" } as CalEntry;
    expect(itemLink("/1NEON", entry)).toBe("/1NEON/projects/proj/invoices/item");
    expect(itemLink("/1NEON", { ...entry, kind: "task" })).toBe("/1NEON/projects/proj/execution#item-item");
  });
});
