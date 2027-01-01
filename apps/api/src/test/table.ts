// apps/api/src/test/table.ts - The table a test runs on: memory, or DynamoDB Local when DYNAMODB_LOCAL names its address
// (`DYNAMODB_LOCAL=http://localhost:8000 npx vitest run src/typed-deposit.test.ts`), so the database's own conditional
// writes and transactions decide who wins. Only an address on this computer is taken, with made-up keys.


import { CreateTableCommand, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { withLimits } from "../lib/limits.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { MemoryTable } from "../store/memory.ts";
import type { TableStore } from "../store/types.ts";


/** An empty table, as infra/modules/data makes it */
export async function testTable(): Promise<TableStore> {
  const endpoint = process.env.DYNAMODB_LOCAL;
  if (!endpoint) return new MemoryTable();
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(endpoint)) throw new Error("DYNAMODB_LOCAL must be an address on this computer.");
  const client = new DynamoDBClient(withLimits({ endpoint, region: "us-east-1", credentials: { accessKeyId: "local", secretAccessKey: "local" } }));
  const name = `t${crypto.randomUUID()}`, keys = ["PK", "SK", "GSI1PK", "GSI1SK", "GSI2PK", "GSI2SK"];
  const index = (n: string) => ({ IndexName: n, KeySchema: [{ AttributeName: `${n}PK`, KeyType: "HASH" as const }, { AttributeName: `${n}SK`, KeyType: "RANGE" as const }], Projection: { ProjectionType: "ALL" as const } });
  await client.send(new CreateTableCommand({ TableName: name, BillingMode: "PAY_PER_REQUEST", AttributeDefinitions: keys.map((k) => ({ AttributeName: k, AttributeType: "S" as const })), KeySchema: [{ AttributeName: "PK", KeyType: "HASH" }, { AttributeName: "SK", KeyType: "RANGE" }], GlobalSecondaryIndexes: [index("GSI1"), index("GSI2")] }));
  return new DynamoTable(name, client);
}
