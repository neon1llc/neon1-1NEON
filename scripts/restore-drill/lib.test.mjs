// scripts/restore-drill/lib.test.mjs - The restore drill against an in-memory DynamoDB and S3: it restores, checks,
// catches a wrong restore, cleans up, and never writes to the dev table or bucket.
// Run: node --test scripts/restore-drill/lib.test.mjs

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DrillError, SOURCES, TAGS, assertSource, useEnv, guard, isDrillName, itemTime, leftovers, options, pickVersionsAt, planDrill,
  redactKey, runDrill, sameItem, spread, stampOf, targetsFor, teardown,
} from "./lib.mjs";


// --- An in-memory AWS ---------------------------------------------------------

const T = new Date("2026-12-22T20:00:00Z");
const before = (min) => new Date(T.getTime() - min * 60_000).toISOString();
const after = (min) => new Date(T.getTime() + min * 60_000).toISOString();
const STAMP = "20261222t2330z";
const TO = targetsFor(STAMP);

const S = (s) => ({ S: s });
const row = (pk, sk, extra = {}) => ({ PK: S(pk), SK: S(sk), ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, typeof v === "string" ? S(v) : v])) });
const k = (item) => `${item.PK.S}\u0000${item.SK.S}`;

const SCHEMA = {
  keySchema: [{ AttributeName: "PK", KeyType: "HASH" }, { AttributeName: "SK", KeyType: "RANGE" }],
  attributes: [{ AttributeName: "PK", AttributeType: "S" }, { AttributeName: "SK", AttributeType: "S" }, { AttributeName: "GSI1PK", AttributeType: "S" }],
  gsis: [{ name: "GSI1", keySchema: [{ AttributeName: "GSI1PK", KeyType: "HASH" }], projection: { ProjectionType: "ALL" } }],
};

/**
 * The dev table as it is now, and as it was at T (what a restore returns). By default the table at T is the rows
 * whose own time is at or before T, with their values then.
 */
