// apps/api/src/store/dynamo.ts - DynamoDB backend for the single table: guarded writes,
// transactions, and consistent reads.


import { ConditionalCheckFailedException, DynamoDBClient, TransactionCanceledException } from "@aws-sdk/client-dynamodb";
import {
  BatchGetCommand,
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
  type BatchGetCommandOutput,
  type QueryCommandInput,
} from "@aws-sdk/lib-dynamodb";
import { withLimits } from "../lib/limits.ts";
import { REV_KEEP_S, revKey, touched } from "./rev.ts";
import { guardedWrite, insist } from "./single.ts";
import { ConflictError, StoreBusyError, type Guard, type Row, type TableStore, type WriteOp } from "./types.ts";


// The condition parts of a write request
interface Cond {
  ConditionExpression?: string;
  ExpressionAttributeNames?: Record<string, string>;
  ExpressionAttributeValues?: Record<string, unknown>;
}


/** Translate a write guard into a DynamoDB condition expression */
function condition(guard: Guard | undefined): Cond {
  if (!guard || "always" in guard) return {};
  // An expired row may linger until TTL deletion runs; treat it as absent
  if ("create" in guard)
    return {
      ConditionExpression: "attribute_not_exists(PK) OR #ttl < :now",
      ExpressionAttributeNames: { "#ttl": "ttl" },
      ExpressionAttributeValues: { ":now": Math.floor(Date.now() / 1000) },
    };
  // Refused only while the row's named field is true; a missing row passes
  if ("unless" in guard)
    return {
      ConditionExpression: "attribute_not_exists(#f) OR #f <> :true",
      ExpressionAttributeNames: { "#f": guard.unless },
      ExpressionAttributeValues: { ":true": true },
    };
  // Version guard: the write lands only if nobody saved since the caller read the row; an id-bound
  // guard also needs the same record, so it can't land on a newer one that reuses the version
  if (guard.id !== undefined)
    return {
      ConditionExpression: "#v = :v AND #id = :id",
      ExpressionAttributeNames: { "#v": "version", "#id": "id" },
      ExpressionAttributeValues: { ":v": guard.version, ":id": guard.id },
    };
  return {
    ConditionExpression: "#v = :v",
    ExpressionAttributeNames: { "#v": "version" },
    ExpressionAttributeValues: { ":v": guard.version },
  };
}


/** DynamoDB single-table backend. Reads are strongly consistent on the base table */
export class DynamoTable implements TableStore {
  // Document client: plain JavaScript values in and out, with undefined fields dropped
  private doc: DynamoDBDocumentClient;

  constructor(
    private table: string,
    client = new DynamoDBClient(withLimits()),
  ) {
    this.doc = DynamoDBDocumentClient.from(client, { marshallOptions: { removeUndefinedValues: true } });
  }

  // Consistent reads: a save is visible to the very next request, which the conflict checks rely on
  async get(pk: string, sk: string) {
    const r = await this.doc.send(new GetCommand({ TableName: this.table, Key: { PK: pk, SK: sk }, ConsistentRead: true }));
    return this.live(r.Item as Row | undefined);
  }

  // A request takes 100 keys, none twice; what DynamoDB leaves unread is asked again, more slowly each time
  async batchGet(keys: { PK: string; SK: string }[]) {
    const each = [...new Map(keys.map(({ PK, SK }) => [`${PK}\u0000${SK}`, { PK, SK }])).values()];
    const out: Row[] = [];
    for (let i = 0; i < each.length; i += 100) {
      let left: Record<string, unknown>[] | undefined = each.slice(i, i + 100);
      for (let attempt = 0; left?.length; attempt++) {
        if (attempt >= 8) throw new StoreBusyError("UnprocessedKeys");
        if (attempt) await new Promise((done) => setTimeout(done, 25 * 2 ** attempt));
        const r: BatchGetCommandOutput = await this.doc.send(new BatchGetCommand({ RequestItems: { [this.table]: { Keys: left, ConsistentRead: true } } }));
        for (const item of (r.Responses?.[this.table] ?? []) as Row[]) if (this.live(item)) out.push(item);
        left = r.UnprocessedKeys?.[this.table]?.Keys;
      }
    }
    return out;
  }

  // Partition reads in sort-key order, optionally reversed and limited
  async query(pk: string, prefix = "", opts: { limit?: number; reverse?: boolean; eventual?: boolean } = {}) {
    return this.all({
      TableName: this.table,
      KeyConditionExpression: prefix ? "PK = :pk AND begins_with(SK, :p)" : "PK = :pk",
      ExpressionAttributeValues: prefix ? { ":pk": pk, ":p": prefix } : { ":pk": pk },
      // A timed pass that reads a whole partition can take a read a moment stale, at half the cost
      ConsistentRead: !opts.eventual,
      ScanIndexForward: !opts.reverse,
      Limit: opts.limit,
    }, opts.limit);
  }

