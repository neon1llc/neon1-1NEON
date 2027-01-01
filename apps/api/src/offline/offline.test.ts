// apps/api/src/offline/offline.test.ts - Each data file opens, everyone in it signs in, and what they do is kept in the
// run's own copy. compare.ts holds the table against DynamoDB Local.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DATA_DIR, dataNames, loadData, readData, saveData, writeData } from "./data.ts";
import { resetClock } from "./clock.ts";
import { recipes } from "./make.ts";
import { offlineSite, type Site } from "./site.ts";
import { OfflineTable } from "./table.ts";


const OP = "pradeep@neon1.tech", RUTH = "ruth.calloway@larkspur.example";
afterEach(resetClock);

type Reply = { status: number; body: Record<string, never> & { [k: string]: unknown } };
const call = async (site: Site, cookie: string, path: string, method = "GET", body?: object): Promise<Reply> => {
  const r = await site.fetch(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: r.status, body: await r.json().catch(() => ({})) as Reply["body"] };
};
const form = (fields: Record<string, string>): RequestInit => ({ method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: String(new URLSearchParams(fields)) });
/** What the overdue organization owes, as its admin sees it */
const invoices = async (site: Site) => (await site.repo.listItems((await site.repo.listTenants())[0]!.id, (await site.repo.listAllProjects())[0]!.id)).filter((i) => i.kind === "invoice");


describe("the data files", () => {
  it("each has a recipe, and holds invented people only", () => {
    expect(dataNames()).toEqual([...recipes].sort());
    for (const name of dataNames()) {
      for (const p of loadData(name).people) expect(p.email === OP || /\.example$/.test(p.email) || p.email.startsWith("neon1llc.test+"), p.email).toBe(true);
    }
  });

  it.each(dataNames())("%s reads and writes back the same", (name) => {
    const text = readFileSync(join(DATA_DIR, `${name}.json`), "utf8");
    expect(writeData(readData(text))).toBe(text);
  });

  it.each(dataNames())("%s opens for everyone in it, and answers every page they have", async (name) => {
    const site = await offlineSite(loadData(name));
    for (const p of site.data.people.slice(0, 9)) {
      const cookie = await site.signIn(p.email);
      const me = await call(site, cookie, "/me");
      expect(me.status, p.email).toBe(200);
      for (const org of (me.body.orgs as unknown as { id: string }[])) {
        for (const page of ["", "/workspace", "/projects", "/docs", "/members", "/calendar", "/activity", "/notifications", "/upcoming"]) {
          const r = await call(site, cookie, `/t/${org.id}${page}`);
          expect([200, 403], `${p.email} ${page}: ${JSON.stringify(r.body).slice(0, 200)}`).toContain(r.status);
        }
        for (const project of await site.repo.listProjects(org.id)) expect((await call(site, cookie, `/t/${org.id}/projects/${project.id}`)).status).toBe(200);
      }
    }
    expect((await site.tick())).toEqual([]);
  });
});


describe("signing in", () => {
  it("takes the code that was mailed, and no other", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const step = (body: object, cookie = "") => site.fetch("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", cookie }, body: JSON.stringify(body) });
    const asked = await step({ op: "start", email: RUTH });
    expect(await asked.clone().json()).toMatchObject({ step: "code" });
    const cookie = [...new Map(asked.headers.getSetCookie().map((c) => c.split(";")[0]!.split("=") as [string, string]))].map((c) => c.join("=")).join("; ");
    const code = site.data.mail.at(-1)!.text.match(/\d{8}/)![0];
    expect(await (await step({ op: "answer", kind: "code", value: code === "00000000" ? "11111111" : "00000000" }, cookie)).json()).toMatchObject({ step: "code" });
    expect(await (await step({ op: "answer", kind: "code", value: code }, cookie)).json()).toMatchObject({ step: "done" });
  });

  it("refuses a request with no session, a made-up token, and an address with no account", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    expect((await call(site, "", "/me")).status).toBe(401);
    expect((await call(site, "__Secure-1neon_at=e30.e30.e30", "/me")).status).toBe(401);
    await expect(site.signIn("nobody@else.example")).rejects.toThrow("can't sign in");
  });

  it("keeps one organization's people out of another", async () => {
    const site = await offlineSite(loadData("busy"));
    const mine = await site.signIn("neon1llc.test+marrowcreek.hvoss@gmail.com");
    const own = ((await call(site, mine, "/me")).body.orgs as unknown as { id: string }[]).map((o) => o.id);
    const other = (await site.repo.listTenants()).find((t) => !own.includes(t.id))!;
    expect((await call(site, mine, `/t/${other.id}/projects`)).status).toBeGreaterThanOrEqual(403);
  });
});


