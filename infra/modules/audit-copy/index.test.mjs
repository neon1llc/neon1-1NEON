// infra/modules/audit-copy/index.test.mjs - Each audit row is copied once, with its digest.

import assert from "node:assert/strict";
import { test } from "node:test";
import { copier, copyOf, digest } from "./index.mjs";


const row = { PK: { S: "T#t_1#AUDIT" }, SK: { S: "2026-12-29T12:00:00.000Z#a1" }, type: { S: "audit" }, action: { S: "invoice.issued" }, actorId: { S: "u_1" }, target: { S: "i_1" }, at: { S: "2026-12-29T12:00:00.000Z" }, summary: { S: "Priya Raman was sent INV-1" } };
const record = (eventName, now, was, more = {}) => ({ eventName, dynamodb: { NewImage: now, OldImage: was, SequenceNumber: "100", ApproximateCreationDateTime: 1798545600 }, ...more });


test("a new row is copied without its words, under a key that a second try repeats", () => {
  const a = copyOf(record("INSERT", row));
  assert.equal(a.key, "2026-12-29/T%23t_1%23AUDIT/100.json");
  assert.deepEqual(copyOf(record("INSERT", row)), a);
  const body = JSON.parse(a.body);
  assert.deepEqual([body.change, body.action, body.actorId, body.target, body.digest], ["INSERT", "invoice.issued", "u_1", "i_1", digest(row)]);
  assert.ok(!a.body.includes("Priya"));
});

test("a changed or removed row leaves both digests or the last one", () => {
  const changed = { ...row, actorId: { S: "u_2" } };
  const m = JSON.parse(copyOf(record("MODIFY", changed, row)).body);
  assert.equal(m.was, digest(row));
  assert.equal(m.digest, digest(changed));
  assert.notEqual(m.was, m.digest);
  const gone = JSON.parse(copyOf(record("REMOVE", undefined, row)).body);
  assert.deepEqual([gone.change, gone.was, gone.digest], ["REMOVE", digest(row), undefined]);
  // A row disguised as something else still shows
  assert.equal(JSON.parse(copyOf(record("MODIFY", { ...row, type: { S: "note" } }, row)).body).was, digest(row));
});

test("rows of other kinds, and ones that ran out their time, need no copy", () => {
  assert.equal(copyOf(record("INSERT", { ...row, type: { S: "item" } })), undefined);
  assert.equal(copyOf(record("REMOVE", undefined, row, { userIdentity: { type: "Service", principalId: "dynamodb.amazonaws.com" } })), undefined);
});

test("the digest ignores field order", () => {
  assert.equal(digest(Object.fromEntries(Object.entries(row).reverse())), digest(row));
});

test("one that can't be written fails the batch, so it is tried again", async () => {
  await assert.rejects(copier(async () => { throw new Error("denied"); })({ Records: [record("INSERT", row)] }), /denied/);
  const put = [];
  assert.deepEqual(await copier(async (x) => put.push(x.key))({ Records: Array.from({ length: 45 }, () => record("INSERT", row)) }), { copied: 45 });
  assert.equal(put.length, 45);
});

test("the check tells an untouched trail from one that was changed, removed, or never copied", async () => {
  const { compare } = await import("../../../scripts/check-audit-copy.mjs");
  const at = (n) => ({ ...row, SK: { S: `s${n}` } });
  const copy = (eventName, now, was, key) => ({ key: `d/pk/${key}.json`, ...JSON.parse(copyOf(record(eventName, now, was)).body) });
  const three = [copy("INSERT", at(1), undefined, "1"), copy("INSERT", at(2), undefined, "2"), copy("INSERT", at(3), undefined, "3")];
  assert.deepEqual(compare(three, [at(1), at(2), at(3)]), []);
  const forged = { ...at(2), actorId: { S: "u_9" } };
  assert.deepEqual(compare([...three, copy("MODIFY", forged, at(2), "4"), copy("REMOVE", undefined, at(3), "5")], [at(1), forged]).map((f) => [f.what, f.sk]), [["changed", "s2"], ["removed", "s3"]]);
  assert.deepEqual(compare(three, [at(1), forged, at(4)], Date.parse("2026-12-30")).map((f) => [f.what, f.sk]), [["changed with no record", "s2"], ["gone with no record", "s3"], ["never copied", "s4"]]);
  // One that ran out its time is no finding; one gone before it is
  const ends = copy("INSERT", { ...at(5), ttl: { N: "1798600000" } }, undefined, "6");
  assert.deepEqual(compare([ends], [], 1798600001_000), []);
  assert.equal(compare([ends], [], 1798599999_000).length, 1);
});
