// scripts/restore-drill/lib.mjs - The restore drill's logic: name guards, S3 version picking, the restore, the
// checks, and teardown. It talks to AWS only through the adapter it is given (scripts/restore-drill.mjs builds the
// real one from the AWS SDK; the tests pass fakes), and every write goes through guard(), which refuses any name
// that isn't a drill name. So the dev table and bucket are only ever read.
//
// It restores from point-in-time recovery, or with from: "backup" from an AWS Backup it takes first, into a vault of
// its own (named like the drill table), so the path a lost table or bucket would need is rehearsed too.

import { createHash } from "node:crypto";


// --- Names -----------------------------------------------------------------

// The only sources the drill reads: one environment's table and documents bucket (infra/envs). Dev unless useEnv says prod
const ENVS = ["dev", "prod"];
export const SOURCES = { table: "1neon-dev", bucket: "neon1-1neon-docs-dev", region: "us-east-1" };

// Every drill resource carries these tags; teardown deletes nothing without Drill=restore
export const TAGS = { Project: "1neon", Environment: "dev", Drill: "restore", ManagedBy: "restore-drill" };

// A drill name is a source name, "-drill-", and a UTC stamp such as 20261222t2330z
const STAMP = /^\d{8}t\d{4}z$/;
let DRILL = drillPattern();

/** Point the drill at dev or prod. Sources are still only read, and every write is still held to a drill name */
export function useEnv(env) {
  if (!ENVS.includes(env)) throw new DrillError(`env must be dev or prod, not ${env}`);
  Object.assign(SOURCES, { table: `1neon-${env}`, bucket: `neon1-1neon-docs-${env}` });
  TAGS.Environment = env;
  DRILL = drillPattern();
}

function drillPattern() {
  return new RegExp(`^(${escape(SOURCES.table)}|${escape(SOURCES.bucket)})-drill-(\\d{8}t\\d{4}z)(-src)?$`);
}

/** The stamp for a time: yyyymmdd, t, hhmm, z, in UTC */
export function stampOf(at) {
  const s = at.toISOString();
  return `${s.slice(0, 4)}${s.slice(5, 7)}${s.slice(8, 10)}t${s.slice(11, 13)}${s.slice(14, 16)}z`;
}

/** The throwaway table and bucket for one drill */
export function targetsFor(stamp) {
  if (!STAMP.test(stamp)) throw new DrillError(`stamp must look like 20261222t2330z, not ${stamp}`);
  const bucket = `${SOURCES.bucket}-drill-${stamp}`;
  return { table: `${SOURCES.table}-drill-${stamp}`, bucket, copy: `${bucket}-src` };
}

/** True only for a name targetsFor() makes */
export function isDrillName(name) {
  return typeof name === "string" && DRILL.test(name);
}

/** A source must be exactly the chosen environment's table or bucket */
export function assertSource(kind, name) {
  if (name !== SOURCES[kind]) throw new DrillError(`source ${kind} must be ${SOURCES[kind]}, not ${name}`);
}

/** A failure the drill reports and stops on */
export class DrillError extends Error {}


// --- The write guard --------------------------------------------------------

// Adapter calls that change something, and which argument names the resource each one changes
const WRITES = {
  ddb: { restore: (a) => a.target, tag: (a) => tableOfArn(a.arn), deleteTable: (a) => a.name },
  s3: {
    createBucket: (a) => a.bucket, putPublicAccessBlock: (a) => a.bucket, putEncryption: (a) => a.bucket,
    putTags: (a) => a.bucket, putVersioning: (a) => a.bucket, putEvents: (a) => a.bucket, copy: (a) => a.dstBucket, deleteObjects: (a) => a.bucket, deleteBucket: (a) => a.bucket,
  },
  // A drill's vault is named like its table; a restore is judged by the table or bucket it would write
  backup: {
    createVault: (a) => a.vault, start: (a) => a.vault, restore: (a) => a.metadata?.targetTableName ?? a.metadata?.DestinationBucketName,
    deletePoint: (a) => a.vault, deleteVault: (a) => a.vault,
  },
};