describe("paying", () => {
  async function payPage(site: Site) {
    const cookie = await site.signIn(RUTH);
    const late = (await invoices(site)).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]!;
    const r = await call(site, cookie, `/t/${late.tenantId}/projects/${late.projectId}/invoices/${late.id}/pay`, "POST", {});
    expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
    return { late, url: new URL(String(r.body.url)).pathname };
  }
  const stateOf = async (site: Site, id: string) => (await invoices(site)).find((i) => i.id === id)!.status;

  it("records a card payment from Stripe's signed notice", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const { late, url } = await payPage(site);
    expect(await stateOf(site, late.id)).not.toBe("paid");
    expect((await site.fetch(url, form({ way: "card" }))).status).toBe(303);
    expect(await stateOf(site, late.id)).toBe("paid");
    // The page is used up
    expect((await site.fetch(url, form({ way: "card" }))).status).toBe(410);
  });

  it("finds a payment whose notice was lost", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const { late, url } = await payPage(site);
    await site.fetch(url, form({ way: "lost" }));
    expect(await stateOf(site, late.id)).not.toBe("paid");
    await site.advance("3h");
    expect(await stateOf(site, late.id)).toBe("paid");
  });

  it("waits for a bank payment to clear", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const { late, url } = await payPage(site);
    await site.fetch(url, form({ way: "bank" }));
    expect(await stateOf(site, late.id)).not.toBe("paid");
    expect((await site.fetch(`${url}/settle`, form({ cleared: "1" }))).status).toBe(303);
    expect(await stateOf(site, late.id)).toBe("paid");
  });

  it("puts a refund made at Stripe on the invoice, and no more than was paid", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const { url } = await payPage(site);
    await site.fetch(url, form({ way: "card" }));
    expect((await site.fetch(`${url}/refund`, form({ cents: "100" }))).status).toBe(303);
    await site.advance("1h");
    expect(await (await site.fetch("/__offline/mail.json")).text()).toContain("refunded on");
    expect((await site.fetch(`${url}/refund`, form({ cents: "100000000" }))).status).toBe(404);
  });
});


describe("a run's copy", () => {
  it("carries on from where it was saved, and leaves the named file as it was", async () => {
    const dir = mkdtempSync(join(tmpdir(), "offline-")), file = join(dir, "copy.json");
    try {
      const before = readFileSync(join(DATA_DIR, "new-organization.json"), "utf8");
      const site = await offlineSite(loadData("new-organization"));
      const cookie = await site.signIn("mina.okafor@fernhollow.example");
      const org = (await site.repo.listTenants())[0]!;
      const made = await call(site, cookie, `/t/${org.id}/projects`, "POST", { name: "Reading club sign-ups" });
      expect(made.status, JSON.stringify(made.body)).toBe(201);
      await site.advance("2d");
      saveData(file, site.snapshot());
      const at = Date.now();
      resetClock();

      const again = await offlineSite(loadData(file));
      expect(Math.abs(Date.now() - at)).toBeLessThan(5000);
      expect((await again.repo.listProjects(org.id)).map((p) => p.name)).toContain("Reading club sign-ups");
      expect((await call(again, await again.signIn("mina.okafor@fernhollow.example"), "/me")).status).toBe(200);
      expect(readFileSync(join(DATA_DIR, "new-organization.json"), "utf8")).toBe(before);
    } finally { rmSync(dir, { recursive: true }); }
  });

  it("keeps a file once under its link", async () => {
    const site = await offlineSite(loadData("new-organization"));
    const put = () => site.fetch("/__offline/files/a%2Fb", { method: "PUT", headers: { "content-type": "text/plain" }, body: "hello" });
    expect((await put()).status).toBe(200);
    expect((await put()).status).toBe(412);
    expect(await (await site.fetch("/__offline/files/a%2Fb?name=b.txt")).text()).toBe("hello");
  });
});


describe("the clock", () => {
  it("moves by hours, doing each hour's work: an invoice comes due and its reminder goes out", async () => {
    const site = await offlineSite(loadData("overdue-invoice"));
    const from = Date.now(), overdue = () => site.data.mail.filter((m) => m.to === RUTH && m.subject.startsWith("Invoice overdue")).length;
    const before = overdue();
    const { failed } = await site.advance("35d");
    expect(failed).toEqual([]);
    expect(Date.now() - from).toBeGreaterThanOrEqual(35 * 86_400_000);
    expect(overdue()).toBeGreaterThan(before);
  });

  it.each(["", "0d", "-1d", "9999d", "1y"])("won't move by %j", async (by) => {
    const site = await offlineSite(loadData("new-organization"));
    await expect(site.advance(by)).rejects.toThrow("move the clock by");
  });
});


describe("the table", () => {
  const put = (row: object) => ({ put: { PK: "A", SK: "a", ...row }, guard: { always: true } as const });
  it("refuses what DynamoDB refuses", async () => {
    const t = new OfflineTable();
    const no = async (p: Promise<unknown>) => expect(p).rejects.toMatchObject({ name: "ValidationException" });
    await no(t.write([]));
    await no(t.write(Array.from({ length: 101 }, (_, i) => put({ SK: `s${i}` }))));
    await no(t.write([put({}), put({})]));
    await no(t.write([put({ SK: "" })]));
    await no(t.write([put({ GSI1PK: "", GSI1SK: "x" })]));
    await no(t.write([put({ words: "w".repeat(400 * 1024) })]));
    await no(t.queryPage("A", "b", { limit: 1, after: "a" }));
    expect(t.snapshot()).toEqual([]);
  });

  it("counts units as DynamoDB bills them", async () => {
    const t = new OfflineTable();
    await t.write([put({ words: "w".repeat(1500) })]);
    expect(t.resetCounts()).toMatchObject({ writes: 1, writeUnits: 2 });
    await t.write([put({}), put({ SK: "b", GSI1PK: "g", GSI1SK: "g" })]);
    // Two rows at two each in a transaction, and one more for the index
    expect(t.resetCounts()).toMatchObject({ writes: 1, writeUnits: 5 });
    await t.get("A", "a");
    await t.query("A", "", { eventual: true });
    expect(t.resetCounts()).toMatchObject({ reads: 2, readUnits: 1.5 });
  });
});
