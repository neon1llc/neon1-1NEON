// apps/api/src/handlers/credits-table.ts - The AI credit ledger's DynamoDB table, as @neon1llc/credits reads it: the shared
// neon1-credits table (one per stage, keyed pk/sk with one index gsi1), written by Bright, admin, and this API. Imported only
// by the Lambda handler, so local runs and tests never load the AWS SDK for it.


import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import type { KvTable } from "@neon1llc/credits";
import { withLimits } from "../lib/limits.ts";
import { guardedWrite, guardFailed, insist } from "../store/single.ts";


type Item = Record<string, unknown>;


/** The ledger's table: reads are consistent, a put can be guarded to "absent" or a version, and queries follow every page */
export class CreditsTable implements KvTable {
  private db = DynamoDBDocumentClient.from(new DynamoDBClient(withLimits()), { marshallOptions: { removeUndefinedValues: true } });
  constructor(private name: string) {}

  async get(pk: string, sk: string) {
    const out = await this.db.send(new GetCommand({ TableName: this.name, Key: { pk, sk }, ConsistentRead: true }));
    return out.Item as Item | undefined;
  }

  async put(item: Item, guard?: { absent: true } | { version: number }) {
    if (!guard) {
      await insist(() => this.db.send(new PutCommand({ TableName: this.name, Item: item })));
      return true;
    }
    const condition = "absent" in guard ? { ConditionExpression: "attribute_not_exists(pk)" }
      : { ConditionExpression: "#v = :v", ExpressionAttributeNames: { "#v": "version" }, ExpressionAttributeValues: { ":v": guard.version } };
    try {
      await guardedWrite(this.db, { Put: { TableName: this.name, Item: item, ...condition } });
      return true;
    } catch (e) {
      if (guardFailed(e)) return false;
      throw e;
    }
  }

  private async all(input: ConstructorParameters<typeof QueryCommand>[0]) {
    const items: Item[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = await this.db.send(new QueryCommand({ ...input, ExclusiveStartKey: start }));
      items.push(...((out.Items as Item[] | undefined) ?? []));
      start = out.LastEvaluatedKey;
    } while (start);
    return items;
  }

  query(pk: string, prefix = "") {
    return this.all({
      TableName: this.name, ConsistentRead: true,
      KeyConditionExpression: prefix ? "pk = :pk AND begins_with(sk, :p)" : "pk = :pk",
      ExpressionAttributeValues: prefix ? { ":pk": pk, ":p": prefix } : { ":pk": pk },
    });
  }

  byIndex(gsi1pk: string, prefix = "") {
    return this.all({
      TableName: this.name, IndexName: "gsi1",
      KeyConditionExpression: prefix ? "gsi1pk = :pk AND begins_with(gsi1sk, :p)" : "gsi1pk = :pk",
      ExpressionAttributeValues: prefix ? { ":pk": gsi1pk, ":p": prefix } : { ":pk": gsi1pk },
    });
  }
}
