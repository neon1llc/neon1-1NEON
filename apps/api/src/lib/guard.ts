// apps/api/src/lib/guard.ts - Who may not sign up (@neon1llc/signup-guard), over the shared table, with the bundled
// throwaway list to fall back on. Without a table (local runs) the bundled list is all there is.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoStore, Guard, memoryStore } from "@neon1llc/signup-guard";
import { gunzipSync } from "node:zlib";
import { withLimits } from "./limits.ts";

// The list shipped with the build, used until the table holds a refreshed one or when it can't be read
async function bundled(kind: "temporary" | "malicious") {
  if (kind !== "temporary") return [];
  const { DISPOSABLE_GZ_B64 } = await import("../vetting/disposable-data.ts");
  return gunzipSync(Buffer.from(DISPOSABLE_GZ_B64, "base64")).toString("utf8").split("\n");
}

export function signupGuard(table?: string) {
  const store = table ? dynamoStore(DynamoDBDocumentClient.from(new DynamoDBClient(withLimits()), { marshallOptions: { removeUndefinedValues: true } }), table, { GetCommand, PutCommand, DeleteCommand, QueryCommand }) : memoryStore();
  return new Guard(store, { fallback: bundled });
}
