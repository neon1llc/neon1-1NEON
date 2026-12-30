// packages/domain/src/filetypes.test.ts - Which files a client may add.

import { describe, expect, it } from "vitest";
import { clientFileAllowed } from "./filetypes.ts";
import { PROSPECT_FILE_TYPES } from "./prospect.ts";


describe("the files a client may add", () => {
  it.each(["Lease.pdf", "scan.JPG", "export.csv", "logo.svg", "backup.tar.gz", "floor plan.dwg", "notes.md", "walkthrough.mov"])("take %s", (name) => {
    expect(clientFileAllowed(name)).toBe(true);
  });
  it.each(["setup.exe", "invoice.pdf.exe", "invoice.pdf.exe ", "macro.xlsm", "page.html", "run.sh", "a.js", "a.ps1", "a.bat", "a.jar", "a.apk", "a.dmg", "a.lnk", "a.iso", "README", "x.", ".pdf\u202e"])("refuse %j", (name) => {
    expect(clientFileAllowed(name)).toBe(false);
  });
  it("include everything a free account may add", () => {
    for (const ext of Object.values(PROSPECT_FILE_TYPES).flat()) expect([ext, clientFileAllowed(`a.${ext}`)]).toEqual([ext, true]);
  });
});
