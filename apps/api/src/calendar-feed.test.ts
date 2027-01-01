// apps/api/src/calendar-feed.test.ts - The private calendar address: it holds only what its person may read, decided at each
// read; it answers with nothing once it is turned off, replaced, or its person is removed or signs out everywhere;
// its key is in no stored row and no log; and reads are limited.


import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calendarEvent, type CalendarMonth, inChangesFeed, plusDays, sha256Hex } from "@1neon/domain";
import { createApp } from "./app.ts";
import { hold } from "./lib/hold.ts";
import { FEED_LIMITS } from "./routes/calendar-feed.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let table: MemoryTable;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
// Everything written to the console during a test
let logged: string[];

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(),
  });
  logged = [];
  for (const level of ["log", "info", "warn", "error", "debug"] as const) vi.spyOn(console, level).mockImplementation((...a: unknown[]) => void logged.push(a.map(String).join(" ")));
});
afterEach(() => vi.restoreAllMocks());

/** Call the API as a signed-in person */
const as = (email: string, method: string, path: string, body?: unknown) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
/** Read an address as a calendar app does: no sign-in, no headers of ours */
const fetchFeed = (url: string, ip = "203.0.113.7") => app.request(url.replace("https://neon1.tech", ""), { headers: { "x-forwarded-for": ip } });
/** Make (or replace) a person's address and return it */
async function subscribe(email: string, tid: string) {
  const r = await as(email, "POST", `/t/${tid}/calendar/feed`, {});
  expect(r.status).toBe(201);
  return ((await r.json()) as { url: string }).url;
}
const unfold = (file: string) => file.replace(/\r\n /g, "").split("\r\n");
const summaries = (file: string) => unfold(file).filter((l) => l.startsWith("SUMMARY:")).map((l) => l.slice(8).replace(/\\([,;\\])/g, "$1")).sort();
const uids = (file: string) => unfold(file).filter((l) => l.startsWith("UID:")).map((l) => l.slice(4)).sort();
/** Every dated thing Home's calendar shows this person across the feed's reach, as the ids a file would carry */
async function onHome(email: string, tid: string) {
  const first = (await (await as(email, "GET", `/t/${tid}/calendar`)).json()) as CalendarMonth;
  const from = plusDays(first.today, -31), to = plusDays(first.today, 366);
  const out = new Set<string>();
  const titles = new Set<string>();
  const words = new Map<string, string>();
  for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = plusDays(`${m}-28`, 7).slice(0, 7)) {
    const cal = (await (await as(email, "GET", `/t/${tid}/calendar?month=${m}`)).json()) as CalendarMonth;
    for (const e of [...cal.entries, ...cal.overdue]) {
      if (e.date > to || (e.date < from && !e.overdue)) continue;
      out.add(calendarEvent(e, tid).uid);
      titles.add(e.title);
      words.set(calendarEvent(e, tid).uid, calendarEvent(e, tid).title);
    }
  }
  return { uids: [...out].sort(), titles, words: [...words.values()].sort() };
}