  // Keep Dynamo's evaluated key, including when TTL filtering removes the entire page
  async queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }) {
    if (!Number.isInteger(opts.limit) || opts.limit < 1) throw new RangeError("Page limit must be a positive integer.");
    const r = await this.doc.send(new QueryCommand({
      TableName: this.table,
      KeyConditionExpression: prefix ? "PK = :pk AND begins_with(SK, :p)" : "PK = :pk",
      ExpressionAttributeValues: prefix ? { ":pk": pk, ":p": prefix } : { ":pk": pk },
      ConsistentRead: true,
      ScanIndexForward: !opts.reverse,
      Limit: opts.limit,
      ...(opts.after === undefined ? {} : { ExclusiveStartKey: { PK: pk, SK: opts.after } }),
    }));
    const items = (r.Items ?? []) as Row[];
    return {
      rows: items.filter((item) => this.live(item)),
      evaluated: items.length,
      next: r.LastEvaluatedKey?.SK as string | undefined,
    };
  }

  // Index reads are eventually consistent (DynamoDB offers nothing else for GSIs)
  async queryIndex(index: "GSI1" | "GSI2", pk: string, prefix = "") {
    return this.all({
      TableName: this.table,
      IndexName: index,
      KeyConditionExpression: prefix ? `${index}PK = :pk AND begins_with(${index}SK, :p)` : `${index}PK = :pk`,
      ExpressionAttributeValues: prefix ? { ":pk": pk, ":p": prefix } : { ":pk": pk },
    });
  }

  /** Save, then change the mark of each organization saved in. After, so nobody can keep old data under a new mark */
  async write(ops: WriteOp[]) {
    const tids = touched(ops);
    try {
      await this.save(ops);
    } catch (e) {
      // Refused outright, nothing changed. Any other failure may have landed before its answer was lost
      if (!(e instanceof ConflictError || e instanceof StoreBusyError)) await this.mark(tids);
      throw e;
    }
    await this.mark(tids);
  }

  // A row of its own rather than part of the save: two people saving at once would otherwise collide on it
  private async mark(tids: string[]) {
    await Promise.all(tids.map((tid) => this.doc.send(new PutCommand({ TableName: this.table, Item: this.newRev(tid) }))
      // The save stands. Kept answers also run out by themselves (lib/unchanged.ts, lib/orgwork.ts)
      .catch((e) => console.error(JSON.stringify({ level: "error", message: "change mark not saved", tenant: tid, error: (e as Error).name || "Error" })))));
  }

  private newRev = (tid: string) => ({ ...revKey(tid), rev: crypto.randomUUID(), ttl: Math.floor(Date.now() / 1000) + REV_KEEP_S });

  async rev(tid: string): Promise<string> {
    const { PK, SK } = revKey(tid);
    const row = await this.get(PK, SK);
    if (row) return String(row.rev);
    const made = this.newRev(tid);
    try {
      // On its own rather than a transaction, which could turn away the mark of a save made at the same moment
      await this.doc.send(new PutCommand({ TableName: this.table, Item: made, ...condition({ create: true }) }));
      return made.rev;
    } catch (e) {
      // Somebody saved, or read, at the same moment, or this one was saved and its answer lost
      const now = e instanceof ConditionalCheckFailedException ? await this.get(PK, SK) : undefined;
      if (now) return String(now.rev);
      throw e;
    }
  }

  // Guarded writes; a failed guard surfaces as ConflictError with the current row (for server use only)
  private async save(ops: WriteOp[]) {
    const single = ops.length === 1 ? ops[0] : undefined;
    // One write with no guard: a plain put or delete, cheaper than a transaction, and the same however often it is sent
    if (single && !("check" in single) && (!single.guard || "always" in single.guard)) {
      const op = single;
      await insist(() => "put" in op ? this.doc.send(new PutCommand({ TableName: this.table, Item: op.put })) : this.doc.send(new DeleteCommand({ TableName: this.table, Key: op.delete })));
      return;
    }
    // Several writes, or one with a guard: one transaction (up to 100 items), all or nothing
    try {
      const items = ops.map((op) => {
        if ("check" in op) return { ConditionCheck: {
          TableName: this.table, Key: op.check, ConditionExpression: "#v = :v",
          ExpressionAttributeNames: { "#v": "version" }, ExpressionAttributeValues: { ":v": op.version },
        } };
        return "put" in op
          ? { Put: { TableName: this.table, Item: op.put, ...condition(op.guard) } }
          : { Delete: { TableName: this.table, Key: op.delete, ...condition(op.guard) } };
      });
      const [first] = items;
      if (single && first) await guardedWrite(this.doc, first);
      // One that met another write wrote nothing, and is sent again as new, with a token of its own
      else await insist(() => this.doc.send(new TransactWriteCommand({ TransactItems: items })));
    } catch (e) {
      if (e instanceof TransactionCanceledException) {
        // Only a failed guard is a conflict; a collision or throttle cancels the whole transaction
        // without any guard failing, and that is "try again", not "someone else saved first"
        const i = e.CancellationReasons?.findIndex((r) => r.Code === "ConditionalCheckFailed") ?? -1;
        const op = ops[i];
        // A request DynamoDB can't take is not a busy table: trying again would not help
        if (!op && e.CancellationReasons?.some((r) => r.Code === "ValidationError")) throw e;
        if (!op) throw new StoreBusyError((e.CancellationReasons ?? []).map((r) => r.Code ?? "None").join(","));
        // A changed permission can also mean the caller must no longer see that record
        if ("check" in op) throw new ConflictError(undefined);
        const key = "put" in op ? op.put : op.delete;
        throw new ConflictError(await this.get(key.PK, key.SK));
      }
      throw e;
    }
  }

  /** Counters for client IDs and project keys; ADD is atomic, so two creates never share a number */
  // An expiring counter sets ttl only when it's new (if_not_exists), so it expires from its first count
  // One that expired but isn't deleted yet (TTL can lag by days) starts again from zero, as if it were gone
  // `lastAdd` names the count's last change, so one the SDK sends again after its answer was lost isn't counted twice
  async increment(pk: string, sk: string, by = 1, expiresAt?: number) {
    const mine = crypto.randomUUID();
    for (let attempt = 0; ; attempt++) {
      const now = Math.floor(Date.now() / 1000);
      try {
        const r = await this.doc.send(
          new UpdateCommand({
            TableName: this.table,
            Key: { PK: pk, SK: sk },
            UpdateExpression: expiresAt === undefined ? "ADD n :one SET lastAdd = :mine" : "ADD n :one SET lastAdd = :mine, #ttl = if_not_exists(#ttl, :ttl)",
            ConditionExpression: "(attribute_not_exists(#ttl) OR #ttl >= :now) AND (attribute_not_exists(lastAdd) OR lastAdd <> :mine)",
            ExpressionAttributeNames: { "#ttl": "ttl" },
            ExpressionAttributeValues: { ":one": by, ":now": now, ":mine": mine, ...(expiresAt === undefined ? {} : { ":ttl": expiresAt }) },
            ReturnValues: "UPDATED_NEW",
            ReturnValuesOnConditionCheckFailure: "ALL_OLD",
          }),
        );
        return Number(r.Attributes?.n);
      } catch (e) {
        if (!(e instanceof ConditionalCheckFailedException)) throw e;
        if (e.Item?.lastAdd?.S === mine) return Number(e.Item.n?.N);
        if (attempt >= 5) throw e;
      }
      try {
        await this.doc.send(new PutCommand({
          TableName: this.table,
          Item: { PK: pk, SK: sk, n: by, lastAdd: mine, ...(expiresAt === undefined ? {} : { ttl: expiresAt }) },
          ConditionExpression: "#ttl < :now",
          ExpressionAttributeNames: { "#ttl": "ttl" },
          ExpressionAttributeValues: { ":now": now },
        }));
        return by;
      } catch (e) {
        // Someone else started it again first, or it was just deleted: count on what's there now
        if (!(e instanceof ConditionalCheckFailedException)) throw e;
      }
    }
  }

  /** Follow pagination until done, or until `limit` live rows are collected */
  private async all(input: QueryCommandInput, limit?: number) {
    const out: Row[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      // Expired rows are skipped and don't count toward the limit
      const r = await this.doc.send(new QueryCommand({ ...input, ExclusiveStartKey: start }));
      for (const item of (r.Items ?? []) as Row[]) if (this.live(item)) out.push(item);
      start = r.LastEvaluatedKey;
    } while (start && (!limit || out.length < limit));
    return limit ? out.slice(0, limit) : out;
  }

  /** TTL deletion can lag by hours, so expired rows are filtered on read */
  private live(r: Row | undefined) {
    return r && !(typeof r.ttl === "number" && r.ttl * 1000 < Date.now()) ? r : undefined;
  }
}