/** The adapter with every write checked: a write to a name that isn't a drill name throws before the call */
export function guard(aws) {
  const wrap = (svc) => new Proxy(aws[svc], {
    get(target, prop) {
      const fn = target[prop];
      if (typeof fn !== "function") return fn;
      const nameOf = WRITES[svc][prop];
      return (args) => {
        if (nameOf) {
          const name = nameOf(args ?? {});
          if (!isDrillName(name)) throw new DrillError(`refused: ${svc}.${String(prop)} on ${name ?? "nothing"} (not a drill resource)`);
        }
        return fn.call(target, args);
      };
    },
  });
  return { ddb: wrap("ddb"), s3: wrap("s3"), ...(aws.backup ? { backup: wrap("backup") } : {}) };
}

function tableOfArn(arn) {
  return typeof arn === "string" ? arn.split(":table/")[1] : undefined;
}


// --- S3: what the bucket held at a moment -----------------------------------

/**
 * Each key's state at `at`: the newest version written at or before it, or nothing when the newest event then was a
 * delete marker or the key didn't exist yet. S3 dates are to the second; a version and a delete marker in the same
 * second can't be ordered, so the key is listed in `ties` and the version wins.
 */
export function pickVersionsAt(versions, markers, at) {
  const t = at.getTime();
  const byKey = new Map();
  const add = (key, e) => byKey.set(key, [...(byKey.get(key) ?? []), e]);
  for (const v of versions) add(v.key, { ...v, marker: false, ms: new Date(v.lastModified).getTime() });
  for (const m of markers) add(m.key, { ...m, marker: true, ms: new Date(m.lastModified).getTime() });
  const picked = [];
  const ties = [];
  for (const [key, events] of byKey) {
    const before = events.filter((e) => e.ms <= t);
    if (!before.length) continue;
    const top = Math.max(...before.map((e) => e.ms));
    const newest = before.filter((e) => e.ms === top);
    const version = newest.find((e) => !e.marker);
    if (newest.length > 1 && newest.some((e) => e.marker) && version) ties.push(key);
    if (version) picked.push({ key, versionId: version.versionId, size: version.size });
  }
  picked.sort((a, b) => a.key.localeCompare(b.key));
  return { picked, ties };
}


// --- DynamoDB items ---------------------------------------------------------

/** Deep equality for two items in DynamoDB's attribute-value form, key order ignored */
export function sameItem(a, b) {
  return canonical(a) === canonical(b);
}

function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object" && !(v instanceof Uint8Array)) {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  }
  if (v instanceof Uint8Array) return `b:${Buffer.from(v).toString("base64")}`;
  return JSON.stringify(v);
}

/** The newest of an item's own times (updatedAt, at, createdAt), or undefined when it carries none */
export function itemTime(item) {
  const times = ["updatedAt", "at", "createdAt"].map((k) => item?.[k]?.S).filter(Boolean).map((s) => Date.parse(s)).filter((n) => !Number.isNaN(n));
  return times.length ? Math.max(...times) : undefined;
}

/** A key for the report that says which kind of row it was without naming anyone: the PK's first part and a hash */
export function redactKey(key) {
  const pk = key.PK?.S ?? "";
  const sk = key.SK?.S ?? "";
  return `${pk.split("#")[0] || "?"}#${createHash("sha256").update(`${pk}\u0000${sk}`).digest("hex").slice(0, 12)}`;
}

function keyOf(item) {
  return { PK: item.PK, SK: item.SK };
}

function keyString(item) {
  return `${item.PK?.S}\u0000${item.SK?.S}`;
}

/** Up to n items spread evenly over a list (the scan order), the same picks every run */
export function spread(list, n) {
  if (list.length <= n) return list.slice();
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
}


// --- The drill ----------------------------------------------------------------

