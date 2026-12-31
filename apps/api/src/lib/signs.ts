// apps/api/src/lib/signs.ts - Counts every web request by how automated it looks, in hourly totals in 1NEON's own table. Count
// only: nothing is refused or slowed. The rules are private, read from SSM on the first request; with no setting naming them,
// nothing is counted.


import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { GetParametersCommand, SSMClient } from "@aws-sdk/client-ssm";
import { requestSigns, rowUpdate } from "../../vendor/request-signs/index.js";
import type { Config } from "../config.ts";


// One quick try each, since a count is never worth a wait
const QUICK = { maxAttempts: 1, requestHandler: { connectionTimeout: 1000, requestTimeout: 1000, throwOnRequestTimeout: true } };


/** The Lambda handler, counted. Schedules and direct calls pass straight through */
export function counted<A extends unknown[], R>(cfg: Pick<Config, "table" | "requestSignsParam">, handler: (...args: A) => R): (...args: A) => R | Promise<Awaited<R>> {
  const { table, requestSignsParam } = cfg;
  if (!table || !requestSignsParam) return handler;
  const db = new DynamoDBClient(QUICK);
  return requestSigns({
    api: "1neon",
    rules: async () => (await new SSMClient(QUICK).send(new GetParametersCommand({ Names: [requestSignsParam] }))).Parameters?.[0]?.Value ?? "",
    write: (hour, counts) => db.send(new UpdateItemCommand(rowUpdate({ table, key: { PK: `SIGNS#${hour}`, SK: "SIGNS" }, hour, counts }))),
  }).around(handler);
}
