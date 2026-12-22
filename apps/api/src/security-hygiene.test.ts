// apps/api/src/security-hygiene.test.ts - Two guards from the security review: unexpected errors log
// no message text, and upload links create their object once.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, S3Storage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const SENTINEL = "sentinel-client-text-4417";


// Storage that fails the way a provider might, echoing what it was given
class EchoingStorage extends MemoryStorage {
  override async putUrl(key: string): Promise<string> {
    throw new Error(`refused ${key} ${SENTINEL}`);
  }
}


describe("unexpected errors", () => {
  let logged: string[];
  beforeEach(() => {
    logged = [];
    vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => void logged.push(a.map(String).join(" ")));
  });
  afterEach(() => vi.restoreAllMocks());

  it("log the error's name and frames, never its message", async () => {
    const repo = new Repo(new MemoryTable());
    const s = await seed(repo, OP);
    const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new EchoingStorage() });
    const r = await app.request(`/1NEON/api/t/${s.harbor.id}/docs`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": OP },
      body: JSON.stringify({ name: `${SENTINEL}.txt`, contentType: "text/plain", size: 5 }),
    });
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain(SENTINEL);
    expect(logged.some((l) => l.includes('"unhandled"'))).toBe(true);
    expect(logged.join("\n")).not.toContain(SENTINEL);
  });
});


describe("upload links", () => {
  it("sign If-None-Match so a second PUT can't replace the object", async () => {
    vi.stubEnv("AWS_REGION", "us-east-1");
    vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIDEXAMPLE");
    vi.stubEnv("AWS_SECRET_ACCESS_KEY", "example-only");
    const url = new URL(await new S3Storage("example-bucket").putUrl("T#x/doc", "text/plain", 5));
    expect(url.searchParams.get("X-Amz-SignedHeaders")?.split(";")).toContain("if-none-match");
    vi.unstubAllEnvs();
  });
});