/** Plain options with defaults; throws on anything out of range */
export function options(raw = {}) {
  const now = raw.now ?? new Date();
  const o = {
    now,
    at: raw.at ? new Date(raw.at) : undefined,
    stamp: raw.stamp ?? stampOf(now),
    prefix: raw.prefix ?? "",
    sample: raw.sample ?? 25,
    maxObjects: raw.maxObjects ?? 5000,
    liveRows: raw.liveRows ?? 2000,
    keep: Boolean(raw.keep),
    from: raw.from ?? "pitr",
    files: raw.files ?? 300,
    role: raw.role ?? "neon1-backup",
    waitMs: raw.waitMs ?? 60 * 60_000,
    pollMs: raw.pollMs ?? 20_000,
    sleep: raw.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    clock: raw.clock ?? (() => Date.now()),
    log: raw.log ?? (() => {}),
  };
  if (o.at && Number.isNaN(o.at.getTime())) throw new DrillError("--at must be an ISO time, such as 2026-12-22T23:00:00Z");
  if (!Number.isInteger(o.sample) || o.sample < 1 || o.sample > 1000) throw new DrillError("--sample must be 1 to 1000");
  if (!Number.isInteger(o.maxObjects) || o.maxObjects < 1) throw new DrillError("--max-objects must be a positive number");
  if (!Number.isInteger(o.liveRows) || o.liveRows < 1 || o.liveRows > 100_000) throw new DrillError("--live-rows must be 1 to 100000");
  if (!["pitr", "backup"].includes(o.from)) throw new DrillError("--from must be pitr or backup");
  if (o.from === "backup" && o.at) throw new DrillError("--at goes with --from pitr; a backup is taken now");
  if (o.from === "backup" && o.prefix) throw new DrillError("--prefix goes with --from pitr; a backup holds the whole bucket");
  if (!Number.isInteger(o.files) || o.files < 1) throw new DrillError("--files must be a positive number");
  targetsFor(o.stamp);
  return o;
}

/**
 * Restore dev's table and documents bucket as they were at one moment into a throwaway table and bucket, check them
 * against the sources, and delete both (unless keep). Returns the report; report.ok is false when a check failed.
 */