describe("what the address holds", () => {
  it("holds what Home's calendar shows its person, and nothing from another organization", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const r = await fetchFeed(url);
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(r.headers.get("cache-control")).toBe("no-store");
    const file = await r.text();
    const home = await onHome(s.raj.email, s.acme.id);
    expect(home.uids.length).toBeGreaterThan(3);
    expect(uids(file)).toEqual(home.uids);
    expect(summaries(file)).toEqual(home.words);
    // An editor's address holds the editor's own view, read at that moment
    const dana = (await repo.getUser(s.dana.id))!;
    await repo.saveUser({ ...dana, strongAuth: true, version: dana.version + 1 }, dana.version);
    const theirs = await (await fetchFeed(await subscribe(s.dana.email, s.acme.id))).text();
    const editor = await onHome(s.dana.email, s.acme.id);
    expect([uids(theirs), summaries(theirs)]).toEqual([editor.uids, editor.words]);
    // Ridgeview's dates are Lee's, and none of them are here
    const lee = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...lee, status: "joined", joinedAt: new Date().toISOString(), version: lee.version + 1 }, { version: lee.version });
    const other = await onHome(s.lee.email, s.harbor.id);
    expect(other.uids.length).toBeGreaterThan(0);
    for (const id of other.uids) expect(file).not.toContain(id);
    for (const l of unfold(file).filter((x) => x.startsWith("URL:"))) expect(l).toMatch(/^URL:https:\/\/neon1\.tech\/1NEON\/o\/harborline-outfitters(\/|\?)/);
  });

  it("holds nothing for someone invited again who hasn't accepted, and fills again once they have", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const member = async () => (await repo.getMember(s.acme.id, s.raj.id))!;
    const joined = await member();
    await repo.saveMember({ ...joined, status: "invited", version: joined.version + 1 }, { version: joined.version });
    expect(uids(await (await fetchFeed(url)).text())).toEqual([]);
    await repo.saveMember({ ...joined, version: joined.version + 2 }, { version: joined.version + 1 });
    expect(uids(await (await fetchFeed(url)).text()).length).toBeGreaterThan(3);
  });

  it("is a valid calendar: CRLF lines of 75 bytes at most, and each event with an id, a stamp, a start, and a title", async () => {
    const file = await (await fetchFeed(await subscribe(s.raj.email, s.acme.id))).text();
    expect(file.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:")).toBe(true);
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(file.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    for (const l of file.split("\r\n")) expect(Buffer.byteLength(l)).toBeLessThanOrEqual(75);
    const events = unfold(file).join("\n").split("BEGIN:VEVENT").slice(1);
    for (const e of events) {
      expect(e).toMatch(/\nUID:\S+@1neon\.neon1\.tech\n/);
      expect(e).toMatch(/\nDTSTAMP:\d{8}T\d{6}Z\n/);
      expect(e).toMatch(/\nDTSTART(;VALUE=DATE:\d{8}|:\d{8}T\d{6}Z)\n/);
      expect(e).toMatch(/\nSUMMARY:.+\n/);
      expect(e).toMatch(/\nEND:VEVENT\n/);
    }
    expect(new Set(uids(file)).size).toBe(events.length);
  });

  it("carries titles, dates, and links: no amount, no person's id or address, no notes", async () => {
    const file = await (await fetchFeed(await subscribe(s.raj.email, s.acme.id))).text();
    expect(file).not.toMatch(/\$|\d\.\d\d\b/);
    for (const u of [s.raj, s.dana, s.pradeep]) {
      expect(file).not.toContain(u.id);
      expect(file).not.toContain(u.email);
    }
    const allowed = /^(BEGIN|END|VERSION|PRODID|CALSCALE|METHOD|X-WR-CALNAME|REFRESH-INTERVAL;VALUE=DURATION|X-PUBLISHED-TTL|UID|DTSTAMP|DTSTART|DTSTART;VALUE=DATE|DTEND|DTEND;VALUE=DATE|TRANSP|SUMMARY|DESCRIPTION|URL):/;
    for (const l of unfold(file).filter(Boolean)) expect(l).toMatch(allowed);
    for (const l of unfold(file).filter((x) => x.startsWith("DESCRIPTION:"))) expect(l).toMatch(/^DESCRIPTION:Open in 1NEON: https:/);
  });
});


describe("who may have one", () => {
  it("takes a session that has proved a second step", async () => {
    const r = await as(s.dana.email, "POST", `/t/${s.acme.id}/calendar/feed`, {});
    expect([r.status, ((await r.json()) as { error: string }).error]).toEqual([403, "strong_auth_required"]);
    expect(await (await as(s.dana.email, "GET", `/t/${s.acme.id}/calendar/feed`)).json()).toEqual({ available: true, feed: null });
  });

  it("is not for neon1's own account, a free account, or someone outside the organization", async () => {
    expect((await as(OP, "POST", `/t/${s.acme.id}/calendar/feed`, {})).status).toBe(403);
    expect(await (await as(OP, "GET", `/t/${s.acme.id}/calendar/feed`)).json()).toEqual({ available: false });
    expect((await as(s.noor.email, "POST", `/t/${s.calder.id}/calendar/feed`, {})).status).toBe(403);
    expect(await (await as(s.noor.email, "GET", `/t/${s.calder.id}/calendar/feed`)).json()).toEqual({ available: false });
    expect((await as(s.lee.email, "POST", `/t/${s.acme.id}/calendar/feed`, {})).status).toBe(404);
    expect(table.snapshot().some((r) => String(r.PK).startsWith("CALFEED#"))).toBe(false);
  });
});