function world({ thenRows, nowRows, objects = defaultObjects(), restoreWith } = {}) {
  const writes = [];
  const tables = new Map();
  const put = (name, items, extra = {}) => tables.set(name, { items: new Map(items.map((i) => [k(i), i])), status: "ACTIVE", tags: {}, arn: `arn:aws:dynamodb:us-east-1:1:table/${name}`, ...SCHEMA, ...extra });
  const now = nowRows ?? defaultNow();
  const then = thenRows ?? defaultThen();
  put(SOURCES.table, now, { ttl: true, pitr: true, deletionProtection: true, tags: { Project: "1neon" } });

  const buckets = new Map([[SOURCES.bucket, { versions: objects.versions, markers: objects.markers, current: new Map(), tags: { Project: "1neon" } }]]);
  let describes = 0;

  const ddb = {
    async describeBackups({ name }) {
      assert.equal(name, SOURCES.table);
      return { status: "ENABLED", earliest: new Date(T.getTime() - 35 * 86_400_000), latest: new Date(T.getTime() + 3 * 3_600_000) };
    },
    async describeTable({ name }) {
      const t = tables.get(name);
      if (!t) throw Object.assign(new Error("not found"), { name: "ResourceNotFoundException" });
      // A restore reports CREATING twice before ACTIVE
      if (name !== SOURCES.table && t.status === "CREATING" && ++describes > 2) t.status = "ACTIVE";
      return { arn: t.arn, status: t.status, keySchema: t.keySchema, attributes: t.attributes, gsis: t.gsis, itemCount: t.items.size, deletionProtection: Boolean(t.deletionProtection) };
    },
    async describeSettings({ name }) {
      const t = tables.get(name);
      return { ttl: Boolean(t.ttl), pitr: Boolean(t.pitr), deletionProtection: Boolean(t.deletionProtection) };
    },
    async restore({ source, target, at }) {
      writes.push(["restore", target]);
      assert.equal(source, SOURCES.table);
      assert.equal(at.toISOString(), T.toISOString());
      const items = restoreWith ? restoreWith(then.map((i) => structuredClone(i))) : then.map((i) => structuredClone(i));
      put(target, items, { status: "CREATING" });
    },
    async tag({ arn, tags }) { writes.push(["tag", arn]); const t = [...tables.values()].find((x) => x.arn === arn); t.tags = { ...t.tags, ...tags }; },
    async listTags({ arn }) { return [...tables.values()].find((x) => x.arn === arn).tags; },
    async scan({ name, start }) {
      const all = [...tables.get(name).items.values()];
      const from = start ? all.findIndex((i) => k(i) === k(start)) + 1 : 0;
      const items = all.slice(from, from + 3);
      return { items, last: from + 3 < all.length ? items[items.length - 1] : undefined };
    },
    async getItem({ name, key }) { return tables.get(name)?.items.get(k(key)); },
    async query({ name, pk }) { return [...tables.get(name).items.values()].filter((i) => i.PK.S === pk); },
    async deleteTable({ name }) { writes.push(["deleteTable", name]); tables.delete(name); },
    async listTables({ prefix }) { return [...tables.keys()].filter((n) => n.startsWith(prefix)); },
  };

  const s3 = {
    async listVersions({ bucket, prefix, token }) {
      const b = buckets.get(bucket);
      if (bucket !== SOURCES.bucket) {
        return { versions: [...b.current.entries()].map(([key, o]) => ({ key, versionId: "null", lastModified: o.at, size: o.body.length })), markers: [] };
      }
      // Two pages, to exercise paging
      const v = b.versions.filter((x) => x.key.startsWith(prefix ?? ""));
      const m = b.markers.filter((x) => x.key.startsWith(prefix ?? ""));
      if (!token) return { versions: v.slice(0, 2), markers: [], next: { key: "page2" } };
      return { versions: v.slice(2), markers: m };
    },
    async list({ bucket }) {
      return { objects: [...buckets.get(bucket).current.entries()].map(([key, o]) => ({ key, size: o.body.length })) };
    },
    async createBucket({ bucket }) { writes.push(["createBucket", bucket]); buckets.set(bucket, { versions: [], markers: [], current: new Map(), tags: {} }); },
    async putPublicAccessBlock({ bucket }) { writes.push(["putPublicAccessBlock", bucket]); buckets.get(bucket).blocked = true; },
    async putEncryption({ bucket }) { writes.push(["putEncryption", bucket]); buckets.get(bucket).encrypted = true; },
    async putTags({ bucket, tags }) { writes.push(["putTags", bucket]); buckets.get(bucket).tags = { ...tags }; },
    async getTags({ bucket }) {
      const b = buckets.get(bucket);
      if (!b) throw Object.assign(new Error("no bucket"), { name: "NoSuchBucket" });
      return b.tags;
    },
    async copy({ srcBucket, key, versionId, dstBucket }) {
      writes.push(["copy", dstBucket]);
      const v = buckets.get(srcBucket).versions.find((x) => x.key === key && x.versionId === versionId);
      buckets.get(dstBucket).current.set(key, { body: s3.corrupt?.(key, v.body) ?? v.body, at: new Date().toISOString() });
    },
    async read({ bucket, key, versionId }) {
      const b = buckets.get(bucket);
      if (versionId) return b.versions.find((x) => x.key === key && x.versionId === versionId).body;
      return b.current.get(key).body;
    },
    async putVersioning({ bucket }) { writes.push(["putVersioning", bucket]); buckets.get(bucket).versioned = true; },
    async putEvents({ bucket }) { writes.push(["putEvents", bucket]); buckets.get(bucket).events = true; },
    async fileTags({ bucket }) { return bucket === SOURCES.bucket ? { scan: "clean" } : s3.loseTags ? {} : { scan: "clean" }; },
    async deleteObjects({ bucket, objects }) { writes.push(["deleteObjects", bucket]); for (const o of objects) buckets.get(bucket).current.delete(o.key); },
    async deleteBucket({ bucket }) { writes.push(["deleteBucket", bucket]); buckets.delete(bucket); },
    async listBuckets() { return [...buckets.keys()]; },
  };

  // AWS Backup: a job is RUNNING once, then done. A backup of the bucket holds its files as they are at T
  const vaults = new Map();
  const jobs = new Map();
  const job = (id, last) => { const j = jobs.get(id); j.asked = (j.asked ?? 0) + 1; return j.asked > 1 ? { ...j, ...last } : { state: "RUNNING" }; };
  const backup = {
    fail: undefined,
    async createVault({ vault }) { writes.push(["createVault", vault]); vaults.set(vault, []); },
    async start({ vault, arn }) { writes.push(["start", vault]); const id = `b${jobs.size}`; jobs.set(id, { point: arn, bytes: 10 }); vaults.get(vault).push(arn); return id; },
    async job({ id }) { return job(id, { state: "COMPLETED" }); },
    async restore({ type, metadata }) {
      const id = `r${jobs.size}`;
      jobs.set(id, {});
      const target = metadata.targetTableName ?? metadata.DestinationBucketName;
      writes.push(["restore", target]);
      if (type === "DynamoDB") put(target, then.map((i) => structuredClone(i)), { status: "CREATING" });
      else {
        assert.ok(buckets.get(target).versioned, "AWS Backup refuses a bucket without versioning");
        const source = buckets.get(TO.copy);
        assert.ok(source.versioned && source.events, "AWS Backup refuses a source without versioning and events");
        for (const [key, o] of source.current) buckets.get(target).current.set(key, o);
      }
      return id;
    },
    async restoreJob({ id }) { return job(id, backup.fail ? { state: "FAILED", message: backup.fail } : { state: "COMPLETED" }); },
    async listPoints({ vault }) { return vaults.get(vault) ?? null; },
    async deletePoint({ vault, point }) { writes.push(["deletePoint", vault]); vaults.set(vault, vaults.get(vault).filter((p) => p !== point)); },
    async deleteVault({ vault }) { writes.push(["deleteVault", vault]); assert.equal(vaults.get(vault).length, 0); vaults.delete(vault); },
    async listVaults() { return [...vaults.keys()]; },
  };

  return { aws: { ddb, s3, backup }, writes, tables, buckets, vaults };
}