export async function runDrill(rawAws, raw) {
  const o = options(raw);
  const aws = guard(rawAws);
  const to = targetsFor(o.stamp);
  const report = { stamp: o.stamp, from: o.from, source: { ...SOURCES }, target: to, checks: [], notes: [], seconds: {}, ok: false };
  const started = o.clock();
  const secondsSince = (t0) => Math.round((o.clock() - t0) / 1000);
  const check = (name, ok, detail) => { report.checks.push({ name, ok, ...detail }); o.log(`${ok ? "pass" : "FAIL"} ${name}${detail?.say ? `: ${detail.say}` : ""}`); };
  assertSource("table", SOURCES.table);
  assertSource("bucket", SOURCES.bucket);
  // Production's own daily backups prove this path; taking another would add client data to a second vault
  if (o.from === "backup" && SOURCES.table !== "1neon-dev") throw new DrillError("--from backup runs on dev only");

  // A drill with this stamp already standing is left alone: stop before making or deleting anything
  const tableThere = await aws.ddb.describeTable({ name: to.table }).then(() => true, (e) => (e?.name === "ResourceNotFoundException" ? false : Promise.reject(e)));
  const bucketThere = await aws.s3.getTags({ bucket: to.bucket }).then(() => true, (e) => (e?.name === "NoSuchBucket" ? false : Promise.reject(e)));
  if (tableThere || bucketThere) {
    report.error = `${tableThere ? to.table : to.bucket} already exists; wait a minute for a new stamp, or tear that drill down first`;
    o.log(`stopped: ${report.error}`);
    return report;
  }

  try {
    // 1. The restore point: inside the table's recovery window, and the same moment for the bucket
    const pitr = await aws.ddb.describeBackups({ name: SOURCES.table });
    if (pitr.status !== "ENABLED") throw new DrillError(`point-in-time recovery is ${pitr.status} on ${SOURCES.table}`);
    const at = o.from === "backup" ? new Date(o.clock()) : o.at ?? new Date(pitr.latest);
    if (o.from === "pitr" && (at < new Date(pitr.earliest) || at > new Date(pitr.latest))) {
      throw new DrillError(`${at.toISOString()} is outside the recovery window, ${new Date(pitr.earliest).toISOString()} to ${new Date(pitr.latest).toISOString()}`);
    }
    report.at = at.toISOString();
    o.log(`restore point ${report.at}`);

    // 2. The S3 plan first: it's cheap, and a bucket too big to copy stops the drill before anything is made
    const { versions, markers } = await listAll(aws, o.prefix);
    const { picked, ties } = pickVersionsAt(versions, markers, at);
    if (picked.length > o.maxObjects) throw new DrillError(`${picked.length} objects at the restore point, over --max-objects ${o.maxObjects}`);
    const tooBig = picked.filter((p) => p.size > 5 * 1024 ** 3);
    if (tooBig.length) throw new DrillError(`${tooBig.length} objects are over 5 GB, which one copy can't move`);
    if (ties.length) report.notes.push(`${ties.length} keys had a version and a delete marker in the same second; the version was kept`);

    const source = await aws.ddb.describeTable({ name: SOURCES.table });
    if (o.from === "backup") {
      await fromBackup(aws, { o, to, at, source, picked, check, report, secondsSince });
      report.ok = report.checks.length > 0 && report.checks.every((c) => c.ok);
      return report;
    }

    // 3. The table restore, tagged once it exists
    const restoreStart = o.clock();
    await aws.ddb.restore({ source: SOURCES.table, target: to.table, at });
    o.log(`restoring ${SOURCES.table} into ${to.table}`);
    const restored = await waitActive(aws, to.table, o);
    report.seconds.tableRestore = secondsSince(restoreStart);
    await aws.ddb.tag({ arn: restored.arn, tags: TAGS });

    // 4. The bucket: private, encrypted, tagged, then each picked version copied in
    const copyStart = o.clock();
    await makeBucket(aws, to.bucket);
    for (const p of picked) await aws.s3.copy({ srcBucket: SOURCES.bucket, key: p.key, versionId: p.versionId, dstBucket: to.bucket });
    report.seconds.bucketCopy = secondsSince(copyStart);
    o.log(`copied ${picked.length} objects into ${to.bucket} in ${report.seconds.bucketCopy}s`);

    // 5. Checks
    await checkSchema(source, restored, check);
    await checkSettings(aws, to.table, report);
    await checkRows(aws, to.table, at, o, check, report);
    await rehearseRestoreDoc(aws, to.table, at, report);
    await checkObjects(aws, to.bucket, picked, o, check);
    report.ok = report.checks.length > 0 && report.checks.every((c) => c.ok);
  } catch (e) {
    report.error = e instanceof DrillError ? e.message : `${e?.name ?? "Error"}: ${e?.message ?? e}`;
    o.log(`stopped: ${report.error}`);
  } finally {
    report.seconds.total = secondsSince(started);
    if (o.keep) {
      report.notes.push(`kept ${to.table} and ${to.bucket}; run teardown --stamp ${o.stamp} --yes when done`);
    } else {
      report.teardown = await teardown(o.from === "backup" ? rawAws : { ddb: rawAws.ddb, s3: rawAws.s3 }, { stamp: o.stamp, log: o.log, sleep: o.sleep });
    }
  }
  return report;
}

/** A private, encrypted, tagged bucket for the drill's copy */
async function makeBucket(aws, bucket) {
  await aws.s3.createBucket({ bucket, region: SOURCES.region });
  await aws.s3.putPublicAccessBlock({ bucket });
  await aws.s3.putEncryption({ bucket });
  await aws.s3.putTags({ bucket, tags: TAGS });
}

/** Every version and delete marker in the source bucket */
async function listAll(aws, prefix) {
  const versions = [];
  const markers = [];
  for (let token; ;) {
    const page = await aws.s3.listVersions({ bucket: SOURCES.bucket, prefix, token });
    versions.push(...page.versions);
    markers.push(...page.markers);
    if (!(token = page.next)) break;
  }
  return { versions, markers };
}

/**
 * The path a lost table or bucket would take: back both up with AWS Backup into the drill's vault, restore both from
 * there, and run the same checks. The backup is on demand, because a drill can't delete one from a locked vault.
 * AWS Backup needs a bucket's events turned on, which would change dev's own bucket, so it backs up the drill's copy
 * of some of its files (--files) instead.
 */