describe("when it stops", () => {
  // A calendar with nothing in it, and the same bytes whatever the reason
  const empty = async (url: string) => {
    const [r, never] = await Promise.all([fetchFeed(url), fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics?key=${"A".repeat(43)}`)]);
    expect(r.status).toBe(200);
    const file = await r.text();
    expect(file).not.toContain("BEGIN:VEVENT");
    expect(file).toBe(await never.text());
  };

  it("answers with nothing for a key that never existed, a malformed one, and none at all", async () => {
    for (const q of ["", "?key=", "?key=short", `?key=${"A".repeat(43)}`, `?key=${"A".repeat(44)}`, "?key=../../t"]) {
      const r = await fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics${q}`);
      expect([q, r.status, (await r.text()).includes("BEGIN:VEVENT")]).toEqual([q, 200, false]);
    }
  });

  it("stops at once when turned off", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    expect(uids(await (await fetchFeed(url)).text()).length).toBeGreaterThan(0);
    expect((await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`)).status).toBe(204);
    await empty(url);
    expect(await (await as(s.raj.email, "GET", `/t/${s.acme.id}/calendar/feed`)).json()).toEqual({ available: true, feed: null });
  });

  it("stops the old address at once when replaced, and the new one works", async () => {
    const old = await subscribe(s.raj.email, s.acme.id);
    const next = await subscribe(s.raj.email, s.acme.id);
    expect(next).not.toBe(old);
    await empty(old);
    expect(uids(await (await fetchFeed(next)).text()).length).toBeGreaterThan(0);
    expect(table.snapshot().filter((r) => String(r.PK).startsWith("CALFEED#"))).toHaveLength(1);
  });

  const setStatus = async (uid: string, status: string) => {
    const m = (await repo.getMember(s.acme.id, uid))!;
    const r = await as(OP, "PATCH", `/t/${s.acme.id}/members/${uid}`, { status, version: m.version });
    expect(r.status).toBe(200);
  };

  it("ends when its person is removed, with no read in between, and stays ended if they come back", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    await setStatus(s.raj.id, "deactivated");
    expect(table.snapshot().some((r) => String(r.PK).startsWith("CALFEED#") || String(r.SK).startsWith("CALFEED#"))).toBe(false);
    await setStatus(s.raj.id, "joined");
    await empty(url);
    expect(await (await as(s.raj.email, "GET", `/t/${s.acme.id}/calendar/feed`)).json()).toEqual({ available: true, feed: null });
  });

  it("ends when a removed person is invited back, even if ending it at removal failed", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const m = (await repo.getMember(s.acme.id, s.raj.id))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    await setStatus(s.raj.id, "joined");
    expect(table.snapshot().some((r) => String(r.PK).startsWith("CALFEED#") || String(r.SK).startsWith("CALFEED#"))).toBe(false);
    await empty(url);
  });

  it("stops at once for a person removed some other way, and takes its rows with it", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const m = (await repo.getMember(s.acme.id, s.raj.id))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    await empty(url);
    expect(table.snapshot().some((r) => String(r.PK).startsWith("CALFEED#") || String(r.SK).startsWith("CALFEED#"))).toBe(false);
  });

  it("is empty while the organization is archived, and reads again when it is back", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, status: "archived", version: t.version + 1 }, { version: t.version })]);
    await empty(url);
    await repo.table.write([repo.tenantOp({ ...t, version: t.version + 2 }, { version: t.version + 1 })]);
    expect(await (await fetchFeed(url)).text()).toContain("BEGIN:VEVENT");
  });

  it("can't be made during a hold after \"This wasn't me\", but can still be turned off", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    await hold(repo, s.raj.id);
    const r = await as(s.raj.email, "POST", `/t/${s.acme.id}/calendar/feed`, {});
    expect([r.status, ((await r.json()) as { error: string }).error]).toEqual([403, "held"]);
    expect(await (await fetchFeed(url)).text()).toContain("BEGIN:VEVENT");
    expect((await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`)).status).toBeLessThan(300);
    await empty(url);
  });

  it("a read that finishes late never brings back an address that was replaced or turned off meanwhile", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const own = () => table.snapshot().find((r) => r.PK === `USER#${s.raj.id}` && String(r.SK).startsWith("CALFEED#"));
    // The read's last step is the "last read" mark; hold it until the person has replaced the address
    const write = table.write.bind(table);
    let late: (() => Promise<unknown>) | undefined;
    vi.spyOn(table, "write").mockImplementation(async (ops) => {
      const mark = ops.length === 1 && "put" in ops[0]! && (ops[0].put as { lastReadAt?: string }).lastReadAt;
      if (mark && !late) { late = () => write(ops); return; }
      return write(ops);
    });
    expect((await fetchFeed(url)).status).toBe(200);
    expect(late).toBeDefined();
    const next = await subscribe(s.raj.email, s.acme.id);
    const hash = own()!.hash;
    await late!().catch(() => undefined);
    expect(own()!.hash).toBe(hash);
    await empty(url);
    // And turned off: the late mark doesn't leave a row behind
    late = undefined;
    expect(await (await fetchFeed(next)).text()).toContain("BEGIN:VEVENT");
    await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`);
    await late!().catch(() => undefined);
    expect(own()).toBeUndefined();
    // Turned off and made again while a read was out: the new address is untouched by the old read's mark
    late = undefined;
    const third = await subscribe(s.raj.email, s.acme.id);
    await fetchFeed(third);
    await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`);
    const fourth = await subscribe(s.raj.email, s.acme.id);
    const kept = own()!.hash;
    await late!().catch(() => undefined);
    expect(own()!.hash).toBe(kept);
    vi.mocked(table.write).mockRestore();
    expect(await (await fetchFeed(fourth)).text()).toContain("BEGIN:VEVENT");
    expect(await (await fetchFeed(fourth)).text()).toContain("BEGIN:VEVENT");
  });

  it("is on the organization's record but not in its updates, its bell, or its emails", async () => {
    await subscribe(s.raj.email, s.acme.id);
    await subscribe(s.raj.email, s.acme.id);
    await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`);
    const acts = table.snapshot().filter((r) => String(r.action ?? "").startsWith("calfeed.") && r.type !== "security");
    expect(acts.map((r) => r.action).sort()).toEqual(["calfeed.made", "calfeed.off", "calfeed.replaced"]);
    for (const a of acts) expect([inChangesFeed(String(a.action)), JSON.stringify(a)].join()).not.toMatch(/^true|key=/);
    // Nothing waits to be sent to anyone about them
    expect(table.snapshot().filter((r) => JSON.stringify(r).includes("calfeed.") && r.type !== "audit" && r.type !== "security")).toEqual([]);
  });

  it("stops at once when its person signs out everywhere", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    expect((await as(s.raj.email, "POST", "/me/security/signout-all", {})).status).toBe(200);
    await empty(url);
  });

  it("is listed in Account safety, by organization and never by address, and can be turned off there", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    await fetchFeed(url);
    const safety = (await (await as(s.raj.email, "GET", "/me/security")).json()) as { feeds: Record<string, string>[] };
    expect(safety.feeds).toHaveLength(1);
    expect(Object.keys(safety.feeds[0]!).sort()).toEqual(["createdAt", "lastReadAt", "org", "tenantId"]);
    // The last read is kept to the hour, never the minute
    expect(String((safety.feeds[0] as { lastReadAt?: string }).lastReadAt)).toMatch(/T\d\d:00:00\.000Z$/);
    expect(safety.feeds[0]!.org).toBe("Harborline Outfitters");
    // Someone else can't turn it off
    expect((await as(s.dana.email, "DELETE", `/me/security/calendar/${s.acme.id}`)).status).toBe(204);
    expect(uids(await (await fetchFeed(url)).text()).length).toBeGreaterThan(0);
    expect((await as(s.raj.email, "DELETE", `/me/security/calendar/${s.acme.id}`)).status).toBe(204);
    await empty(url);
  });
});


describe("the key", () => {
  it("is in no stored row, no activity record, and no log, whether a read works, is refused, or fails", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    const key = new URL(url).searchParams.get("key")!;
    expect(key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const hash = await sha256Hex(key);
    await fetchFeed(url);
    await fetchFeed(`${url}x`);
    // A read that breaks part-way: the store fails after the address is found
    const get = table.get.bind(table);
    let n = 0;
    vi.spyOn(table, "get").mockImplementation(async (pk, sk) => { if (String(pk).startsWith("CALFEED#") && ++n > 0) throw new Error(`could not read ${pk} for ${url}`); return get(pk, sk); });
    const broken = await fetchFeed(url);
    expect([broken.status, await broken.text()]).toEqual([503, ""]);
    vi.mocked(table.get).mockRestore();
    await as(s.raj.email, "DELETE", `/t/${s.acme.id}/calendar/feed`);
    const stored = JSON.stringify(table.snapshot());
    expect(stored).not.toContain(key);
    expect(logged.length).toBeGreaterThan(0);
    for (const line of logged) {
      expect(line).not.toContain(key);
      expect(line).not.toContain(hash);
      expect(line).not.toContain("calendar.ics");
    }
    // What people can read back never has it either: the organization's activity and the account's own
    const seen = JSON.stringify([await (await as(s.raj.email, "GET", "/me/security")).json(), await (await as(s.raj.email, "GET", `/t/${s.acme.id}/calendar/feed`)).json()]);
    expect(seen).not.toContain(key);
    expect(seen).not.toContain(hash);
  });

  it("travels in the query string, which the API's access log leaves out", () => {
    const tf = readFileSync(fileURLToPath(new URL("../../../infra/modules/api/http.tf", import.meta.url)), "utf8");
    const format = tf.slice(tf.indexOf("access_log_settings"), tf.indexOf("}", tf.indexOf("format = jsonencode")) + 1);
    expect(format).toContain("$context.path");
    expect(format).not.toMatch(/querystring|\$context\.requestOverride|\$request|rawQueryString/i);
  });

  it("differs every time and is never guessable from the person or the organization", async () => {
    const a = new URL(await subscribe(s.raj.email, s.acme.id)).searchParams.get("key")!;
    const b = new URL(await subscribe(s.raj.email, s.acme.id)).searchParams.get("key")!;
    expect(a).not.toBe(b);
    for (const k of [a, b]) for (const part of [s.raj.id, s.acme.id]) expect(k).not.toContain(part);
  });
});


describe("limits", () => {
  it("slows one address read too often, and tells the app when to come back", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    for (let i = 0; i < FEED_LIMITS.feed; i++) expect((await fetchFeed(url, `198.51.100.${i % 200}`)).status).toBe(200);
    const r = await fetchFeed(url, "198.51.100.250");
    expect([r.status, r.headers.get("retry-after"), await r.text()]).toEqual([429, "600", ""]);
  });

  it("slows one network trying keys, without touching another network or a real address read from the same place", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    for (let i = 0; i < FEED_LIMITS.network; i++) await fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics?key=${String(i).padStart(43, "A")}`, "192.0.2.9");
    expect((await fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics?key=${"B".repeat(43)}`, "192.0.2.9")).status).toBe(429);
    expect((await fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics?key=nope`, "192.0.2.9")).status).toBe(429);
    expect((await fetchFeed(`https://neon1.tech/1NEON/api/calendar.ics?key=${"B".repeat(43)}`, "192.0.2.10")).status).toBe(200);
    expect(await (await fetchFeed(url, "192.0.2.9")).text()).toContain("BEGIN:VEVENT");
  });

  it("real reads never count against the network they come from", async () => {
    const url = await subscribe(s.raj.email, s.acme.id);
    for (let i = 0; i < FEED_LIMITS.feed; i++) await fetchFeed(url, "192.0.2.9");
    // One count, the address's own
    expect(table.snapshot().filter((r) => String(r.SK).startsWith("FEEDREAD#")).length).toBe(1);
  });
});
