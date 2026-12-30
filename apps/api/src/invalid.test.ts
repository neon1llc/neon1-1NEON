// apps/api/src/invalid.test.ts - A request that fails validation says in plain words what to fix.


import { CreateDocInput, CreateTenantInput, InviteInput } from "@1neon/domain";
import { z } from "zod";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { body } from "./lib/http.ts";


// A tiny app that parses its body the way every route does
const app = new Hono();
app.post("/new", async (c) => c.json(await body(c, CreateTenantInput)));
app.post("/invite", async (c) => c.json(await body(c, InviteInput)));
app.post("/doc", async (c) => c.json(await body(c, CreateDocInput)));
app.post("/amounts", async (c) => c.json(await body(c, z.object({ over: z.number().positive().optional(), from: z.number().min(1).optional(), under: z.number().lt(10).optional(), upTo: z.number().max(10).optional() }))));
const send = async (path: string, json: unknown) => {
  const r = await app.request(path, { method: "POST", body: JSON.stringify(json), headers: { "content-type": "application/json" } });
  return { status: r.status, json: (await r.json()) as { error?: string; message?: string } };
};


describe("validation messages", () => {
  // A name of spaces trims to nothing
  it("asks for a name when it is blank, with no path or library text", async () => {
    const r = await send("/new", { name: "   " });
    expect(r.status).toBe(400);
    expect(r.json.error).toBe("invalid");
    expect(r.json.message).toBe("Enter a name.");
  });

  // The entry number tells which address in a list is wrong
  it("names the bad address in an invite list by its place in the list", async () => {
    const r = await send("/invite", { people: [{ email: "a@example.com" }, { email: "not-an-email" }] });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("Enter a valid email address (person 2).");
  });

  // A limit says what the limit is
  it("says how long a name may be", async () => {
    const r = await send("/new", { name: "x".repeat(81) });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("Name is too long: 80 characters at most.");
  });

  // Wording a schema wrote itself is kept as written
  it("keeps a schema's own message", async () => {
    const r = await send("/new", { name: "Kim", link: "not a link at all" });
    expect(r.json.message).toBe("Enter a web address, like yourbusiness.com.");
  });

  // An empty invite list and a missing body field
  it("asks for at least one person, and says when a field is missing", async () => {
    expect((await send("/invite", { people: [] })).json.message).toBe("Add at least 1 person.");
    expect((await send("/new", {})).json.message).toBe("Enter a name.");
  });

  // An empty file is refused in words about the file, not about a number
  it("says a file is empty", async () => {
    const r = await send("/doc", { name: "empty.txt", contentType: "text/plain", size: 0 });
    expect(r.status).toBe(400);
    expect(r.json.message).toBe("That file is empty. Add something to it, then upload it again.");
  });

  // "More than 0" isn't "at least 0": a limit that leaves its own number out says so
  it("says whether a number's limit is included", async () => {
    expect((await send("/amounts", { over: 0 })).json.message).toBe("That must be more than 0.");
    expect((await send("/amounts", { from: 0 })).json.message).toBe("That must be at least 1.");
    expect((await send("/amounts", { under: 10 })).json.message).toBe("That must be less than 10.");
    expect((await send("/amounts", { upTo: 11 })).json.message).toBe("That must be at most 10.");
  });

  // Nothing leaks the library's own phrasing
  it("never shows a path or the library's own wording", async () => {
    for (const bad of [{ name: "" }, { name: 5 }, { name: "x".repeat(200), slug: "BAD SLUG" }]) {
      const m = (await send("/new", bad)).json.message ?? "";
      expect(m, m).not.toMatch(/Too (small|big)|Invalid (input|string)|expected|^[\w.]+: /);
    }
  });
});