async function fromBackup(aws, { o, to, at, source, picked: all, check, report, secondsSince }) {
  const picked = spread(all, o.files);
  const vault = to.table;
  await aws.backup.createVault({ vault, tags: TAGS });
  const what = { table: source.arn, bucket: `arn:aws:s3:::${to.copy}` };
  const timed = async (name, work) => { const t0 = o.clock(); const out = await work(); report.seconds[name] = secondsSince(t0); o.log(`${name} took ${report.seconds[name]}s`); return out; };

  await makeBucket(aws, to.copy);
  await aws.s3.putVersioning({ bucket: to.copy });
  await aws.s3.putEvents({ bucket: to.copy });
  await timed("sourceCopy", async () => { for (const p of picked) await aws.s3.copy({ srcBucket: SOURCES.bucket, key: p.key, versionId: p.versionId, dstBucket: to.copy }); });
  report.files = { backedUp: picked.length, inSource: all.length, bytes: picked.reduce((n, p) => n + p.size, 0) };

  // Both at once, as the daily plan does
  const [table, bucket] = await Promise.all(Object.entries(what).map(([kind, arn]) => timed(`${kind}Backup`, async () => {
    const id = await aws.backup.start({ vault, arn, role: o.role });
    return waitJob(() => aws.backup.job({ id }), `backup of the ${kind}`, o);
  })));
  report.backupBytes = { table: table.bytes, bucket: bucket.bytes };

  // The bucket exists first, versioned, because AWS Backup restores only into a versioned one
  await makeBucket(aws, to.bucket);
  await aws.s3.putVersioning({ bucket: to.bucket });
  const [restored] = await Promise.all([
    timed("tableRestore", async () => {
      const id = await aws.backup.restore({ point: table.point, type: "DynamoDB", role: o.role, metadata: { targetTableName: to.table } });
      await waitJob(() => aws.backup.restoreJob({ id }), "restore of the table", o);
      const d = await waitActive(aws, to.table, o);
      await aws.ddb.tag({ arn: d.arn, tags: TAGS });
      return d;
    }),
    timed("bucketRestore", async () => {
      const id = await aws.backup.restore({ point: bucket.point, type: "S3", role: o.role, metadata: { DestinationBucketName: to.bucket, NewBucket: "false", Encrypted: "true", EncryptionType: "original", RestoreACLs: "false" } });
      await waitJob(() => aws.backup.restoreJob({ id }), "restore of the bucket", o);
    }),
  ]);

  await checkSchema(source, restored, check);
  await checkSettings(aws, to.table, report);
  await checkRows(aws, to.table, at, o, check, report);
  await rehearseRestoreDoc(aws, to.table, at, report);
  await checkObjects(aws, to.bucket, picked, o, check);
}

/** Poll an AWS Backup job to its end; anything but COMPLETED stops the drill with AWS's own reason */
async function waitJob(read, what, o) {
  const until = Date.now() + o.waitMs;
  for (;;) {
    const j = await read();
    if (j.state === "COMPLETED") return j;
    if (["FAILED", "ABORTED", "EXPIRED", "PARTIAL"].includes(j.state)) throw new DrillError(`the ${what} ended ${j.state}: ${j.message ?? "no reason given"}`);
    if (Date.now() > until) throw new DrillError(`the ${what} was still ${j.state} after ${Math.round(o.waitMs / 60_000)} minutes`);
    await o.sleep(o.pollMs);
  }
}

/** What a run would do, from reads alone: the restore point, its window, and the objects it would copy */
export async function planDrill(rawAws, raw) {
  const o = options(raw);
  const aws = guard(rawAws);
  const pitr = await aws.ddb.describeBackups({ name: SOURCES.table });
  const at = o.at ?? (pitr.latest ? new Date(pitr.latest) : o.now);
  const inWindow = pitr.status === "ENABLED" && at >= new Date(pitr.earliest) && at <= new Date(pitr.latest);
  const { versions, markers } = await listAll(aws, o.prefix);
  const { picked, ties } = pickVersionsAt(versions, markers, at);
  const bytes = picked.reduce((n, p) => n + (p.size ?? 0), 0);
  return {
    source: { ...SOURCES }, target: targetsFor(o.stamp), at: at.toISOString(), pitr: pitr.status, inWindow,
    window: pitr.earliest ? { earliest: new Date(pitr.earliest).toISOString(), latest: new Date(pitr.latest).toISOString() } : undefined,
    objects: picked.length, bytes, ties: ties.length, overLimit: picked.length > o.maxObjects,
  };
}

