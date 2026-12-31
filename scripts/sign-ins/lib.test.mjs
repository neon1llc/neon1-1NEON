// scripts/sign-ins/lib.test.mjs - Rebuilding sign-in accounts, against tables and a user pool held in memory.
// Run: node --test scripts/sign-ins/lib.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { adapter, findPool, forgetProofs, linkBright, plan, rebuild, recordReset } from "./lib.mjs";

/** A store in memory. `failAt` names a call that throws the first time, as a dropped connection would */
function memory({ people = {}, learners = [], accounts = [], failAt } = {}) {
  const rows = new Map(), bright = new Map(), pool = [...accounts], group = new Set(), calls = [];
  const key = (a, b) => `${a}|${b}`;
  for (const [email, uid] of Object.entries(people)) {
    rows.set(key(`USER#${uid}`, "PROFILE"), { PK: `USER#${uid}`, SK: "PROFILE", email, passkey: true, strongAuth: true, version: 3, name: "Kept" });
    rows.set(key(`USER#${uid}`, "PASSKEY#k1"), { PK: `USER#${uid}`, SK: "PASSKEY#k1" });
    rows.set(key(`USER#${uid}`, "SESSIONREF#s1"), { PK: `USER#${uid}`, SK: "SESSIONREF#s1" });
  }
  for (const l of learners) bright.set(key(l.pk, "PROFILE"), { ...l });
  let n = 0, failed = false;
  const store = {
    get: async (PK, SK) => rows.get(key(PK, SK)),
    list: async (PK, prefix) => [...rows.values()].filter((r) => r.PK === PK && r.SK.startsWith(prefix)),
    put: async (item) => void rows.set(key(item.PK, item.SK), item),
    remove: async (PK, SK) => void rows.delete(key(PK, SK)),
    brightPersonFor: async (sub) => bright.get(key(`PERSON#${sub}`, "LOGIN"))?.personId,
    brightLogin: async (sub, personId) => void bright.set(key(`PERSON#${sub}`, "LOGIN"), { personId }),
    brightSignIn: async (pk, sub) => void (bright.get(key(pk, "PROFILE")).signIn = sub),
    forgetBrightLogin: async (sub) => void bright.delete(key(`PERSON#${sub}`, "LOGIN")),
    people: async () => Object.entries(people).map(([email, uid]) => ({ email, uid })),
    learners: async () => [...bright.values()].filter((r) => r.pk).map((r) => ({ ...r })),
    accounts: async () => pool.map((a) => ({ ...a })),
    create: async (email) => { const sub = `new-${++n}`; pool.push({ email, sub }); return sub; },
    joinBright: async (email) => void group.add(email),
  };
  for (const [name, fn] of Object.entries(store)) store[name] = async (...args) => {
    calls.push(name);
    if (name === failAt && !failed) { failed = true; throw new Error("dropped"); }
    return fn(...args);
  };
  return { store, rows, bright, pool, group, calls };
}

const learner = (id, email, more = {}) => ({ pk: `PERSON#${id}`, email, ...more });

test("an empty pool gets one account for each person, whichever product they use", async () => {
  const m = memory({ people: { "a@x.test": "ua", "both@x.test": "ub" }, learners: [learner("old-b", "both@x.test"), learner("old-c", "c@x.test")] });
  const p = await plan(m.store);
  assert.deepEqual(p.missing.map((x) => x.email), ["a@x.test", "both@x.test", "c@x.test"]);
  assert.deepEqual(await rebuild(m.store, p), { made: 3, linked: 0 });
  assert.equal(m.pool.length, 3);
  assert.deepEqual([...m.group], ["both@x.test", "c@x.test"]);
  // bright opens the same person from the new account
  const sub = m.pool.find((a) => a.email === "c@x.test").sub;
  assert.equal(await m.store.brightPersonFor(sub), "old-c");
  assert.equal(m.bright.get("PERSON#old-c|PROFILE").signIn, sub);
  // 1NEON forgets the lost passkey, ends the session, and keeps the rest of the profile
  assert.equal(m.rows.has("USER#ua|PASSKEY#k1"), false);
  assert.equal(m.rows.get("SESSION#s1|META").ended, true);
  const profile = m.rows.get("USER#ua|PROFILE");
  assert.deepEqual([profile.passkey, profile.strongAuth, profile.version, profile.name], [false, false, 4, "Kept"]);
});

test("a second run has nothing left to do", async () => {
  const m = memory({ people: { "a@x.test": "ua" }, learners: [learner("old-c", "c@x.test")] });
  await rebuild(m.store, await plan(m.store));
  const again = await plan(m.store);
  assert.deepEqual([again.missing, again.unlinked, again.check, again.extra], [[], [], [], 0]);
});

test("an account that exists is left alone, passkey and sessions too", async () => {
  const m = memory({ people: { "a@x.test": "ua" }, learners: [learner("s-a", "a@x.test")], accounts: [{ email: "a@x.test", sub: "s-a" }, { email: "z@x.test", sub: "s-z" }] });
  const p = await plan(m.store);
  assert.equal(p.missing.length + p.unlinked.length, 0);
  assert.equal(p.extra, 1);
  await rebuild(m.store, p);
  assert.equal(m.rows.has("USER#ua|PASSKEY#k1"), true);
  assert.equal(m.calls.includes("create"), false);
});

