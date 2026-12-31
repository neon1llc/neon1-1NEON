// apps/api/src/verify-contract.test.ts - What 1NEON and neon1-verify agree on (contracts/1neon-verify.json), checked from 1NEON's
// side: each page request makes exactly the calls the contract lists, and acts on their answers. "<...>" stands for a value
// neon1-verify makes up.
import { LambdaClient } from "@aws-sdk/client-lambda";
import { afterEach, expect, it, vi } from "vitest";
import contract from "../contracts/1neon-verify.json" with { type: "json" };
import { createApp } from "./app.ts";
import { LambdaVerifier } from "./lib/verify.ts";
import { LambdaPass, MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


type Ask = { name: string; request: Record<string, unknown>; response: Record<string, unknown> };
const asks = contract.asks as Ask[];
const ask = (name: string) => asks.find((a) => a.name === name) ?? expect.unreachable(`no ask named "${name}"`);

let sent: unknown[];
let mailer: MemoryMailer;
afterEach(() => vi.restoreAllMocks());

// neon1-verify answering these asks in order, and an app in front of it
function service(names: string[]) {
  const answers = names.map((n) => ask(n).response);
  sent = [];
  vi.spyOn(LambdaClient.prototype, "send").mockImplementation((async (c: { input: { Payload: Uint8Array } }) => {
    sent.push(JSON.parse(new TextDecoder().decode(c.input.Payload)));
    return { Payload: new TextEncoder().encode(JSON.stringify(answers.shift())) };
  }) as never);
  mailer = new MemoryMailer();
  return createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: ["op@neon1.example"], devAuth: true },
    repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), verify: new LambdaVerifier("verify"),
  });
}
const PAGE = { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": "203.0.113.7", "user-agent": ask("a challenge for a form").request.agent as string };
const get = (path: string) => (app: ReturnType<typeof service>) => app.request(`/1NEON/api${path}`, { headers: PAGE });
const post = (path: string, body: unknown) => (app: ReturnType<typeof service>) => app.request(`/1NEON/api${path}`, { method: "POST", headers: PAGE, body: JSON.stringify(body) });

const email = "tomas@example.com";
const signals = { keys: 40, pointers: 3, touches: 0 };
const solved = (action: string) => ({ id: `<solved ${action} id>`, nonce: `<solved ${action} nonce>`, signals });
const form = (check: object = solved("contact"), more: object = {}) => post("/contact", { name: "Tomas Greer", email, today: "We retype orders from email every Friday.", check, ...more });

// The asks one page request makes, what the page is told, and what neon1 or the person is mailed
const PAGES: [string, string[], ReturnType<typeof get>, number, object, RegExp?][] = [
  ["a form opens", ["a challenge for a form"], get("/check/challenge/contact"), 200, { challenge: { id: "<any>" } }],
  ["a form is sent", ["a solved form goes on", "an address on a form is looked up", "a browser that never proved the address"], form(), 200, {}, /\(email not confirmed\)/],
  ["a form is sent by something that fills hidden fields", ["a form whose hidden field was filled goes on, marked", "an address on a form is looked up", "a browser that never proved the address"], form(undefined, { website: "x" }), 200, {}, /possible spam/],
  ["a form is sent while the table is down", ["a form goes on unchecked when the service has lost its table"], form(), 200, {}, /\(unchecked\)/],
  ["a form sat open too long", ["an old challenge gets a new one"], form({ id: "a".repeat(32), nonce: "1", signals }), 409, { error: "check_again" }],
  ["a form comes from a flagged network", ["a flagged network is asked to verify an email"], form(), 403, { error: "check_email" }],
  ["an address is typed", ["an address as it's typed"], post("/check/address", { email }), 200, { ok: true }],
  ["an address is mistyped", ["a mistyped domain gets a suggestion"], post("/check/address", { email: "tomas@gmial.com" }), 200, { suggest: "<any>" }],
  ["a code is asked for", ["a solved check before a code", "a code to send"], post("/check/code", { email, check: solved("code") }), 200, { ok: true, ticket: "<any>" }, /code/i],
  ["the code is typed", ["the right code"], post("/check/confirm", { email, code: "<code>", ticket: "<ticket>" }), 200, { ok: true }],
  ["the code is mistyped", ["the wrong code"], post("/check/confirm", { email, code: "nope", ticket: "<ticket>" }), 200, { ok: false, reason: "wrong" }],
];
// The calls 1NEON's own sign-in makes
const PASSES: Record<string, (p: LambdaPass) => Promise<unknown>> = {
  "a signed-in browser is remembered": async (p) => expect(await p.remember(email, "session-0123456789abcdef")).toBe("<any>"),
  "every browser is forgotten": (p) => p.forget(email),
  "an address with no pass to forget": (p) => p.forget("not an address"),
};

it("makes every ask in the contract", () => {
  expect([...new Set([...PAGES.flatMap(([, names]) => names), ...Object.keys(PASSES)])].sort()).toEqual(asks.map((a) => a.name).sort());
});

it.each(PAGES)("%s", async (_name, names, request, status, says, mail) => {
  const filled = names.map((n) => ask(n));
  const app = service(names);
  // The pass a check hands back is the one the next call carries
  const expected = filled.map((a) => (a.request.pass === "<pass>" ? { ...a.request, pass: "<any>" } : a.request));
  const r = await request(app);
  expect(sent).toEqual(expected);
  expect(r.status).toBe(status);
  expect(await r.json()).toMatchObject(says);
  if (mail) expect(mailer.sent[0]?.subject).toMatch(mail);
  else expect(mailer.sent).toHaveLength(0);
});

it.each(Object.entries(PASSES))("%s", async (name, call) => {
  service([name]);
  await call(new LambdaPass("verify"));
  expect(sent).toEqual([ask(name).request]);
});