/** Wait for the restored table to be ACTIVE; DynamoDB says nothing about how long a restore takes */
async function waitActive(aws, table, o) {
  const until = Date.now() + o.waitMs;
  for (;;) {
    const d = await aws.ddb.describeTable({ name: table }).catch((e) => (e?.name === "ResourceNotFoundException" ? undefined : Promise.reject(e)));
    if (d?.status === "ACTIVE") return d;
    if (Date.now() > until) throw new DrillError(`${table} was not ACTIVE after ${Math.round(o.waitMs / 60_000)} minutes (last: ${d?.status ?? "not found"})`);
    await o.sleep(o.pollMs);
  }
}

/** Keys, attributes, and indexes come back as the source has them now */
async function checkSchema(source, restored, check) {
  const shape = (d) => canonical({ keys: d.keySchema, attrs: [...d.attributes].sort((a, b) => a.AttributeName.localeCompare(b.AttributeName)), gsis: [...(d.gsis ?? [])].sort((a, b) => a.name.localeCompare(b.name)) });
  const ok = shape(source) === shape(restored);
  check("table schema", ok, { say: ok ? `keys and ${restored.gsis?.length ?? 0} indexes match` : "keys or indexes differ from the source" });
}

/** What a restore leaves off, which docs/restore.md has to put back on a real one */
async function checkSettings(aws, table, report) {
  const s = await aws.ddb.describeSettings({ name: table });
  report.restoredSettings = s;
  const missing = [
    !s.ttl && "TTL on ttl",
    !s.pitr && "point-in-time recovery",
    !s.deletionProtection && "deletion protection",
  ].filter(Boolean);
  if (missing.length) report.notes.push(`the restored table came back without ${missing.join(", ")}; a real restore turns these on (docs/restore.md)`);
}

/**
 * Rows: the restored table is read whole (it is the drill's own); the live dev table only as far as --live-rows, since
 * its read alarm fires at 170,000 read units in five minutes. Restored rows are looked up in the live table: one that
 * differs while the live copy's own time is at or before the restore point means the restore is wrong. Live rows
 * dated before the restore point are looked up in the restored table: one that is missing means the same.
 */
async function checkRows(aws, table, at, o, check, report) {
  const t = at.getTime();
  // The restored table is read a page at a time: only its keys and a sample are held, never the whole table
  const restoredKeys = new Set();
  let sampled = [];
  for (let start; ;) {
    const page = await aws.ddb.scan({ name: table, start });
    for (const item of page.items) {
      const key = keyString(item);
      restoredKeys.add(key);
      sampled.push({ rank: sha(Buffer.from(key)), item });
    }
    // The sample is the rows whose key hashes lowest: spread over the table, and the same picks every run
    if (sampled.length > o.sample * 4) sampled = lowest(sampled, o.sample);
    if (!(start = page.last)) break;
  }
  const restoredSample = lowest(sampled, o.sample).map((x) => x.item);
  const liveItems = await scanAll(aws, SOURCES.table, o.liveRows);
  const live = await aws.ddb.describeTable({ name: SOURCES.table });
  report.counts = { restored: restoredKeys.size, liveAbout: live.itemCount, liveRead: liveItems.length };
  o.log(`rows: ${restoredKeys.size} restored; the live table has about ${live.itemCount} (DynamoDB updates that count every six hours)`);

  // Restored rows against the live table
  const tally = { same: 0, changedSince: 0, goneSince: 0, unexplained: 0, wrong: 0 };
  const wrong = [];
  for (const r of restoredSample) {
    const now = await aws.ddb.getItem({ name: SOURCES.table, key: keyOf(r) });
    if (!now) { tally.goneSince += 1; continue; }
    if (sameItem(r, now)) { tally.same += 1; continue; }
    const lt = itemTime(now);
    if (lt === undefined) tally.unexplained += 1;
    else if (lt > t) tally.changedSince += 1;
    else { tally.wrong += 1; wrong.push(redactKey(r)); }
  }
  report.restoredSample = tally;
  check("restored rows match the live table where nothing changed since", tally.wrong === 0, { say: `${tally.same} same, ${tally.changedSince} changed since, ${tally.goneSince} gone since, ${tally.unexplained} without a time, ${tally.wrong} wrong`, keys: wrong });

  // Live rows from before the restore point must be in the restored table
  const older = liveItems.filter((i) => { const it = itemTime(i); return it !== undefined && it <= t; });
  const picked = spread(older, o.sample);
  const missing = picked.filter((i) => !restoredKeys.has(keyString(i)));
  check("live rows from before the restore point are restored", missing.length === 0, { say: `${picked.length - missing.length} of ${picked.length} found`, keys: missing.map(redactKey) });
}

