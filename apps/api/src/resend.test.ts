// apps/api/src/resend.test.ts - A write whose answer is lost is sent again by the SDK. A stand-in for DynamoDB applies it, drops
// the first answer, and answers the resend as DynamoDB does: a transaction by its token, anything else by its condition.


import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { DynamoDBClient, type AttributeValue } from "@aws-sdk/client-dynamodb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CreditsTable } from "./handlers/credits-table.ts";
import { DynamoTable } from "./store/dynamo.ts";
import { ConflictError, StoreBusyError } from "./store/types.ts";


type Item = Record<string, AttributeValue>;
interface Write { Item?: Item; Key?: Item; ConditionExpression?: string; ExpressionAttributeNames?: Record<string, string>; ExpressionAttributeValues?: Item }

const rows = new Map<string, Item>();
const tokens = new Map<string, string>();
// Each request's action and token, which of the next writes lose their answer, and how many transactions to turn away first
let sent: { op: string; token?: string }[] = [], drop: boolean[] = [], collide = 0, reason = "";
let server: Server, client: DynamoDBClient, table: DynamoTable;

const keyOf = (i: Item) => `${(i.PK ?? i.pk)!.S} ${(i.SK ?? i.sk)!.S}`;
const plain = (v?: AttributeValue) => (v?.N !== undefined ? Number(v.N) : v?.S ?? v?.BOOL);