function defaultThen() {
  return [
    row("T#t1", "META", { name: "Acme", createdAt: before(600), updatedAt: before(120) }),
    row("T#t1", "PROJ#p1", { title: "Site", createdAt: before(300), updatedAt: before(60) }),
    row("T#t1#P#p1", "ITEM#i1", { title: "Old title", createdAt: before(200), updatedAt: before(30) }),
    row("T#t2", "META", { name: "Gone Co", createdAt: before(900) }),
    row("PHONEHOLD", "abc", { ttl: { N: "9999999999" } }),
    row("OUTBOX", "o1", { payload: { M: { tenantId: S("t2") } }, at: before(5) }),
    row("COUNTER", "CLIENTID", { n: { N: "7" } }),
  ];
}

function defaultNow() {
  return [
    row("T#t1", "META", { name: "Acme", createdAt: before(600), updatedAt: before(120) }),
    row("T#t1", "PROJ#p1", { title: "Site", createdAt: before(300), updatedAt: before(60) }),
    // Changed after T: not a restore fault
    row("T#t1#P#p1", "ITEM#i1", { title: "New title", createdAt: before(200), updatedAt: after(10) }),
    // Made after T: not in the restore, and not expected there
    row("T#t1#P#p1", "ITEM#i2", { title: "Later", createdAt: after(20), updatedAt: after(20) }),
    // t2 was deleted after T
    row("DELETED", "t2", { at: after(15), rows: { N: "3" } }),
    row("PHONEHOLD", "abc", { ttl: { N: "9999999999" } }),
    row("PHONEHOLD", "def", { ttl: { N: "9999999999" } }),
    row("COUNTER", "CLIENTID", { n: { N: "8" } }),
  ];
}

function defaultObjects() {
  const b = (s) => Buffer.from(s);
  return {
    versions: [
      { key: "t/t1/a.pdf", versionId: "a1", lastModified: before(100), size: 5, body: b("a-one") },
      { key: "t/t1/a.pdf", versionId: "a2", lastModified: after(5), size: 5, body: b("a-two") },
      { key: "t/t1/b.png", versionId: "b1", lastModified: before(50), size: 5, body: b("b-one") },
      { key: "t/t2/c.doc", versionId: "c1", lastModified: before(40), size: 5, body: b("c-one") },
      { key: "t/t1/d.txt", versionId: "d1", lastModified: before(80), size: 5, body: b("d-one") },
    ],
    // b.png was deleted after T (still restored); d.txt before T (not restored)
    markers: [
      { key: "t/t1/b.png", versionId: "bx", lastModified: after(2) },
      { key: "t/t1/d.txt", versionId: "dx", lastModified: before(10) },
    ],
  };
}

