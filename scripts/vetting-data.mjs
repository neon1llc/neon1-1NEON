// scripts/vetting-data.mjs - Writes the two lists the API's form checks read (apps/api/src/vetting/):
// neon1's list of US places by state, built only from US federal government data (public domain: the
// USGS Geographic Names Information System and the Census Bureau's Gazetteer Files), and the throwaway
// mailbox domains from the community-kept disposable-email-domains list (CC0). Both are packed as gzip,
// then base64, in a TypeScript module, so the Lambda bundle and the tests read them with no file loader.
// Run it to refresh: node scripts/vetting-data.mjs [folder]. It needs unzip and Node 22.18 or later.
// Without a folder it downloads the place files (about 90 MB) to a temporary one; with one, it reads the
// zips already there. Each zip must match its SHA-256 below, so the same sources give the same list. To
// take a newer edition, change its URL and digest together.


import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { gzipSync } from "node:zlib";
import { placeKey } from "../apps/api/src/vetting/place-key.ts";


// Where the lists go, and the date the throwaway list is stamped with
const out = new URL("../apps/api/src/vetting/", import.meta.url);
const today = new Date().toISOString().slice(0, 10);


// The place sources. USGS's 2021 national file is its last with every populated place, in an archive
// that no longer changes (the current file is rewritten in place, so it can't be pinned); the Census
// files add the places and towns named since
const GNIS = { url: "https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/Archive/MainDomestic/NationalFile.zip", sha256: "c675b16cab109bd083947b7cb83a20be55aaf8ed181b622b1ec986d70a68ec3b", txt: "NationalFile_20210825.txt" };
const CENSUS = "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/";
const CENSUS_PLACES = { url: `${CENSUS}2025_Gaz_place_national.zip`, sha256: "49644173a453469d9bd77fb7a493b027f87567e209edaf2078aac7543ac2ee29", txt: "2025_Gaz_place_national.txt" };
const CENSUS_TOWNS = { url: `${CENSUS}2025_Gaz_cousubs_national.zip`, sha256: "5e498edbf27e2426ec6661415851ea42c6a635f3cc3a2b79eccc2c3c19b2892e", txt: "2025_Gaz_cousubs_national.txt" };

const dir = process.argv[2] ?? mkdtempSync(join(tmpdir(), "places-"));
const unpacked = mkdtempSync(join(tmpdir(), "places-txt-"));

/** A source's rows, split on "|", after checking the zip is the one pinned */
async function rows({ url, sha256, txt }) {
  const zip = join(dir, basename(url));
  if (!process.argv[2]) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
  }
  const got = createHash("sha256").update(readFileSync(zip)).digest("hex");
  if (got !== sha256) throw new Error(`${zip}: SHA-256 is ${got}, expected ${sha256}`);
  execFileSync("unzip", ["-o", "-q", zip, txt, "-d", unpacked]);
  return readFileSync(join(unpacked, txt), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).map((line) => line.split("|"));
}

// The 50 states and DC, the ones the form offers
const STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));

// One spelling a state and key: the first added wins, so the sources go from the best spelling down.
// Only a leading "The" beats it, so "The Woodlands" isn't shortened
const byState = {};
function add(state, name) {
  const key = placeKey(name);
  if (!STATES.has(state) || !key || name.includes("(historical)")) return;
  const names = (byState[state] ??= new Map());
  if (!names.has(key) || name === `The ${names.get(key)}`) names.set(key, name);
}

// GNIS columns: 1 name, 2 class, 3 state
const gnis = await rows(GNIS);
for (const f of gnis) if (f[2] === "Populated Place") add(f[3], f[1]);

// Census columns: 0 state, then NAME, which ends in the kind of place ("Albany city", "Abanda CDP").
// The kind is lower case, so "Carson City" keeps its "City"
async function census(source, kind) {
  const [head, ...list] = await rows(source);
  const at = head.indexOf("NAME");
  for (const f of list) {
    const name = f[at]?.replace(/ \(balance\)$/, "");
    if (name && kind.test(name)) add(f[0], name.replace(kind, ""));
  }
}
await census(CENSUS_PLACES, /( (city and borough|consolidated government|metropolitan government|metro government|unified government|urban county|city|town|village|borough|CDP|municipality|corporation))?$/);
for (const f of gnis) if (f[2] === "Census") add(f[3], f[1].replace(/ Census Designated Place$/, ""));
// Towns and townships only: the other county subdivisions are survey areas nobody gives as an address
await census(CENSUS_TOWNS, / (city|town|(charter )?township|village|borough|plantation)$/);
// A township is also written with the word ("Clinton Township")
const [towns, ...townRows] = await rows(CENSUS_TOWNS);
for (const f of townRows) {
  const township = f[towns.indexOf("NAME")]?.match(/^(.+?) (?:charter )?township$/);
  if (township) add(f[0], `${township[1]} Township`);
}

const places = Object.fromEntries(Object.entries(byState).sort().map(([st, names]) => [st, [...names.values()].sort().join("\n")]));
const placesPacked = gzipSync(JSON.stringify(places), { level: 9 }).toString("base64");
const count = Object.values(byState).reduce((n, s) => n + s.size, 0);
writeFileSync(new URL("places-data.ts", out), `// apps/api/src/vetting/places-data.ts - Generated by scripts/vetting-data.mjs; don't edit.\n// ${count} US place names by state, from USGS GNIS and Census Gazetteer data (public domain), as gzipped JSON in base64.\nexport const PLACES_GZ_B64 = "${placesPacked}";\n`);

// Throwaway mailbox domains, one a line
const list = await (await fetch("https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf")).text();
const domains = list.split("\n").map((d) => d.trim().toLowerCase()).filter((d) => d && !d.startsWith("#")).sort();
const domainsPacked = gzipSync(domains.join("\n"), { level: 9 }).toString("base64");
writeFileSync(new URL("disposable-data.ts", out), `// apps/api/src/vetting/disposable-data.ts - Generated by scripts/vetting-data.mjs on ${today}; don't edit.\n// ${domains.length} throwaway mailbox domains from github.com/disposable-email-domains/disposable-email-domains (CC0), gzipped, in base64.\nexport const DISPOSABLE_GZ_B64 = "${domainsPacked}";\n`);

console.log(`places: ${count} names in ${Object.keys(places).length} states (${Math.round(placesPacked.length / 1024)} KB); disposable: ${domains.length} domains (${Math.round(domainsPacked.length / 1024)} KB)`);
