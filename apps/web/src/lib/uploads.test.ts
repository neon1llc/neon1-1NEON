// apps/web/src/lib/uploads.test.ts - Upload refusals name the file kind and size limit for each account.


import { describe, expect, it } from "vitest";
import { uploadRefusal } from "./uploads.ts";

const mb = 1024 * 1024;
describe("uploadRefusal", () => {
  it("names the kind of file a free account takes before the size", () => {
    expect(uploadRefusal({ name: "teo-mailbox.pst", type: "application/vnd.ms-outlook", size: 3310 * mb }, true)).toMatch(/^a free account takes PDFs/);
  });
  it("gives a free account its own size limit", () => {
    expect(uploadRefusal({ name: "scan.pdf", type: "application/pdf", size: 30 * mb }, true)).toBe("it's 30 MB; a free account takes files up to 25 MB");
  });
  it("tells a client the 100 MB ceiling and what to do", () => {
    expect(uploadRefusal({ name: "backup.zip", type: "application/zip", size: 250 * mb })).toMatch(/up to 100 MB\. Split it or share a link instead$/);
  });
  it("lets an ordinary file through", () => {
    expect(uploadRefusal({ name: "rack.pdf", type: "application/pdf", size: 2 * mb }, true)).toBeUndefined();
  });
});
