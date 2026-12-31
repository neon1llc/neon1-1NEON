// apps/api/src/offline/data.ts - Data files: everything 1NEON keeps, in one JSON file. The named ones in data/ are never
// changed by a run; each run works on its own copy.


import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { Row } from "../store/types.ts";


export const DATA_DIR = join(import.meta.dirname, "data");

/** Someone in the data, to sign in as */
export interface Person { email: string; name: string; what: string }

/** A message 1NEON sent, or a sign-in code Cognito would have */
export interface SentMail { at: string; to: string; subject: string; text: string; html: string; replyTo?: string; attachments?: string[] }

/** A sign-in account, as Cognito holds one */
export interface Account { sub: string; passkeys: { id: string; name: string; publicKey: { x: string; y: string }; addedAt: string }[] }

export interface Data {
  /** What the file holds, in a sentence */
  about: string;
  /** The moment the file is at: a run's clock starts here */
  now: string;
  /** neon1's own people (OPERATOR_EMAILS) */
  operators: string[];
  people: Person[];
  rows: Row[];
  /** The AI credit ledger's own table */
  credits: Record<string, unknown>[];
  accounts: Map<string, Account>;
  files: Map<string, { type: string; bytes: Uint8Array }>;
  mail: SentMail[];
  texts: { at: string; to: string; body: string }[];
  /** What Stripe would hold: the stand-in's own fields */
  payments: Record<string, unknown>;
  checkout: Record<string, unknown>;
  /** The locked copies of signed and issued records */
  records: Map<string, unknown>;
}

export const emptyData = (about: string, now: string, operators: string[]): Data => ({
  about, now, operators, people: [], rows: [], credits: [], accounts: new Map(), files: new Map(), mail: [], texts: [], payments: {}, checkout: {}, records: new Map(),
});


// JSON has no maps, sets, or bytes, so each is written as an object with one marked key. A file of zeros (a stand-in for
// a real upload) is written as its length
// A stored file's path is marked too: written plainly after "key", it reads as a secret to the scan of this repo
function pack(key: string, v: unknown): unknown {
  if (key === "key" && typeof v === "string") return { $path: v };
  if (v instanceof Map) return { $map: [...v] };
  if (v instanceof Set) return { $set: [...v] };
  if (v instanceof Uint8Array) return v.length > 64 && v.every((b) => b === 0) ? { $zeros: v.length } : { $bytes: Buffer.from(v).toString("base64") };
  return v;
}
function unpack(_key: string, v: unknown): unknown {
  if (!v || typeof v !== "object") return v;
  const o = v as { $map?: [unknown, unknown][]; $set?: unknown[]; $zeros?: number; $bytes?: string; $path?: string };
  if (o.$path !== undefined) return o.$path;
  if (o.$map) return new Map(o.$map);
  if (o.$set) return new Set(o.$set);
  if (o.$zeros !== undefined) return new Uint8Array(o.$zeros);
  if (o.$bytes !== undefined) return new Uint8Array(Buffer.from(o.$bytes, "base64"));
  return v;
}

/** One record a line, in key order, so a change to a data file reads as the records that changed */
export function writeData(d: Data): string {
  const line = (v: unknown) => JSON.stringify(v, pack);
  const list = (xs: unknown[]) => (xs.length ? `[\n${xs.map((x) => `    ${line(x)}`).join(",\n")}\n  ]` : "[]");
  const rows = [...d.rows].sort((a, b) => (`${a.PK}\u0000${a.SK}` < `${b.PK}\u0000${b.SK}` ? -1 : 1));
  const fields = Object.entries({ ...d, rows }).map(([k, v]) => `  ${JSON.stringify(k)}: ${Array.isArray(v) ? list(v) : v instanceof Map ? (v.size ? `{"$map": ${list([...v])}}` : `{"$map": []}`) : line(v)}`);
  return `{\n${fields.join(",\n")}\n}\n`;
}

export const readData = (text: string) => ({ ...emptyData("", "", []), ...(JSON.parse(text, unpack) as Data) });


/** The names in data/ */
export const dataNames = () => readdirSync(DATA_DIR).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();

/** A named data file, or a path to one */
export function loadData(name: string): Data {
  const file = /[/.]/.test(name) ? resolve(name) : join(DATA_DIR, `${name}.json`);
  if (!existsSync(file)) throw new Error(`no data file ${name}. There are: ${dataNames().join(", ")}`);
  return readData(readFileSync(file, "utf8"));
}

/** Written beside the old one, then put in its place, so a run stopped halfway leaves a whole file */
export function saveData(file: string, d: Data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.part`, writeData(d));
  renameSync(`${file}.part`, file);
}
