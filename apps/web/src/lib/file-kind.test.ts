// apps/web/src/lib/file-kind.test.ts - A file's kind tag comes from its name alone.

import { describe, expect, it } from "vitest";
import { fileKind } from "./file-kind.ts";

describe("fileKind", () => {
  it("names the common kinds", () => {
    expect(fileKind("Plan.PDF")).toBe("PDF");
    expect(fileKind("tower-photos.zip")).toBe("ZIP");
    expect(fileKind("notes.md")).toBe("MD");
    expect(fileKind("dump.sql")).toBe("SQL");
    expect(fileKind("sheet.xlsx")).toBe("XLS");
    expect(fileKind("list.csv")).toBe("CSV");
    expect(fileKind("front.jpeg")).toBe("IMG");
  });
  it("uses the last extension, short, and falls back to FILE", () => {
    expect(fileKind("a.b.txt")).toBe("TXT");
    expect(fileKind("archive.parquet")).toBe("PARQ");
    expect(fileKind("README")).toBe("FILE");
    expect(fileKind("name.")).toBe("FILE");
  });
});