for (const failAt of ["create", "brightLogin", "brightSignIn", "joinBright", "remove"]) test(`a run that stops at ${failAt} is finished by the next one`, async () => {
  const m = memory({ people: { "a@x.test": "ua" }, learners: [learner("old-a", "a@x.test", { login: "older" })], failAt });
  await assert.rejects(rebuild(m.store, await plan(m.store)), /dropped/);
  await rebuild(m.store, await plan(m.store));
  assert.equal(m.pool.length, 1);
  assert.equal(await m.store.brightPersonFor(m.pool[0].sub), "old-a");
  assert.equal(m.bright.get("PERSON#old-a|PROFILE").signIn, m.pool[0].sub);
  assert.equal(m.rows.has("USER#ua|PASSKEY#k1"), false);
  assert.equal(m.group.has("a@x.test"), true);
});

test("a record that another live account owns is not handed over", async () => {
  const m = memory({ learners: [learner("s-old", "a@x.test")], accounts: [{ email: "a@x.test", sub: "s-new" }, { email: "moved@x.test", sub: "s-old" }] });
  const p = await plan(m.store);
  assert.equal(p.unlinked.length, 0);
  assert.match(p.check[0].why, /another account/);
});

test("nor when the email itself has no account, by email or by Google", async () => {
  for (const live of [{ email: "moved@x.test", sub: "s-old" }, { email: "a@x.test", sub: "s-old", external: true }]) {
    const p = await plan(memory({ learners: [learner("s-old", "a@x.test")], accounts: [live] }).store);
    assert.deepEqual([p.missing.length, p.unlinked.length, p.check.length], [0, 0, 1]);
  }
});

test("someone back through Google gets an email account and keeps their session", async () => {
  const m = memory({ people: { "a@x.test": "ua" }, accounts: [{ email: "a@x.test", sub: "g", external: true }] });
  await rebuild(m.store, await plan(m.store));
  assert.equal(m.rows.has("SESSION#s1|META"), false);
  assert.deepEqual([m.rows.has("USER#ua|PASSKEY#k1"), m.rows.get("USER#ua|PROFILE").passkey], [false, false]);
  assert.equal(m.pool.length, 2);
});

test("two people in bright with one email are left for someone to look at", async () => {
  const m = memory({ learners: [learner("p1", "a@x.test"), learner("p2", "a@x.test")] });
  const p = await plan(m.store);
  assert.deepEqual([p.missing.length, p.check.length], [0, 1]);
});

test("a Google account doesn't count as the email account", async () => {
  const m = memory({ people: { "a@x.test": "ua" }, accounts: [{ email: "a@x.test", sub: "g", external: true }] });
  assert.equal((await plan(m.store)).missing.length, 1);
});

test("a limit covers repairs and new accounts together", async () => {
  const m = memory({ people: { "b@x.test": "ub", "c@x.test": "uc" }, learners: [learner("gone", "a@x.test")], accounts: [{ email: "a@x.test", sub: "s-a" }] });
  assert.deepEqual(await rebuild(m.store, await plan(m.store), { limit: 2 }), { made: 1, linked: 1 });
});

test("linking drops the pointers from earlier sign-ins but not the new one", async () => {
  const m = memory({ learners: [learner("p", "a@x.test", { login: "l1", signIn: "s1" })] });
  for (const sub of ["l1", "s1"]) await m.store.brightLogin(sub, "p");
  await linkBright(m.store, learner("p", "a@x.test", { login: "l1", signIn: "s1" }), "a@x.test", "s2");
  assert.deepEqual(await Promise.all(["l1", "s1", "s2"].map(m.store.brightPersonFor)), [undefined, undefined, "p"]);
});


// --- The AWS side, with the clients faked at the command level ---

const sdk = Object.fromEntries(["ListUserPools", "ListUsers", "Scan", "Query", "Get", "Put", "Update", "Delete", "AdminCreateUser", "AdminDeleteUser", "AdminAddUserToGroup"]
  .map((n) => [`${n}Command`, class { constructor(input) { this.name = n; this.input = input; } }]));

test("every page is read, and addresses compare in lower case", async () => {
  const idp = { send: async ({ input }) => input.PaginationToken
    ? { Users: [{ Attributes: [{ Name: "email", Value: "B@X.test" }, { Name: "sub", Value: "2" }], UserStatus: "CONFIRMED" }] }
    : { Users: [{ Attributes: [{ Name: "email", Value: "a@x.test" }, { Name: "sub", Value: "1" }], UserStatus: "EXTERNAL_PROVIDER" }], PaginationToken: "next" } };
  const db = { send: async ({ input }) => input.ExclusiveStartKey ? { Items: [{ PK: "EMAIL#b@x.test", userId: "u2" }] } : { Items: [{ PK: "EMAIL#a@x.test", userId: "u1" }], LastEvaluatedKey: { PK: "x" } } };
  const store = adapter({ idp, db, sdk, pool: "p", table: "t", bright: "b" });
  assert.deepEqual(await store.accounts(), [{ email: "a@x.test", sub: "1", external: true }, { email: "b@x.test", sub: "2", external: false }]);
  assert.deepEqual(await store.people(), [{ email: "a@x.test", uid: "u1" }, { email: "b@x.test", uid: "u2" }]);
});

