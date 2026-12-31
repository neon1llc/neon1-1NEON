// apps/api/src/store/types.ts - One single-table design, two backends: memory (local dev and tests)
// and DynamoDB.


/** A stored item: keys, optional index keys, optional TTL (epoch seconds), and the record's fields */
export interface Row {
  PK: string;
  SK: string;
  GSI1PK?: string;
  GSI1SK?: string;
  GSI2PK?: string;
  GSI2SK?: string;
  ttl?: number;
  version?: number;
  [k: string]: unknown;
}


/**
 * How a put is guarded: create-only, match a version, or (rarely) unconditional. A version guard may
 * also name the row's `id`, so a write meant for one short-lived record (such as one texted code)
 * can never land on a newer record that happens to reuse the same version number. `unless` refuses
 * a row whose named field is true, for rows that keep no version
 */
export type Guard = { create: true } | { version: number; id?: string } | { unless: string } | { always: true };


/** One partition page, including the number of rows examined before TTL filtering. */
export interface QueryPage {
  rows: Row[];
  evaluated: number;
  next?: string;
}


/** The storage operations the repository needs, nothing more */
export interface TableStore {
  // One row by its full key, or undefined if missing or expired
  get(pk: string, sk: string): Promise<Row | undefined>;
  /** The rows at these keys that are there, in no promised order. Read consistently, as `get` is */
  batchGet(keys: { PK: string; SK: string }[]): Promise<Row[]>;
  /** Rows in one partition whose SK starts with `prefix`, ascending */
  query(pk: string, prefix?: string, opts?: { limit?: number; reverse?: boolean; eventual?: boolean }): Promise<Row[]>;
  /** Continue after an exclusive sort key. The limit counts rows before TTL filtering. */
  queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }): Promise<QueryPage>;
  /** Rows in a GSI partition whose sort key starts with `prefix` */
  queryIndex(index: "GSI1" | "GSI2", pk: string, prefix?: string): Promise<Row[]>;
  /** Writes are all-or-nothing; a failed guard throws ConflictError with the current row */
  write(ops: WriteOp[]): Promise<void>;
  /** Atomically add `by` (default 1) to a counter row and return the new value. With `expiresAt` (epoch
   *  seconds), a new row gets that ttl, and later increments keep it, so the row expires from its first count */
  increment(pk: string, sk: string, by?: number, expiresAt?: number): Promise<number>;
  /** A mark that differs after every save in the organization (rev.ts). Read it before the data it stands for */
  rev(tid: string): Promise<string>;
}


/** One write inside an all-or-nothing batch */
export type WriteOp =
  // Check the version that authorized a transaction without rewriting the source record
  | { check: { PK: string; SK: string }; version: number }
  | { put: Row; guard: Guard }
  | { delete: { PK: string; SK: string }; guard?: Guard };


/** A guard failed: someone else saved first, or the record already exists. `current` is for the
 * server's own use; what reaches a browser is decided by the API's public conflict policy */
export class ConflictError extends Error {
  constructor(
    readonly current: Row | undefined,
    message = "This record changed since you opened it.",
  ) {
    super(message);
  }
}


/** The table was too busy or the transaction collided with another one; nothing was written, and
 * trying again shortly is safe. Kept apart from ConflictError so it never reads as an edit conflict */
export class StoreBusyError extends Error {
  constructor(readonly reason: string) {
    super("The database is busy. Try again in a moment.");
  }
}


/** The project's own comment thread, where its messages live */
export const THREAD = "thread";