const quiet = { stamp: STAMP, at: T.toISOString(), sleep: async () => {}, pollMs: 0, sample: 50 };

/** Every write named a drill resource, never a source */
function onlyDrillWrites(writes) {
  for (const [, target] of writes) {
    const name = String(target).includes(":table/") ? String(target).split(":table/")[1] : target;
    assert.ok(isDrillName(name), `write to ${target}`);
  }
}


// --- Names and guards -----------------------------------------------------------

describe("names", () => {
  it("stamps a time in UTC", () => {
    assert.equal(stampOf(new Date("2026-12-22T23:30:59Z")), "20261222t2330z");
  });

  it("makes drill names only from a stamp", () => {
    assert.deepEqual(targetsFor(STAMP), { table: "1neon-dev-drill-20261222t2330z", bucket: "neon1-1neon-docs-dev-drill-20261222t2330z", copy: "neon1-1neon-docs-dev-drill-20261222t2330z-src" });
    assert.throws(() => targetsFor("x; rm"), DrillError);
    assert.ok(TO.bucket.length <= 63);
  });

  it("knows a drill name from anything else", () => {
    for (const n of [TO.table, TO.bucket]) assert.ok(isDrillName(n));
    for (const n of [SOURCES.table, SOURCES.bucket, "1neon-prod", "1neon-dev-drill-", "1neon-prod-drill-20261222t2330z", "1neon-dev-drill-20261222t2330z-x", undefined]) assert.ok(!isDrillName(n), String(n));
  });

  it("reads only dev's table and bucket", () => {
    assertSource("table", "1neon-dev");
    assert.throws(() => assertSource("table", "1neon-prod"), DrillError);
    assert.throws(() => assertSource("bucket", "neon1-1neon-docs"), DrillError);
  });
});

describe("the write guard", () => {
  it("refuses every write to a source before the call", async () => {
    const { aws, writes } = world();
    const g = guard(aws);
    const refused = [
      () => g.ddb.deleteTable({ name: SOURCES.table }),
      () => g.ddb.restore({ source: SOURCES.table, target: SOURCES.table, at: T }),
      () => g.ddb.tag({ arn: `arn:aws:dynamodb:us-east-1:1:table/${SOURCES.table}`, tags: {} }),
      () => g.s3.copy({ srcBucket: SOURCES.bucket, key: "k", versionId: "v", dstBucket: SOURCES.bucket }),
      () => g.s3.deleteObjects({ bucket: SOURCES.bucket, objects: [] }),
      () => g.s3.deleteBucket({ bucket: SOURCES.bucket }),
      () => g.s3.putTags({ bucket: SOURCES.bucket, tags: {} }),
      () => g.s3.deleteBucket({}),
    ];
    for (const call of refused) assert.throws(call, DrillError);
    assert.deepEqual(writes, []);
  });

  it("lets reads through", async () => {
    const { aws } = world();
    const g = guard(aws);
    assert.ok(await g.ddb.getItem({ name: SOURCES.table, key: row("COUNTER", "CLIENTID") }));
    assert.ok((await g.s3.list({ bucket: SOURCES.bucket })).objects);
  });
});


// --- Pieces ------------------------------------------------------------------------

describe("pickVersionsAt", () => {
  it("keeps each key's newest version at the moment, and nothing a delete marker hid", () => {
    const o = defaultObjects();
    const { picked, ties } = pickVersionsAt(o.versions, o.markers, T);
    assert.deepEqual(picked.map((p) => `${p.key}@${p.versionId}`), ["t/t1/a.pdf@a1", "t/t1/b.png@b1", "t/t2/c.doc@c1"]);
    assert.deepEqual(ties, []);
  });

  it("brings back a key written again after its delete marker", () => {
    const v = [{ key: "x", versionId: "1", lastModified: before(30), size: 1 }, { key: "x", versionId: "2", lastModified: before(10), size: 2 }];
    const m = [{ key: "x", versionId: "m", lastModified: before(20) }];
    assert.deepEqual(pickVersionsAt(v, m, T).picked, [{ key: "x", versionId: "2", size: 2 }]);
    assert.deepEqual(pickVersionsAt(v, m, new Date(before(15))).picked, []);
  });

  it("leaves out a key made after the moment", () => {
    assert.deepEqual(pickVersionsAt([{ key: "y", versionId: "1", lastModified: after(1), size: 1 }], [], T).picked, []);
  });

  it("keeps the version and names the key when a marker shares its second", () => {
    const at = before(5);
    const r = pickVersionsAt([{ key: "z", versionId: "1", lastModified: at, size: 1 }], [{ key: "z", versionId: "m", lastModified: at }], T);
    assert.equal(r.picked.length, 1);
    assert.deepEqual(r.ties, ["z"]);
  });
});