test("a pool name must match exactly one pool", async () => {
  const idp = (names) => ({ send: async () => ({ UserPools: names.map((Name, i) => ({ Name, Id: String(i) })) }) });
  assert.equal(await findPool(idp(["1neon-dev", "1neon-prod"]), sdk, "1neon-prod"), "1");
  await assert.rejects(findPool(idp(["1neon-dev"]), sdk, "1neon-prod"), /No user pool/);
  await assert.rejects(findPool(idp(["1neon-prod", "1neon-prod"]), sdk, "1neon-prod"), /2 user pools/);
});


test("the scripts that use this file find every name they import", async () => {
  // Their imports are checked when the file is read, before any AWS call, and a missing name stops the script
  const { readFile } = await import("node:fs/promises");
  const lib = await import("./lib.mjs");
  for (const script of ["reset-sign-in.mjs", "rebuild-sign-ins.mjs"]) {
    const source = await readFile(new URL(`../${script}`, import.meta.url), "utf8");
    const names = /import \{([^}]+)\} from "\.\/sign-ins\/lib\.mjs"/.exec(source)?.[1].split(",").map((n) => n.trim()) ?? [];
    assert.ok(names.length, `${script} imports from lib.mjs`);
    for (const n of names) assert.equal(typeof lib[n], "function", `${script} imports ${n}`);
  }
});


test("every reset leaves the person a dated record and queues their email, a second one the same day too", async () => {
  const m = memory({ people: { "a@x.test": "ua" } });
  const now = new Date("2027-01-02T15:04:05.000Z"), later = new Date("2027-01-02T18:00:00.000Z");
  await recordReset(m.store, "ua", { now });
  const record = [...m.rows.values()].find((r) => r.PK === "USER#ua" && r.SK.startsWith("SEC#"));
  assert.deepEqual([record.action, record.at, record.type], ["signin.reset", now.toISOString(), "security"]);
  assert.ok(record.ttl > now.getTime() / 1000 + 1000 * 24 * 3600);
  const mail = m.rows.get(`OUTBOX|S#ua#RESET#${now.toISOString()}`);
  assert.deepEqual(mail.payload, { kind: "signin-reset", userId: "ua", at: now.toISOString() });
  assert.deepEqual([mail.state, mail.type, mail.attempts, mail.version, mail.nextAt], ["pending", "outbox", 0, 1, now.toISOString()]);
  // Hours later, a reset someone else talked neon1 into: its own record and its own email
  await recordReset(m.store, "ua", { now: later });
  assert.deepEqual([...m.rows.values()].filter((r) => r.action === "signin.reset").map((r) => r.at), [now.toISOString(), later.toISOString()]);
  assert.equal([...m.rows.values()].filter((r) => r.PK === "OUTBOX").length, 2);
});

test("a write that fails is thrown to the script, which says the reset itself is done", async () => {
  const m = memory({ people: { "a@x.test": "ua" }, failAt: "put" });
  await assert.rejects(recordReset(m.store, "ua"));
  const { readFile } = await import("node:fs/promises");
  const script = await readFile(new URL("../reset-sign-in.mjs", import.meta.url), "utf8");
  // After the account is made again, nothing may end the script with a bare stack trace
  const tail = script.slice(script.indexOf("await store.deleteAccount(email)"));
  assert.match(tail, /try \{\s+await recordReset\(store, uid\);/);
  assert.match(tail, /catch \(e\) \{\s+console\.error\(`The sign-in WAS reset[^\n]*Don't run this again[^\n]*\n\s+process\.exit\(1\);/);
});

test("ending someone's sessions ends their calendar addresses, and keeping the sessions keeps them", async () => {
  const m = memory({ people: { "a@x.test": "ua", "b@x.test": "ub" } });
  for (const uid of ["ua", "ub"]) {
    m.rows.set(`USER#${uid}|CALFEED#t1`, { PK: `USER#${uid}`, SK: "CALFEED#t1", hash: `h-${uid}` });
    m.rows.set(`CALFEED#h-${uid}|CALFEED`, { PK: `CALFEED#h-${uid}`, SK: "CALFEED", userId: uid });
  }
  const feeds = () => [...m.rows.keys()].filter((k) => k.includes("CALFEED#")).length;
  await forgetProofs(m.store, "ua", { keepSessions: true });
  assert.equal(feeds(), 4);
  await forgetProofs(m.store, "ua");
  assert.deepEqual([feeds(), m.rows.has("CALFEED#h-ub|CALFEED")], [2, true]);
});
