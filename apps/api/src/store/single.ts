// apps/api/src/store/single.ts - One write with a guard, safe for the SDK to send again. A plain guarded write whose answer was
// lost fails its own guard the second time. A transaction carries a token, made once and the same on every resend, that
// DynamoDB answers as it did the first time.


import { TransactionCanceledException } from "@aws-sdk/client-dynamodb";
import { TransactWriteCommand, type DynamoDBDocumentClient, type TransactWriteCommandInput } from "@aws-sdk/lib-dynamodb";


type Reasons = NonNullable<TransactionCanceledException["CancellationReasons"]>;
const reasons = (e: unknown): Reasons => (e instanceof TransactionCanceledException ? e.CancellationReasons ?? [] : []);

/** The transaction was refused because a guard didn't hold */
export const guardFailed = (e: unknown) => reasons(e).some((r) => r.Code === "ConditionalCheckFailed");

// Met another write to the same row, or a busy table: nothing was written
const BUSY = new Set(["TransactionConflict", "ThrottlingError", "ProvisionedThroughputExceeded"]);
const met = (e: unknown) => (e as Error).name === "TransactionConflictException" || (!guardFailed(e) && reasons(e).some((r) => BUSY.has(r.Code ?? "")));

/** Two plain writes to one row wait for each other; when either is a transaction one is turned away, so ask again a few times */
export async function insist<T>(write: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try { return await write(); } catch (e) {
      if (attempt >= 6 || !met(e)) throw e;
      await new Promise((done) => setTimeout(done, 15 * attempt + Math.random() * 25));
    }
  }
}

/** Send one guarded put or delete. Throws TransactionCanceledException when its guard fails */
export const guardedWrite = (doc: DynamoDBDocumentClient, item: NonNullable<TransactWriteCommandInput["TransactItems"]>[number]) =>
  insist(() => doc.send(new TransactWriteCommand({ TransactItems: [item] })));
