// apps/api/src/lib/signs.ts - Counts every web request by how automated it looks, in hourly totals in 1NEON's own table. Count
// only: nothing is refused, and an answer waits a tenth of a second at most. The rules are private, read from SSM on the first request; with no setting naming them,
// nothing is counted.


import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { GetParametersCommand, SSMClient } from "@aws-sdk/client-ssm";
import { requestSigns, rowUpdate } from "../../vendor/request-signs/index.js";
import type { Config } from "../config.ts";


// One try each. The rules may take longer: the counter stops waiting by itself, and a copy paused in between needs the time
const quick = (limit = 1000) => ({ maxAttempts: 1, requestHandler: { connectionTimeout: limit, requestTimeout: limit, throwOnRequestTimeout: true } });


/** The Lambda handler, counted. Schedules and direct calls pass straight through */
export function counted<A extends unknown[], R>(cfg: Pick<Config, "table" | "requestSignsParam">, handler: (...args: A) => R): (...args: A) => R | Promise<Awaited<R>> {
  const { table, requestSignsParam } = cfg;
  if (!table || !requestSignsParam) return handler;
  const db = new DynamoDBClient(quick());
  return requestSigns({
    api: "1neon",
    rules: async () => (await new SSMClient(quick(10_000)).send(new GetParametersCommand({ Names: [requestSignsParam] }))).Parameters?.[0]?.Value ?? "",
    write: (hour, counts) => db.send(new UpdateItemCommand(rowUpdate({ table, key: { PK: `SIGNS#${hour}`, SK: "SIGNS" }, hour, counts }))),
  }).around(handler);
}