/** docs/restore.md steps 2 to 4, read only: what a real restore at this point would have to redo */
async function rehearseRestoreDoc(aws, table, at, report) {
  const t = at.getTime();
  const deleted = (await aws.ddb.query({ name: SOURCES.table, pk: "DELETED" })).filter((r) => Date.parse(r.at?.S ?? "") > t);
  const tenants = [...new Set(deleted.map((r) => String(r.SK?.S ?? "").split("#")[0]).filter(Boolean))];
  let back = 0;
  for (const tid of tenants) if (await aws.ddb.getItem({ name: table, key: { PK: { S: `T#${tid}` }, SK: { S: "META" } } })) back += 1;
  const liveHolds = await aws.ddb.query({ name: SOURCES.table, pk: "PHONEHOLD" });
  const restoredHolds = new Set((await aws.ddb.query({ name: table, pk: "PHONEHOLD" })).map(keyString));
  const holdsToCopy = liveHolds.filter((h) => !restoredHolds.has(keyString(h))).length;
  const gone = new Set(tenants);
  const outbox = (await aws.ddb.query({ name: table, pk: "OUTBOX" })).filter((r) => {
    const p = r.payload?.M;
    const tid = p?.tenantId?.S ?? p?.event?.M?.tenantId?.S;
    return tid && gone.has(tid);
  }).length;
  report.restoreDoc = { deletionsSince: tenants.length, organizationsBack: back, phoneHoldsToCopy: holdsToCopy, outboxForDeleted: outbox };
}

/** Objects: the same keys and sizes as the plan, and a sample read back byte for byte */
async function checkObjects(aws, bucket, picked, o, check) {
  const got = new Map();
  for (let token; ;) {
    const page = await aws.s3.list({ bucket, token });
    for (const x of page.objects) got.set(x.key, x.size);
    if (!(token = page.next)) break;
  }
  const missing = picked.filter((p) => !got.has(p.key));
  const sized = picked.filter((p) => got.has(p.key) && got.get(p.key) !== p.size);
  const known = new Set(picked.map((p) => p.key));
  const extra = [...got.keys()].filter((k) => !known.has(k));
  check("bucket holds the objects of the restore point", !missing.length && !sized.length && !extra.length, {
    say: `${got.size} objects for ${picked.length} expected, ${missing.length} missing, ${sized.length} wrong size, ${extra.length} extra`,
  });
  let differ = 0;
  let untagged = 0;
  const sample = spread(picked, o.sample);
  for (const p of sample) {
    if (!got.has(p.key)) continue;
    const [a, b] = await Promise.all([aws.s3.read({ bucket: SOURCES.bucket, key: p.key, versionId: p.versionId }), aws.s3.read({ bucket, key: p.key })]);
    if (sha(a) !== sha(b)) differ += 1;
    // The bucket policy lets nobody download a file without its scan tag, so a restore that drops tags locks them all
    const [x, y] = await Promise.all([aws.s3.fileTags({ bucket: SOURCES.bucket, key: p.key, versionId: p.versionId }), aws.s3.fileTags({ bucket, key: p.key })]);
    if (canonical(x) !== canonical(y)) untagged += 1;
  }
  check("sampled objects match their versions byte for byte", differ === 0, { say: `${sample.length - differ} of ${sample.length} match` });
  check("sampled objects keep their tags", untagged === 0, { say: `${sample.length - untagged} of ${sample.length} match` });
}

