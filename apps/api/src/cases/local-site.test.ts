// apps/api/src/cases/local-site.test.ts - The in-process dev that neon1-harness replays against: machine sign-in,
// a test organization's clock, and nothing leaving the process.


import { afterAll, describe, expect, it } from "vitest";
import { localSite, ORIGIN } from "./local-site.ts";


const had = process.env.MACHINE_SIGNIN;
afterAll(() => { if (had === undefined) delete process.env.MACHINE_SIGNIN; });


describe("local site", () => {
  it("signs a test identity in, moves a test organization's clock, and refuses other sites", async () => {
    const site = await localSite();
    const call = (path: string, body?: unknown, cookie = "") => site.fetch(`${ORIGIN}/1NEON/api${path}`, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", "x-1neon": "1", cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const email = "neon1llc.test@gmail.com";
    const started = (await (await call("/auth/machine", { op: "start", email })).json()) as { session: string };
    const done = await call("/auth/machine", { op: "answer", email, session: started.session, answer: "0".repeat(64) });
    expect(done.status).toBe(200);
    const cookie = done.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");

    const made = (await (await call("/orgs", { name: "Local Replay Co", slug: "local-replay-co", test: true }, cookie)).json()) as { org?: { id: string }; id?: string };
    const tid = made.org?.id ?? made.id;
    const moved = await call(`/t/${tid}/dev/clock`, { advance: "3d" }, cookie);
    expect(await moved.json()).toMatchObject({ offsetMs: 3 * 86_400_000 });

    expect((await call("/auth/machine", { op: "start", email: "someone@gmail.com" })).status).toBe(403);
    await expect(site.fetch("https://dev.neon1.tech/1NEON/api/health")).rejects.toThrow("refused");
  });
});