/** The conditions this API writes: comparisons and attribute_not_exists, joined by AND, OR, and brackets */
function holds(w: Write): boolean {
  if (!w.ConditionExpression) return true;
  const row = rows.get(keyOf((w.Item ?? w.Key)!)) ?? {};
  const value = (name: string) => plain(name.startsWith(":") ? w.ExpressionAttributeValues![name] : row[w.ExpressionAttributeNames?.[name] ?? name]);
  const js = w.ConditionExpression
    .replace(/attribute_not_exists\(([#\w]+)\)/g, (_, a: string) => String(value(a) === undefined))
    .replace(/([#\w]+) (<>|<=|>=|<|=) (:\w+)/g, (_, a: string, is: string, b: string) => {
      const [x, y] = [value(a), value(b)] as [number, number];
      return String(is === "<>" ? x !== y : is === "=" ? x === y : x === undefined ? false : is === "<" ? x < y : is === ">=" ? x >= y : x <= y);
    });
  // What is left is true, false, AND, OR, and brackets
  const or = (s: string): boolean => {
    let flat = s;
    while (flat.includes("(")) flat = flat.replace(/\(([^()]*)\)/, (_, inner: string) => String(or(inner)));
    return flat.split(" OR ").some((part) => part.split(" AND ").every((x) => x.trim() === "true"));
  };
  return or(js);
}

function answer(op: string, input: Write & { TransactItems?: { Put?: Write; Delete?: Write }[]; ClientRequestToken?: string }): [number, object] {
  const refused = (name: string, more: object) => [400, { __type: `com.amazonaws.dynamodb.v20120810#${name}`, message: "no", ...more }] as [number, object];
  const save = (w: Write) => (w.Item ? rows.set(keyOf(w.Item), w.Item) : rows.delete(keyOf(w.Key!)));
  if (op === "GetItem") return [200, { Item: rows.get(keyOf(input.Key!)) }];
  if (op === "TransactWriteItems") {
    const token = input.ClientRequestToken!, body = JSON.stringify(input.TransactItems);
    if (tokens.has(token)) return tokens.get(token) === body ? [200, {}] : refused("IdempotentParameterMismatchException", {});
    const all = input.TransactItems!.map((x) => (x.Put ?? x.Delete)!);
    if (collide-- > 0) return refused("TransactionCanceledException", { CancellationReasons: all.map(() => ({ Code: reason })) });
    if (!all.every(holds)) return refused("TransactionCanceledException", { CancellationReasons: all.map((w) => ({ Code: holds(w) ? "None" : "ConditionalCheckFailed" })) });
    all.forEach(save);
    tokens.set(token, body);
    return [200, {}];
  }
  if (!holds(input)) return refused("ConditionalCheckFailedException", { Item: rows.get(keyOf((input.Item ?? input.Key)!)) });
  if (op !== "UpdateItem") { save(input); return [200, {}]; }
  const v = input.ExpressionAttributeValues!, was = rows.get(keyOf(input.Key!)) ?? {};
  const next = { ...input.Key!, ...was, n: { N: String(Number(was.n?.N ?? 0) + Number(v[":one"]!.N)) }, lastAdd: v[":mine"]!, ...(v[":ttl"] ? { ttl: was.ttl ?? v[":ttl"] } : {}) };
  rows.set(keyOf(input.Key!), next);
  return [200, { Attributes: { n: next.n } }];
}

beforeEach(async () => {
  rows.clear(); tokens.clear(); sent = []; drop = []; collide = 0; reason = "TransactionConflict";
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (part) => { body += part; }).on("end", () => {
      const op = String(req.headers["x-amz-target"]).split(".")[1]!, input = JSON.parse(body);
      sent.push({ op, token: input.ClientRequestToken });
      const [status, out] = answer(op, input);
      if (op !== "GetItem" && drop.shift()) return void req.socket.destroy();
      res.writeHead(status, { "content-type": "application/x-amz-json-1.0" }).end(JSON.stringify(out));
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  for (const [k, v] of Object.entries({ AWS_REGION: "us-east-1", AWS_ACCESS_KEY_ID: "x", AWS_SECRET_ACCESS_KEY: "x", AWS_ENDPOINT_URL_DYNAMODB: endpoint })) vi.stubEnv(k, v);
  client = new DynamoDBClient({});
  table = new DynamoTable("t", client);
});
afterEach(() => { client.destroy(); server.closeAllConnections(); server.close(); vi.unstubAllEnvs(); });

const row = (version: number) => ({ PK: "A", SK: "a", version });

describe("a write sent again after its answer was lost", () => {
  it("lands once under a guard, and says so", async () => {
    drop = [true];
    await table.write([{ put: row(1), guard: { create: true } }]);
    // One token, made before the first try
    expect(sent.map((s) => s.op)).toEqual(["TransactWriteItems", "TransactWriteItems"]);
    expect(sent[0]!.token).toMatch(/^[\w-]{36}$/);
    expect(sent[1]!.token).toBe(sent[0]!.token);
    drop = [true];
    await table.write([{ put: row(2), guard: { version: 1 } }]);
    drop = [true];
    await table.write([{ delete: { PK: "A", SK: "a" }, guard: { version: 2 } }]);
    expect(rows.size).toBe(0);
  });

  it("is still a conflict when somebody else saved first, with their row", async () => {
    await table.write([{ put: row(2), guard: { create: true } }]);
    drop = [true];
    const e = await table.write([{ put: row(2), guard: { version: 1 } }]).then(() => null, (x: Error) => x);
    expect(e).toBeInstanceOf(ConflictError);
    expect((e as ConflictError).current?.version).toBe(2);
  });

  it("stays a plain write with no guard", async () => {
    drop = [true];
    await table.write([{ put: row(1), guard: { always: true } }]);
    await table.write([{ delete: { PK: "A", SK: "a" } }]);
    expect(sent.map((s) => s.op)).toEqual(["PutItem", "PutItem", "DeleteItem"]);
  });

  it("asks again when it met another write, and is busy when that goes on", async () => {
    collide = 2;
    await table.write([{ put: row(1), guard: { create: true } }]);
    expect(new Set(sent.map((s) => s.token)).size).toBe(3);
    collide = 100;
    await expect(table.write([{ put: row(2), guard: { version: 1 } }])).rejects.toBeInstanceOf(StoreBusyError);
  });

  it("asks again with several rows too, and a request it can't take is not busy", async () => {
    const two = [{ put: row(1), guard: { create: true as const } }, { put: { PK: "B", SK: "b" }, guard: { create: true as const } }];
    collide = 2;
    await table.write(two);
    expect(new Set(sent.map((s) => s.token)).size).toBe(3);
    expect(rows.size).toBe(2);
    collide = 1;
    reason = "ValidationError";
    const e = await table.write(two).then(() => null, (x: Error) => x);
    expect(e?.name).toBe("TransactionCanceledException");
  });

  it("counts once", async () => {
    drop = [true];
    expect(await table.increment("C", "c", 5)).toBe(5);
    expect(await table.increment("C", "c", 5)).toBe(10);
    // An expired count starts again, and its start is sent again too
    rows.set("C old", { PK: { S: "C" }, SK: { S: "old" }, n: { N: "9" }, ttl: { N: "1000" } });
    const until = Math.floor(Date.now() / 1000) + 60;
    drop = [false, true];
    expect(await table.increment("C", "old", 1, until)).toBe(1);
    expect(rows.get("C old")!.n!.N).toBe("1");
  });

  it("answers an organization's mark as it was saved", async () => {
    drop = [true];
    const rev = await table.rev("t1");
    expect(await table.rev("t1")).toBe(rev);
  });

  it("adds an entry to the credit ledger once, and says it was added", async () => {
    const credits = new CreditsTable("credits");
    drop = [true];
    expect(await credits.put({ pk: "CREDITS#u", sk: "E#1" }, { absent: true })).toBe(true);
    expect(await credits.put({ pk: "CREDITS#u", sk: "E#1" }, { absent: true })).toBe(false);
    expect(sent[1]!.token).toBe(sent[0]!.token);
    expect(await credits.put({ pk: "CPOOL", sk: "m", version: 1 })).toBe(true);
    drop = [true];
    expect(await credits.put({ pk: "CPOOL", sk: "m", version: 2 }, { version: 1 })).toBe(true);
  });
});