function sha(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

/** The n entries with the lowest rank */
function lowest(list, n) {
  return list.sort((x, y) => (x.rank < y.rank ? -1 : x.rank > y.rank ? 1 : 0)).slice(0, n);
}

/** Every row of a table, or the first `limit` in scan order */
async function scanAll(aws, name, limit) {
  const items = [];
  for (let start; ;) {
    const page = await aws.ddb.scan({ name, start });
    items.push(...page.items);
    if (items.length >= limit) return items.slice(0, limit);
    if (!(start = page.last)) break;
  }
  return items;
}


// --- Teardown -----------------------------------------------------------------

/**
 * Delete one drill's table and bucket. Each must have a drill name, and carry Drill=restore or no tags at all (a run
 * stopped before tagging leaves none); a drill-named resource tagged otherwise is left and reported. A resource
 * already gone counts as done.
 */
export async function teardown(rawAws, { stamp, log = () => {}, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const aws = guard(rawAws);
  const to = targetsFor(stamp);
  const out = { table: "kept", bucket: "kept" };

  // The backups go first: until its last one is gone, the vault stays, and a stopped run may still be writing one
  if (aws.backup) {
    try {
      const points = await aws.backup.listPoints({ vault: to.table });
      if (points === null) out.vault = "absent";
      else {
        for (const point of points) await aws.backup.deletePoint({ vault: to.table, point });
        // Deleting a backup finishes a little later, so the vault is tried a few times
        for (let left = 30; (await aws.backup.listPoints({ vault: to.table }))?.length && left > 0; left--) await sleep(10_000);
        await aws.backup.deleteVault({ vault: to.table });
        out.vault = "deleted";
      }
    } catch (e) { out.vault = `failed: ${e?.message ?? e}`; }
    log(`teardown vault ${to.table}: ${out.vault}`);
  }

  try {
    const d = await aws.ddb.describeTable({ name: to.table }).catch((e) => (e?.name === "ResourceNotFoundException" ? undefined : Promise.reject(e)));
    if (!d) out.table = "absent";
    else if (d.status === "DELETING") out.table = "deleting";
    else if (d.status !== "ACTIVE") out.table = `waiting: still ${d.status}; run teardown again once it is ACTIVE`;
    else if (!ours(await aws.ddb.listTags({ arn: d.arn }))) out.table = "refused: tagged, but not Drill=restore";
    else { await aws.ddb.deleteTable({ name: to.table }); out.table = "deleted"; }
  } catch (e) { out.table = `failed: ${e?.message ?? e}`; }
  log(`teardown ${to.table}: ${out.table}`);

  // The second bucket exists only when the drill took its own backup
  for (const [kind, bucket] of Object.entries({ bucket: to.bucket, ...(aws.backup ? { copy: to.copy } : {}) })) {
    try {
      const tags = await aws.s3.getTags({ bucket }).catch((e) => (e?.name === "NoSuchBucket" ? null : Promise.reject(e)));
      if (tags === null) out[kind] = "absent";
      else if (!ours(tags)) out[kind] = "refused: tagged, but not Drill=restore";
      else {
        for (let token; ;) {
          const page = await aws.s3.listVersions({ bucket, prefix: "", token });
          const all = [...page.versions, ...page.markers].map((v) => ({ key: v.key, versionId: v.versionId }));
          for (let i = 0; i < all.length; i += 1000) await aws.s3.deleteObjects({ bucket, objects: all.slice(i, i + 1000) });
          if (!(token = page.next)) break;
        }
        await aws.s3.deleteBucket({ bucket });
        out[kind] = "deleted";
      }
    } catch (e) { out[kind] = `failed: ${e?.message ?? e}`; }
    log(`teardown ${bucket}: ${out[kind]}`);
  }
  return out;
}

function ours(tags) {
  return !tags || Object.keys(tags).length === 0 || tags.Drill === TAGS.Drill;
}

/** Drill tables and buckets still standing, to find one a stopped run left behind */
export async function leftovers(aws) {
  const tables = (await aws.ddb.listTables({ prefix: `${SOURCES.table}-drill-` })).filter(isDrillName);
  const buckets = (await aws.s3.listBuckets()).filter(isDrillName);
  const vaults = aws.backup ? (await aws.backup.listVaults()).filter(isDrillName) : [];
  return { tables, buckets, vaults };
}


function escape(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
