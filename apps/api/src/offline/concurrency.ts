// apps/api/src/offline/concurrency.ts - `npm run offline:concurrency`: a concurrency test, hundreds of requests straight at
// the API, with faults injected into the services under it (faults.ts). Everything is sent twice, at once, or again after an error, as a page and its person do. Once
// the services are well, each thing asked for must exist once, and every payment Stripe took must be recorded once.
// Usage: npm run offline:concurrency -- [--seed 1] [--rounds 40] [--faults fail=0.05,...|none]


import { parseArgs } from "node:util";
import { resolve } from "node:path";
import { loadData } from "./data.ts";
import type { Way } from "./money.ts";
import { offlineSite } from "./site.ts";
import { CALM, readPlan } from "./faults.ts";
import { watchAnswers } from "./watch.ts";
import { must } from "./must.ts";


export const FAULTS = "slow=0.02,fail=0.03,refuse=0.05,lost=0.03,hang=0.005,slowMs=5,hangMs=10";
const TRIES = 8;

/** Run it, and list everything that came out wrong */
export async function sendAtOnce(seed: number, rounds: number, faults = FAULTS) {
  let state = seed * 7919 + 1;
  const next = () => { state = (state * 48_271) % 2_147_483_647; return state / 2_147_483_647; };
  // New records' IDs come from the seed too: work is done in the order of its IDs
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = ((into: Uint8Array) => { for (let i = 0; i < into.length; i++) into[i] = Math.floor(next() * 256); return into; }) as typeof real;
  const site = await offlineSite(loadData("overdue-invoice")), { repo } = site;
  const found: string[] = [];
  const count = watchAnswers(site, (what) => found.push(what), faults === "");
  const org = must((await repo.listTenants())[0]), first = must((await repo.listProjects(org.id))[0]);
  const op = await site.signIn("pradeep@neon1.tech"), ruth = await site.signIn("ruth.calloway@larkspur.example");

  const send = async (cookie: string, method: string, path: string, body: object) => {
    const r = await site.fetch(`/1NEON/api/t/${org.id}${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", cookie }, body: JSON.stringify(body) });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as { id?: string; url?: string; version?: number } };
  };
  /** Send it once or twice at a time, and again after an error, until it is taken or refused for good */
  const insist = async (cookie: string, method: string, path: string, body: () => object | Promise<object>) => {
    for (let i = 0; i < TRIES; i++) {
      const said = await body();
      const answers = await Promise.all(Array.from({ length: next() < 0.4 ? 2 : 1 }, () => send(cookie, method, path, said)));
      const good = answers.find((a) => a.status < 300);
      if (good) return good.body;
      if (answers.every((a) => a.status < 500 && a.status !== 409 && a.status !== 429)) { found.push(`${method} ${path.replace(/01[a-z0-9]{12,}/g, "ID")} was refused: ${JSON.stringify(answers[0])}`.slice(0, 300)); return undefined; }
    }
    return undefined;
  };

  // What was taken, by name: each must be there once at the end
  const taken = { projects: new Set<string>(), tasks: new Set<string>(), comments: new Set<string>() };
  const on = `/projects/${first.id}`, paid = new Map<string, number>();
  site.faults.set(faults ? readPlan(`${faults},seed=${seed}`) : CALM);
  for (let i = 0; i < rounds; i++) {
    const name = `Thing ${seed}-${i}`, key = `monkey-${seed}-${i}`, pick = next();
    if (pick < 0.15) { if (await insist(op, "POST", "/projects", () => ({ name, idempotencyKey: key }))) taken.projects.add(name); }
    else if (pick < 0.45) { if (await insist(ruth, "POST", `${on}/items`, () => ({ kind: "request", title: name, body: "Please.", requestId: key }))) taken.tasks.add(name); }
    else if (pick < 0.6) {
      const about = (await repo.listItems(org.id, first.id)).find((x) => x.kind === "request");
      if (about && await insist(ruth, "POST", `${on}/items/${about.id}/comments`, () => ({ body: name, requestId: key }))) taken.comments.add(name);
    } else {
      // An invoice made, issued, and paid, with the person opening Stripe's page more than once
      const made = await insist(op, "POST", `${on}/invoices`, () => ({ type: "progress", lines: [{ text: name, qty: 1, unitCents: 10_000 + i }], termsDays: 14, requestId: key }));
      if (!made?.id) continue;
      const id = made.id;
      const now = () => repo.getItem(org.id, first.id, id);
      while ((await now())?.status === "draft") if (!await insist(op, "POST", `${on}/invoices/${id}/issue`, async () => ({ version: must(await now()).version }))) break;
      for (let page = 0; page < 1 + Math.floor(next() * 2); page++) {
        const url = (await send(ruth, "POST", `${on}/invoices/${id}/pay`, {})).body.url;
        const way: Way = must((["card", "bank", "lost"] as const)[Math.floor(next() * 3)]), session = url?.split("/").at(-1);
        // Pressed twice: Stripe takes it once
        const went = session ? await Promise.all([site.money.finish(session, way), site.money.finish(session, way)]) : [];
        if (session && went.some(Boolean)) {
          if (way === "bank") await site.money.settle(session, true);
          paid.set(id, (paid.get(id) ?? 0) + must(site.money.payments.sessions.find((s) => s.id === session)).amountCents);
        }
      }
    }
    if (next() < 0.1) await site.advance("1h");
  }

  // The services are well again
  const injected = site.faults.injected.length;
  site.faults.set(CALM);
  for (const f of [...(await site.advance("6h")).failed]) found.push(`${f.pass} still fails: ${f.error.slice(0, 300)}`);
  const items = await repo.listItems(org.id, first.id), projects = await repo.listProjects(org.id);
  const once = (what: string, names: Set<string>, have: string[]) => { for (const n of new Set([...names, ...have.filter((h) => h.startsWith(`Thing ${seed}-`))])) { const k = have.filter((h) => h === n).length; if (k > 1 || (names.has(n) && !k)) found.push(`${what} "${n}" is there ${k} times`); } };
  once("project", taken.projects, projects.map((p) => p.name));
  once("request", taken.tasks, items.map((x) => x.title));
  once("comment", taken.comments, (await Promise.all(items.map((x) => repo.listComments(org.id, first.id, x.id)))).flat().map((c) => c.body));
  const numbers = items.filter((x) => x.kind === "invoice" && x.status !== "draft").map((x) => String(x.fields.number));
  if (new Set(numbers).size !== numbers.length) found.push(`invoice numbers repeat: ${numbers.join(", ")}`);
  for (const invoice of items.filter((x) => x.kind === "invoice")) {
    const recorded = items.filter((x) => x.kind === "payment" && x.fields.invoiceId === invoice.id).reduce((n, x) => n + Number(x.fields.amountCents), 0);
    if (recorded !== (paid.get(invoice.id) ?? 0)) found.push(`invoice ${String(invoice.fields.number)}: Stripe took ${paid.get(invoice.id) ?? 0} cents and 1NEON recorded ${recorded}`);
  }
  for (const page of ["/workspace", "/projects", "/members", "/calendar", "/activity", `/projects/${first.id}`]) {
    const r = await site.fetch(`/1NEON/api/t/${org.id}${page}`, { headers: { "x-1neon": "1", cookie: ruth } });
    if (!r.ok) found.push(`${page} answers ${r.status} after it all`);
  }
  crypto.getRandomValues = real;
  return { found: [...new Set(found)], faults: injected, count, paid: paid.size, taken: taken.projects.size + taken.tasks.size + taken.comments.size };
}


if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const { values } = parseArgs({ options: { seed: { type: "string", default: "1" }, rounds: { type: "string", default: "40" }, faults: { type: "string", default: FAULTS } } });
  const r = await sendAtOnce(Number(values.seed), Number(values.rounds), values.faults === "none" ? "" : values.faults);
  console.log(`seed ${values.seed}: ${r.count.requests} requests, ${r.faults} faults, ${r.count.unwell} answered with an error; ${r.taken} things made and ${r.paid} invoices paid`);
  for (const [route, n] of r.count.partly) console.log(`  kept part of a request that failed: ${route} (${n})`);
  for (const f of r.found) console.log(`  FOUND ${f}`);
  process.exit(r.found.length ? 1 : 0);
}
