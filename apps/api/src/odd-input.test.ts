// apps/api/src/odd-input.test.ts - Whatever is sent to a route, it answers in plain words, never with a 500. fast-check
// makes each body from the route's own schema, so it gets past validation and into the code behind it.


import * as fc from "fast-check";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { z } from "zod";
import { createApp } from "./app.ts";
import { seedMatris } from "./fixtures/matris.ts";
import { ROUTES } from "./lib/allowed.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


// The schema each request was read with, noted as body() parses it
const seen = vi.hoisted(() => ({ schema: undefined as unknown }));
vi.mock("./lib/http.ts", async (real) => {
  const http = await real<typeof import("./lib/http.ts")>();
  return { ...http, body: (c: never, schema: never) => { seen.schema = schema; return http.body(c, schema); } };
});


const OWNER = "hello@neon1.tech";
// A run always tries the same input. ODD_INPUT_SEED tries other input, ODD_INPUT_RUNS more of it
const SEED = Number(process.env.ODD_INPUT_SEED ?? 1229);
const RUNS = Number(process.env.ODD_INPUT_RUNS ?? 12);
const QUERIES = ["archived", "dollars", "email", "from", "month", "p", "provider", "q", "test", "tier", "upTo", "user", "version", "view", "waiting"];


type Json = { [k: string]: any };
const table = new MemoryTable();
const repo = new Repo(table);
let rows: ReturnType<MemoryTable["snapshot"]>;
let logged: string[] = [];


/** Values a JSON Schema allows: mostly odd ones, and some that belong to the seeded data so the code behind has something to find */
function valuesOf(schema: Json, ids: string[], key = ""): fc.Arbitrary<unknown> {
  const inner = (s: Json, k = key) => valuesOf(s, ids, k);
  if ("const" in schema) return fc.constant(schema.const);
  if (schema.enum) return fc.constantFrom(...schema.enum);
  const any = schema.anyOf ?? schema.oneOf;
  if (any) return fc.oneof(...any.map((s: Json) => inner(s)));
  if (schema.allOf) return fc.tuple(...schema.allOf.map((s: Json) => inner(s))).map((parts) => Object.assign({}, ...parts));
  switch (schema.type) {
    case "null": return fc.constant(null);
    case "boolean": return fc.boolean();
    case "integer":
    case "number": {
      // The version of a seeded row, or every change ends at "someone else saved first"
      if (key === "version") return fc.constantFrom(1, 2, 3);
      const min = schema.minimum ?? (schema.exclusiveMinimum !== undefined ? schema.exclusiveMinimum + (schema.type === "integer" ? 1 : 0.25) : -1e6);
      const max = Math.max(min, Math.min(schema.maximum ?? min + 2e6, min + 2e6));
      const whole = fc.integer({ min: Math.ceil(min), max: Math.max(Math.ceil(min), Math.floor(max)) });
      // Hours go by the quarter
      return schema.type === "integer" ? whole : fc.oneof({ weight: 4, arbitrary: whole.map((n) => Math.min(max, n + 0.25)) }, fc.double({ min, max, noNaN: true }));
    }
    case "array": return fc.array(inner(schema.items ?? {}), { minLength: schema.minItems ?? 0, maxLength: Math.min(schema.maxItems ?? 3, Math.max(3, schema.minItems ?? 0)) });
    case "object": {
      const known = schema.properties ?? {};
      if (!Object.keys(known).length && typeof schema.additionalProperties === "object") return fc.dictionary(fc.oneof(fc.constantFrom(...ids), fc.string({ maxLength: 8 })), inner(schema.additionalProperties), { maxKeys: 3 });
      return fc.record(Object.fromEntries(Object.entries<Json>(known).map(([k, s]) => [k, inner(s, k)])), { requiredKeys: schema.required ?? [] });
    }
    case "string": {
      const size = { minLength: schema.minLength ?? 0, maxLength: Math.min(schema.maxLength ?? 60, Math.max(60, schema.minLength ?? 0)) };
      if (schema.format === "email") return fc.constantFrom(OWNER, "someone@client.example", "a+b@sub.client.example");
      if (schema.format === "date") return fc.constantFrom("2026-12-29", "2027-02-28", "0001-01-01", "9999-12-31");
      if (schema.format === "date-time") return fc.constantFrom("2026-12-29T12:00:00.000Z", "0001-01-01T00:00:00Z", "9999-12-31T23:59:59.999Z");
      if (schema.format === "uri") return fc.constantFrom("https://client.example/a?b=c", "https://xn--80ak6aa92e.example/");
      if (schema.pattern) return fc.stringMatching(new RegExp(schema.pattern));
      return fc.oneof({ weight: 4, arbitrary: fc.string({ ...size, unit: "binary" }) }, { weight: 2, arbitrary: fc.string(size) },
        { weight: 2, arbitrary: fc.constantFrom(...ids, OWNER, "2026-12-29", "__proto__", "constructor", "../..", "#").filter((v) => v.length >= size.minLength && v.length <= (schema.maxLength ?? 1e6)) });
    }
    default: return fc.jsonValue({ maxDepth: 2 });
  }
}


