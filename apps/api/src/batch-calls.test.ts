// apps/api/src/batch-calls.test.ts - The calls that take many at once: files removed from S3, and rows read by key.
// The AWS clients are stand-ins; nothing leaves the machine.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { describe, expect, it, vi } from "vitest";
import { S3Storage } from "./services.ts";
import { DynamoTable } from "./store/dynamo.ts";


describe("removing many files", () => {
  it("asks for 1,000 at a time, names no version, and answers with the keys not removed", async () => {
    const storage = new S3Storage("example-bucket");
    const send = vi.fn().mockResolvedValueOnce({ Errors: [{ Key: "t/a/7", Code: "InternalError" }] }).mockResolvedValue({});
    Object.assign(storage, { s3: { send } });
    expect(await storage.removeMany(Array.from({ length: 1001 }, (_, i) => `t/a/${i}`))).toEqual(["t/a/7"]);
    expect(send.mock.calls.map((c) => c[0].input.Delete.Objects.length)).toEqual([1000, 1]);
    expect(send.mock.calls[1]![0].input).toEqual({ Bucket: "example-bucket", Delete: { Objects: [{ Key: "t/a/1000" }], Quiet: true } });
  });
});


describe("reading many rows", () => {
  it("reads 100 keys at a time, consistently, and asks again for what was left", async () => {
    const table = new DynamoTable("synthetic", new DynamoDBClient({ region: "us-east-1", credentials: { accessKeyId: "x", secretAccessKey: "x" } }));
    const keys = Array.from({ length: 150 }, (_, i) => ({ PK: "p", SK: `${i}` }));
    const send = vi.fn(async (command: { input: { RequestItems: { synthetic: { Keys: { PK: string; SK: string }[]; ConsistentRead: boolean } } } }) => {
      const asked = command.input.RequestItems.synthetic.Keys;
      // The first answer leaves all but one unread; one row has expired
      const read = send.mock.calls.length === 1 ? asked.slice(0, 1) : asked;
      return { Responses: { synthetic: read.map((k) => (k.SK === "5" ? { ...k, ttl: 1 } : k)) }, UnprocessedKeys: read.length < asked.length ? { synthetic: { Keys: asked.slice(read.length) } } : {} };
    });
    Object.assign(table, { doc: { send } });
    const rows = await table.batchGet([...keys, keys[0]!]);
    expect(rows.map((r) => r.SK).sort()).toEqual(keys.map((k) => k.SK).filter((sk) => sk !== "5").sort());
    expect(send.mock.calls.map((c) => c[0].input.RequestItems.synthetic.Keys.length)).toEqual([100, 99, 50]);
    expect(send.mock.calls.every((c) => c[0].input.RequestItems.synthetic.ConsistentRead)).toBe(true);
  });
});
