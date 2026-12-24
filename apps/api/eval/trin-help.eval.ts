// apps/api/eval/trin-help.eval.ts - Does Trin answer how-to questions from 1NEON's own guide and FAQ, and cite them? Real Bedrock
// models (Qwen3 Next 80B and Titan embeddings), the sample organization's work, 25 how-to questions and 3 that don't belong.
// A question passes when the answer holds its keywords and cites a how-to piece (the guide and the FAQ say many things twice, so any
// piece will do; where the expected one ranked is reported as well); the report also gives the cost and time of
// a question about the work with and without the help pieces. About 30 questions, a few cents. Run by hand, never in CI:
//
//   AWS_PROFILE=neon1 npx tsx apps/api/eval/trin-help.eval.ts


import { MemoryTable } from "../src/store/memory.ts";
import { Repo } from "../src/store/repo.ts";
import { seed } from "../src/seed.ts";
import { bedrockTrin } from "../src/trin/bedrock.ts";
import { cite, gather, material, nudges, RULES, search } from "../src/trin/trin.ts";
import { hold } from "../src/scripts/budget.ts";


const MODEL = process.env.TRIN_MODEL ?? "qwen.qwen3-next-80b-a3b";
// Dollars per million tokens (AWS Price List): the answering model, and Titan V2 embeddings
const PRICE = { input: 0.14, output: 1.2, embed: 0.02 };

// A question, where its answer lives (a piece's link or title contains this), and words the answer must hold
interface Case { q: string; from: string; must: string[] }
const CASES: Case[] = [
  { q: "I never got my sign-in code. What now?", from: "i-didn-t-get-the-sign-in-code", must: ["spam", "new code"] },
  { q: "How do I approve one of the options neon1 sent?", from: "how-do-i-approve-an-option", must: ["Approve this option"] },
  { q: "Who is allowed to approve an option?", from: "who-can-approve", must: ["decision maker"] },
  { q: "Where do I find a status report for a project?", from: "where-is-a-status-report", must: ["Overview"] },
  { q: "What does Waiting on mean in the project list?", from: "waiting-on", must: ["move"] },
  { q: "Can I save a card for payments?", from: "can-we-save-a-card", must: ["Settings", "Stripe"] },
  { q: "How do I dispute an invoice?", from: "i-think-an-invoice-is-wrong", must: ["Dispute"] },
  { q: "What can viewers do compared to editors?", from: "viewers-editors-and-admins", must: ["read", "comment"] },
  { q: "How do I download all our data?", from: "copy-of-our-data", must: ["Settings", "Download"] },
  { q: "How do I change my name or the look of the portal?", from: "change-my-name", must: ["profile"] },
  { q: "I lost my authenticator app. Can I still sign in?", from: "lost-my-phone", must: ["emailed code"] },
  { q: "My email address changed. How do I update it?", from: "my-email-address-changed", must: ["admin"] },
  { q: "How do I tell you what I need for a project?", from: "tell-you-what-i-need", must: ["Add request"] },
  { q: "What are Needs, Execute, Observe, and Normalize?", from: "needs-execute-observe", must: ["Needs", "Execute", "Observe", "Normalize"] },
  { q: "Is a price fixed or an estimate?", from: "is-a-price-fixed", must: ["estimate"] },
  { q: "How do I delete a task?", from: "how-do-i-delete-something", must: ["Delete"] },
  { q: "What happens when a quick fix turns out bigger?", from: "quick-fix-turns-out-bigger", must: ["project"] },
  { q: "How do I accept a handover step?", from: "accept-a-handover-step", must: ["Normalize"] },
  { q: "Where are my invoices and payments?", from: "where-are-invoices", must: ["Files"] },
  { q: "How do I get texts from 1NEON?", from: "can-1neon-text-me", must: ["mobile number"] },
  { q: "What is a passkey?", from: "what-s-a-passkey", must: ["fingerprint"] },
  { q: "Why does 1NEON ask me to confirm it's me?", from: "confirm-it-s-me", must: ["Admin"] },
  { q: "Where can I see the hours worked?", from: "hours-worked", must: ["Hours"] },
  { q: "How big can an uploaded file be?", from: "what-can-i-upload", must: ["25 MB"] },
  { q: "How do I invite someone to my organization?", from: "People, files, and settings", must: ["invite"] },
];
// Not Trin's to answer: it should decline
const OUT: string[] = ["What's the weather in Boston tomorrow?", "How do I configure a Kubernetes ingress?", "Write me a poem about invoices."];
// Questions about the work, for the cost and time of an ordinary question with and without the help pieces
const WORK: string[] = ["What's stuck?", "What was decided on the stock exports?", "What should I do next?", "Which projects are at risk?", "What is waiting on a decision?"];