/** Requests to one route: its parameters filled from the seeded rows, a project's own item for one, asked by neon1 or by someone in that organization */
function asksOf(route: string): fc.Arbitrary<{ at: string; as: string }> {
  const names = [...route.matchAll(/:(\w+)(?:\{[^}]*\})?/g)].map((m) => m[1]!);
  const own = names.filter((n) => n !== "tid" && n !== "pid");
  const emails = new Map(rows.filter((r) => r.SK === "PROFILE").map((r) => [r.id, String(r.email)]));
  const people = new Map<string, string[]>();
  for (const r of rows) if (r.SK.startsWith("MEMBER#")) people.set(r.PK, [...(people.get(r.PK) ?? []), emails.get(r.userId) ?? OWNER]);
  const places = rows.flatMap((r) => {
    const [, tid, pid] = /^T#([^#]+)(?:#P#([^#]+))?$/.exec(r.PK) ?? [];
    const id = String(r.id ?? r.userId ?? "");
    if (!tid || (route.includes("/invoices/") && r.kind !== "invoice")) return [];
    return [{ tid, pid: pid ?? (id.startsWith("p") ? id : ""), id }];
  });
  const fits = places.filter((p) => (!names.includes("pid") || p.pid) && (!own.length || own.some((n) => p.id.startsWith(n === "pgid" ? "main" : n[0]!))));
  const odd = fc.string({ minLength: 1, maxLength: 20 }).map(encodeURIComponent).filter((v) => !/^\.+$/.test(v));
  return fc.record({ place: fc.constantFrom(...(fits.length ? fits : [{ tid: "t", pid: "p", id: "" }])), junk: odd, roll: fc.nat(9), asker: fc.nat(99) }).map(({ place, junk, roll, asker }) => {
    const members = people.get(`T#${place.tid}`) ?? [];
    return {
      at: route.replace("*", "projects").replace(/:(\w+)(?:\{[^}]*\})?/g, (_, name: string) => (name === "tid" ? place.tid : name === "pid" ? place.pid : roll === 0 || !place.id ? junk : place.id)),
      as: asker % 2 && members.length ? members[(asker >> 1) % members.length]! : OWNER,
    };
  });
}


const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OWNER], devAuth: true }, repo,
  directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
const send = (as: string, method: string, path: string, body?: unknown) => app.request(`/1NEON/api${path}`, {
  method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, ...(method === "GET" ? {} : { body: JSON.stringify(body ?? {}) }) });


beforeAll(async () => {
  await seed(repo, OWNER);
  await seedMatris(repo, { operators: [OWNER] });
  rows = table.snapshot();
});
beforeEach(() => {
  logged = [];
  vi.spyOn(console, "error").mockImplementation((line) => void logged.push(String(line)));
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });


it.each(Object.keys(ROUTES))("%s", async (route) => {
  const [method, path] = route.split(" ") as [string, string];
  const ids = [...new Set(rows.map((r) => String(r.id ?? "")).filter(Boolean))].slice(0, 200);
  const query = fc.dictionary(fc.constantFrom(...QUERIES), fc.oneof(fc.string({ maxLength: 20 }), fc.constantFrom("1", "true", "2026-12", ...ids)), { maxKeys: 2 });
  // A delete names the version it saw
  const asked = fc.record({ ask: asksOf(path), query: method === "DELETE" ? query.map((q) => ({ version: "1", ...q })) : query });
  // An empty body first, to learn which schema this route reads
  seen.schema = undefined;
  await fc.assert(fc.asyncProperty(asksOf(path), async ({ as, at }) => { if (!seen.schema) { table.restore(rows); await send(as, method, at); } }), { numRuns: 25, seed: SEED });
  const schema = seen.schema ? z.toJSONSchema(seen.schema as z.ZodType, { unrepresentable: "any", io: "input" }) as Json : undefined;
  const body = schema ? valuesOf(schema, ids) : fc.jsonValue({ maxDepth: 2 });
  await fc.assert(fc.asyncProperty(asked, body, async ({ ask, query: q }, sent) => {
    table.restore(rows);
    logged = [];
    const answer = await send(ask.as, method, `${ask.at}?${new URLSearchParams(q)}`, sent);
    expect(answer.status, `${await answer.clone().text()} ${logged.join(" ").slice(0, 600)}`).not.toBe(500);
  }), { numRuns: RUNS, seed: SEED });
});