describe("items", () => {
  it("compares items whatever their key order", () => {
    assert.ok(sameItem({ a: S("1"), b: { M: { y: S("2"), x: S("3") } } }, { b: { M: { x: S("3"), y: S("2") } }, a: S("1") }));
    assert.ok(!sameItem({ a: S("1") }, { a: S("2") }));
    assert.ok(!sameItem({ a: { N: "1" } }, { a: S("1") }));
  });

  it("takes an item's newest own time", () => {
    assert.equal(itemTime(row("a", "b", { createdAt: before(10), updatedAt: before(5) })), Date.parse(before(5)));
    assert.equal(itemTime(row("a", "b")), undefined);
  });

  it("reports a key without naming anyone", () => {
    const r = redactKey(row("EMAIL#pat@example.com", "USER"));
    assert.match(r, /^EMAIL#[0-9a-f]{12}$/);
    assert.ok(!r.includes("pat"));
  });

  it("spreads a sample evenly and the same way each time", () => {
    assert.deepEqual(spread([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5), [1, 3, 5, 7, 9]);
    assert.deepEqual(spread([1, 2], 5), [1, 2]);
  });

  it("checks its options", () => {
    assert.throws(() => options({ sample: 0 }), DrillError);
    assert.throws(() => options({ at: "yesterday" }), DrillError);
    assert.throws(() => options({ stamp: "../x" }), DrillError);
    assert.throws(() => options({ liveRows: 10_000_000 }), DrillError);
  });
});


// --- The drill -----------------------------------------------------------------------

describe("runDrill", () => {
  it("restores, passes its checks, and deletes the drill table and bucket", async () => {
    const w = world();
    const sourceBefore = JSON.stringify([...w.tables.get(SOURCES.table).items.values()]);
    const r = await runDrill(w.aws, quiet);
    assert.equal(r.error, undefined);
    assert.ok(r.ok, JSON.stringify(r.checks, null, 2));
    assert.equal(r.at, T.toISOString());
    assert.deepEqual(r.restoredSample, { same: 3, changedSince: 1, goneSince: 2, unexplained: 1, wrong: 0 });
    assert.deepEqual(r.teardown, { table: "deleted", bucket: "deleted" });
    assert.deepEqual(Object.keys(r.seconds).sort(), ["bucketCopy", "tableRestore", "total"]);
    assert.ok(!w.tables.has(TO.table) && !w.buckets.has(TO.bucket));
    onlyDrillWrites(w.writes);
    assert.equal(JSON.stringify([...w.tables.get(SOURCES.table).items.values()]), sourceBefore);
    assert.ok(w.buckets.get(SOURCES.bucket).current.size === 0);
  });

  it("makes the drill bucket private, encrypted, and tagged before copying", async () => {
    const w = world();
    const r = await runDrill(w.aws, { ...quiet, keep: true });
    const b = w.buckets.get(TO.bucket);
    assert.ok(b.blocked && b.encrypted);
    assert.deepEqual(b.tags, TAGS);
    assert.equal(w.tables.get(TO.table).tags.Drill, "restore");
    const order = w.writes.map(([op]) => op);
    assert.ok(order.indexOf("putTags") < order.indexOf("copy"));
    assert.ok(r.notes.some((n) => n.includes("teardown --stamp")));
  });

  it("says what a restore leaves off", async () => {
    const r = await runDrill(world().aws, quiet);
    assert.ok(r.notes.some((n) => n.includes("TTL") && n.includes("point-in-time recovery") && n.includes("deletion protection")));
  });

  it("rehearses docs/restore.md steps 2 to 4", async () => {
    const r = await runDrill(world().aws, quiet);
    assert.deepEqual(r.restoreDoc, { deletionsSince: 1, organizationsBack: 1, phoneHoldsToCopy: 1, outboxForDeleted: 1 });
  });

  it("fails when a restored row differs from a live row nobody changed since", async () => {
    const w = world({ restoreWith: (rows) => rows.map((i) => (i.SK.S === "PROJ#p1" ? { ...i, title: S("Tampered") } : i)) });
    const r = await runDrill(w.aws, quiet);
    assert.ok(!r.ok);
    const c = r.checks.find((x) => x.name.startsWith("restored rows match"));
    assert.equal(c.ok, false);
    assert.deepEqual(c.keys.length, 1);
    assert.deepEqual(r.teardown, { table: "deleted", bucket: "deleted" });
  });

  it("fails when a live row from before the restore point is missing", async () => {
    const w = world({ restoreWith: (rows) => rows.filter((i) => i.SK.S !== "PROJ#p1") });
    const r = await runDrill(w.aws, quiet);
    assert.ok(!r.ok);
    assert.equal(r.checks.find((x) => x.name.startsWith("live rows from before")).ok, false);
  });

  it("fails when an object's bytes differ from its version", async () => {
    const w = world();
    w.aws.s3.corrupt = (key, body) => (key === "t/t1/a.pdf" ? Buffer.from("xxxxx") : body);
    const r = await runDrill(w.aws, quiet);
    assert.ok(!r.ok);
    assert.equal(r.checks.find((x) => x.name.startsWith("sampled objects")).ok, false);
  });

  it("stops before making anything when the moment is outside the recovery window", async () => {
    const w = world();
    const r = await runDrill(w.aws, { ...quiet, at: "2026-01-01T00:00:00Z" });
    assert.match(r.error, /outside the recovery window/);
    assert.deepEqual(w.writes, []);
    assert.deepEqual(r.teardown, { table: "absent", bucket: "absent" });
  });

  it("stops before making anything when the bucket has more objects than allowed", async () => {
    const w = world();
    const r = await runDrill(w.aws, { ...quiet, maxObjects: 2 });
    assert.match(r.error, /over --max-objects 2/);
    assert.deepEqual(w.writes, []);
  });

  it("leaves an earlier drill with the same stamp alone", async () => {
    const w = world();
    await runDrill(w.aws, { ...quiet, keep: true });
    const writes = w.writes.length;
    const r = await runDrill(w.aws, quiet);
    assert.match(r.error, /already exists/);
    assert.equal(r.teardown, undefined);
    assert.equal(w.writes.length, writes);
    assert.ok(w.tables.has(TO.table) && w.buckets.has(TO.bucket));
  });

  it("cleans up when a step fails partway", async () => {
    const w = world();
    w.aws.s3.copy = async () => { throw new Error("AccessDenied"); };
    const r = await runDrill(w.aws, quiet);
    assert.match(r.error, /AccessDenied/);
    assert.deepEqual(r.teardown, { table: "deleted", bucket: "deleted" });
  });

  it("reports a restore that never finishes, and leaves it for a later teardown", async () => {
    const w = world();
    const describe = w.aws.ddb.describeTable;
    w.aws.ddb.describeTable = async (a) => (a.name === TO.table ? { ...(await describe(a)), status: "CREATING" } : describe(a));
    const r = await runDrill(w.aws, { ...quiet, waitMs: 0 });
    assert.match(r.error, /not ACTIVE/);
    assert.match(r.teardown.table, /^waiting/);
  });
});

describe("planDrill", () => {
  it("reads and makes nothing", async () => {
    const w = world();
    const p = await planDrill(w.aws, quiet);
    assert.deepEqual(w.writes, []);
    assert.equal(p.objects, 3);
    assert.equal(p.inWindow, true);
    assert.deepEqual(p.target, TO);
  });
});

describe("teardown", () => {
  it("deletes an untagged drill table, as a run stopped before tagging leaves it", async () => {
    const w = world();
    w.tables.set(TO.table, { ...w.tables.get(SOURCES.table), arn: `arn:aws:dynamodb:us-east-1:1:table/${TO.table}`, tags: {}, items: new Map() });
    const out = await teardown(w.aws, { stamp: STAMP });
    assert.equal(out.table, "deleted");
    assert.equal(out.bucket, "absent");
  });

  it("leaves a drill-named resource that is tagged as something else", async () => {
    const w = world();
    w.tables.set(TO.table, { ...w.tables.get(SOURCES.table), arn: `arn:aws:dynamodb:us-east-1:1:table/${TO.table}`, tags: { Project: "1neon" }, items: new Map() });
    w.buckets.set(TO.bucket, { versions: [], markers: [], current: new Map(), tags: { Project: "other" } });
    const out = await teardown(w.aws, { stamp: STAMP });
    assert.match(out.table, /^refused/);
    assert.match(out.bucket, /^refused/);
    assert.ok(w.tables.has(TO.table) && w.buckets.has(TO.bucket));
  });

  it("refuses a stamp that would name something else", async () => {
    await assert.rejects(teardown(world().aws, { stamp: "" }), DrillError);
  });

  it("finds drill resources a stopped run left behind", async () => {
    const w = world();
    await runDrill(w.aws, { ...quiet, keep: true });
    assert.deepEqual(await leftovers(w.aws), { tables: [TO.table], buckets: [TO.bucket], vaults: [] });
  });
});


it("useEnv points the drill at production and back, with writes still held to drill names", () => {
  try {
    useEnv("prod");
    assert.equal(SOURCES.table, "1neon-prod");
    assert.equal(TAGS.Environment, "prod");
    assert.ok(isDrillName("1neon-prod-drill-20261222t2330z"));
    for (const n of ["1neon-prod", "neon1-1neon-docs-prod", "1neon-dev-drill-20261222t2330z"]) assert.ok(!isDrillName(n), n);
    assert.throws(() => assertSource("table", "1neon-dev"), DrillError);
    assert.throws(() => useEnv("staging"), DrillError);
  } finally {
    useEnv("dev");
  }
  assert.equal(SOURCES.table, "1neon-dev");
});


// --- From an AWS Backup ---------------------------------------------------------------

describe("runDrill from a backup", () => {
  const fromBackup = { ...quiet, at: undefined, from: "backup", clock: () => T.getTime() };

  it("backs up, restores, passes its checks, and leaves nothing behind", async () => {
    const w = world();
    const r = await runDrill(w.aws, fromBackup);
    assert.equal(r.error, undefined);
    assert.ok(r.ok, JSON.stringify(r.checks, null, 2));
    assert.deepEqual(r.teardown, { table: "deleted", bucket: "deleted", copy: "deleted", vault: "deleted" });
    assert.deepEqual(Object.keys(r.seconds).sort(), ["bucketBackup", "bucketRestore", "sourceCopy", "tableBackup", "tableRestore", "total"]);
    assert.ok(!w.tables.has(TO.table) && !w.buckets.has(TO.bucket) && !w.buckets.has(TO.copy) && w.vaults.size === 0);
    onlyDrillWrites(w.writes);
  });

  it("stops with AWS's reason when a restore fails, and still cleans up", async () => {
    const w = world();
    w.aws.backup.fail = "no permission";
    const r = await runDrill(w.aws, fromBackup);
    assert.ok(!r.ok);
    assert.match(r.error, /FAILED: no permission/);
    assert.equal(w.vaults.size, 0);
  });

  it("fails when files come back without their tags", async () => {
    const w = world();
    w.aws.s3.loseTags = true;
    const r = await runDrill(w.aws, fromBackup);
    assert.ok(!r.ok && r.checks.some((c) => c.name === "sampled objects keep their tags" && !c.ok));
  });

  it("refuses to restore over a source, and refuses production", async () => {
    const g = guard(world().aws);
    assert.throws(() => g.backup.restore({ metadata: { targetTableName: SOURCES.table } }), DrillError);
    assert.throws(() => g.backup.restore({ metadata: { DestinationBucketName: SOURCES.bucket } }), DrillError);
    assert.throws(() => g.backup.deleteVault({ vault: "neon1-backup" }), DrillError);
    useEnv("prod");
    try { await assert.rejects(runDrill(world().aws, fromBackup), DrillError); } finally { useEnv("dev"); }
  });
});
