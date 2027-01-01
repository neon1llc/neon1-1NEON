// apps/api/src/old-records/record.ts - Saves what the version in this checkout leaves behind. scripts/old-records.mjs runs it.

import crypto from "node:crypto";
import { writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { readData, writeData } from "../offline/data.ts";

// Ids and keys count up instead of being random. They stay different from each other, and nothing in the file looks like a real key,
// to a reader or to the secret scan
let made = 0;
const fill = <T extends Uint8Array>(into: T) => { made++; for (let i = 0; i < into.length; i++) into[i] = (made >> (5 * (i % 4))) & 31; return into; };
const uuid = () => Buffer.from(fill(new Uint8Array(16))).toString("hex").replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/, "$1-$2-4$3-8$4-$5");
Object.assign(crypto, { randomBytes: (n: number) => Buffer.from(fill(new Uint8Array(n))), randomUUID: uuid });
globalThis.crypto.getRandomValues = fill as typeof globalThis.crypto.getRandomValues;
globalThis.crypto.randomUUID = uuid as typeof globalThis.crypto.randomUUID;
syncBuiltinESMExports();

const log = console.log;
console.log = console.error = () => {};
const { journey } = await import("./journey.ts"), { answersFor, routesHere } = await import("./reads.ts"), { world } = await import("./world.ts");

// "switches" saves with production's two switches on (world.ts)
const [version, at, out, how] = process.argv.slice(2) as [string, string, string, string?];
const { data, ids } = await journey(at, how === "switches");
// What 1NEON mailed isn't read back from anywhere
data.mail = [];
data.texts = [];
const text = writeData(data);
// Read from a copy, so what reading writes isn't taken for what the journey left
const answers = await answersFor(await world(readData(text)), ids);
const line = (all: Record<string, unknown>) => `{\n${Object.entries(all).map(([k, x]) => `${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(",\n")}\n}`;
writeFileSync(out, `{\n"version": ${JSON.stringify(version)},\n"at": ${JSON.stringify(data.now)},\n"ids": ${JSON.stringify(ids)},\n"routes": ${JSON.stringify(routesHere())},\n"answers": {\n${Object.entries(answers).map(([who, a]) => `${JSON.stringify(who)}: ${line(a)}`).join(",\n")}\n},\n"data": ${text}}\n`);
log(`${version}: ${data.rows.length} rows, ${Object.values(answers).reduce((n, a) => n + Object.keys(a).length, 0)} answers`);
process.exit(0);