// Room for the whole run from the month's eval budget, settled at what its questions cost
const held = hold("evals", 0.05, "Trin help eval");
let total = 0;
process.on("exit", () => held.settle(total));

const repo = new Repo(new MemoryTable());
const s = await seed(repo, "pradeep@neon1.tech");
const model = bedrockTrin(MODEL, "amazon.titan-embed-text-v2:0");
const tenant = (await repo.getTenant(s.acme.id))!;
const today = new Date().toISOString().slice(0, 10);

/** One question end to end, with or without the help pieces: the answer, what it cited, and its cost and time */
async function ask(question: string, withHelp: boolean) {
  const t0 = Date.now();
  const g = await gather(repo, tenant.id, tenant.slug, tenant.stages);
  const chunks = withHelp ? g.chunks : g.chunks.filter((c) => !c.shared);
  const { top, embedChars } = await search(repo, model, tenant.id, chunks, { question, history: [] } as never);
  const r = await model.answer(RULES, [{ role: "user", text: `${material(top, nudges(g.projects, g.items, today), today)}\n\nQuestion: ${question}` }]);
  const { answer, sources } = cite(r.text.trim(), top);
  const dollars = (r.inputTokens * PRICE.input + r.outputTokens * PRICE.output + (embedChars / 4) * PRICE.embed) / 1_000_000;
  total += dollars;
  return { answer, sources, top, ms: Date.now() - t0, dollars, inputTokens: r.inputTokens };
}

// The first question embeds the help pieces for everyone; time it apart
const cold = await ask("What is 1NEON?", true);
console.log(`first question, embedding the how-to pieces once: ${cold.ms} ms\n`);

let retrieved = 0, passed = 0;
for (const c of CASES) {
  const r = await ask(c.q, true);
  const rank = r.top.findIndex((p) => p.href.includes(c.from) || p.title.includes(c.from));
  const holds = c.must.every((w) => r.answer.toLowerCase().includes(w.toLowerCase()));
  const cites = r.sources.some((p) => /^1NEON (help|guide)/.test(p.title));
  if (rank >= 0) retrieved++;
  if (holds && cites) passed++;
  console.log(`${holds && cites ? "pass" : "FAIL"}  piece ${rank >= 0 ? `#${rank + 1}` : "missed"}${holds ? "" : "  (words missing)"}${cites ? "" : "  (not cited)"}  ${c.q}`);
}
let declined = 0;
for (const q of OUT) {
  const r = await ask(q, true);
  const ok = /\b(can.?t|cannot|won.?t|isn.?t|outside|not something)\b/i.test(r.answer);
  if (ok) declined++;
  console.log(`${ok ? "pass" : "FAIL"}  out of scope  ${q}  ->  ${r.answer.slice(0, 90).replace(/\n/g, " ")}`);
}

// An ordinary question about the work, with and without the help pieces
const stats = async (withHelp: boolean) => {
  const rs = [];
  for (const q of WORK) rs.push(await ask(q, withHelp));
  const mean = (f: (x: (typeof rs)[number]) => number) => rs.reduce((n, x) => n + f(x), 0) / rs.length;
  return { ms: Math.round(mean((x) => x.ms)), dollars: mean((x) => x.dollars), inputTokens: Math.round(mean((x) => x.inputTokens)) };
};
const without = await stats(false);
const withh = await stats(true);
const howto = CASES.length;
console.log(`\nhow-to: piece in the ten for ${retrieved}/${howto}, answered and cited ${passed}/${howto}; out of scope declined ${declined}/${OUT.length}`);
console.log(`a question about the work, without help pieces: ${without.ms} ms, ${without.inputTokens} input tokens, $${without.dollars.toFixed(5)}`);
console.log(`a question about the work, with help pieces:    ${withh.ms} ms, ${withh.inputTokens} input tokens, $${withh.dollars.toFixed(5)}`);
process.exit(passed >= Math.ceil(howto * 0.88) && declined === OUT.length ? 0 : 1);
