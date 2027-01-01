// apps/api/src/routes/trin.ts - Ask Trin about this organization's work. neon1 pays, and every limit is checked before any
// model call: questions per person per day, and the month's model spend across all organizations ($5 by default). Free
// organizations have smaller caps of their own, so sign-ups can't use up what clients rely on. Each question counts for the
// most it could cost until its answer says what it did, so questions asked at once can't pass a cap together. Logs carry
// counts and cost only, never what was asked or answered.


import { isOver, isProspect, stagesFor, type Project, TrinAsk, type TrinReply, workflowsOf } from "@1neon/domain";
import { HTTPException } from "hono/http-exception";
import { body, fail, need, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { seenText } from "../lib/seen-text.ts";
import { ownTurns, signTurn } from "../trin/turns.ts";
import { accountKind, cite, gather, leftOut, material, nudges, RULES, said, search, whole } from "../trin/trin.ts";


// Bedrock's list prices for each million tokens, in millionths of a dollar (us-east-1): what is sent, and what comes back
const QWEN = { input: 140_000, output: 1_200_000 }, NOVA_LITE = { input: 60_000, output: 240_000 };
// Titan's, which reads the pieces a question is searched against
const EMBED = 20_000;
// Qwen3 Next 80B unless the model is Nova Lite, by whatever region it is reached
const priceFor = (modelId: string) => (/nova-lite/.test(modelId) ? NOVA_LITE : QWEN);
const DAILY_PER_PERSON = 40;
// A month's totals go once the month is well over (the privacy page says about two months)
const MONTH_KEPT_DAYS = 62;
// A month, in millionths of a dollar: one free organization, and all free organizations together
const FREE_ORG = 100_000;
const FREE_ALL = 1_000_000;
// The most one question sends: ten pieces, up to 12 lines on what needs attention with the rules that apply, and the
// embedding (120 new pieces, and the how-to pieces the first time anyone asks)
const PIECES_CHARS = 10 * 1_800;
const ALONG_CHARS = 14_000;
const NEW_EMBED_CHARS = 120 * 1_600 + 110_000;
const ANSWER_TOKENS = 700;
// Bedrock's refusals from before a model runs, which cost nothing. Anything else, a timeout included, may be billed
const UNBILLED = new Set(["ThrottlingException", "ServiceQuotaExceededException", "ServiceUnavailableException", "ModelNotReadyException", "AccessDeniedException", "ResourceNotFoundException", "ValidationException"]);

/** What a question costs, in millionths of a dollar. An embedding token is about four characters */
function costOf(modelId: string, inputTokens: number, outputTokens: number, embedChars: number) {
  const price = priceFor(modelId);
  return Math.ceil((inputTokens * price.input + outputTokens * price.output + (embedChars / 4) * EMBED) / 1_000_000);
}

/** The most this question could cost: its text counted generously, at 3.5 characters a token */
function mostFor(modelId: string, ask: TrinAsk) {
  const chars = RULES.length + PIECES_CHARS + ALONG_CHARS + ask.history.reduce((n, h) => n + h.text.length, 0) + ask.question.length;
  return costOf(modelId, chars / 3.5, ANSWER_TOKENS, NEW_EMBED_CHARS + ask.question.length);
}


// The Trin route, which answers from the organization's records
export function trinRoutes(app: App, k: Kit) {
  const { d, repo } = k;

  /** Adds to counters. One that can't be saved is logged, never a reason to lose an answer that is already here */
  const add = async (keys: string[], n: number) => {
    for (const key of keys) await repo.table.increment("COUNTER", key, n).catch((e: Error) => { console.error(JSON.stringify({ level: "error", message: "trin count failed", error: e.name })); });
  };

  app.post("/t/:tid/trin", async (c) => {
    need(c, "read");
    if (!d.trin) fail(503, "trin_off", "Neo isn't available here.");
    const sent = await body(c, TrinAsk);
    const ask = { ...sent, question: seenText(sent.question).trim() };
    if (!ask.question) fail(400, "trin_empty", "Type a question first.");
    const { user } = who(c);
    const t = c.get("tenant");
    // A computer and the demo have no secret. Anywhere else, one that is missing leaves no earlier answer believed
    const key = d.cfg.sessionKey ?? d.cfg.originSecret ?? (d.cfg.env === "local" ? "local" : crypto.randomUUID());
    const asker = { key, tenantId: t.id, userId: user.id };
    const day = new Date().toISOString().slice(0, 10);
    const month = day.slice(0, 7);
    // The month first, so a question Trin can't take doesn't count against the person's day
    const ALL = "Neo has reached this month's limit and is back on the 1st.", FREE = "Neo has reached this month's limit for free accounts and is back on the 1st.";
    const caps = [
      { key: `TRIN#${month}`, cap: d.trin.monthlyUsd * 1_000_000, says: ALL },
      ...(isProspect(t) ? [{ key: `TRIN#${month}#free`, cap: FREE_ALL, says: FREE }, { key: `TRIN#${month}#${t.id}`, cap: FREE_ORG, says: FREE }] : []),
    ];
    const most = mostFor(d.trin.modelId, ask), held: string[] = [];
    const mine = `TRIN#${user.id}#${day}`;
    // Not counted, so not asked: what was already counted goes back
    const uncounted = async (e: Error) => {
      console.error(JSON.stringify({ level: "error", message: "trin count failed", error: e.name }));
      await add(held, -most);
      return fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
    };
    for (const { key, cap, says } of caps) {
      const used = await repo.table.increment("COUNTER", key, most, Math.floor(Date.now() / 1000) + MONTH_KEPT_DAYS * 86_400).catch(uncounted);
      held.push(key);
      if (used <= cap) continue;
      await add(held, -most);
      fail(429, "trin_month", says);
    }
    const asked = await repo.table.increment("COUNTER", mine, 1, Math.floor(Date.now() / 1000) + 3 * 86_400).catch(uncounted);
    if (asked > DAILY_PER_PERSON) {
      await add(held, -most);
      fail(429, "trin_daily", "That's a lot of questions for one day. Neo is back tomorrow.");
    }
    const started = Date.now();
    // What a question that fails has cost: nothing before a model is called, then what was embedded or, unless Bedrock turned
    // it away, all it could have been
    let calling = false, embedded = 0;
    try {
      // Work left open in a closed or ended project isn't stuck, in the list or in the pieces
      const over = (p: Project) => isOver(p, stagesFor(t, p));
      const { chunks, projects, items, all } = await gather(repo, t.id, t.slug, [...workflowsOf(t).flatMap((w) => w.stages), ...t.stages], over);
      calling = true;
      const { top, embedChars } = await search(repo, d.trin.model, t.id, chunks, ask);
      embedded = embedChars;
      const today = new Date().toLocaleDateString("en-CA", { timeZone: t.timeZone ?? "America/New_York" });
      const inView = ask.projectId ? projects.find((p) => p.id === ask.projectId) : undefined;
      const question = `${material(top, nudges(projects.filter((p) => !over(p)), items, today, t.timeZone), today)}\n\n${[accountKind(t), leftOut(all, ask.projectId)].filter(Boolean).join("\n\n")}\n\n${inView ? `Project in view: ${inView.key} ${said(inView.name).replace(/\s+/g, " ")}\n\n` : ""}Question: ${ask.question}`;
      const turns = await ownTurns(asker, ask.history);
      const r = await d.trin.model.answer(RULES, [...turns.map((h) => ({ role: h.role, text: seenText(h.text) })), { role: "user" as const, text: question }]);
      // The answer's real cost takes the place of the most it could have been
      const micros = costOf(d.trin.modelId, r.inputTokens, r.outputTokens, embedChars);
      await add(held.splice(0), micros - most);
      const text = seenText(r.text).trim();
      // Each [n] becomes a link to its piece; the cited pieces come back as the sources
      const { answer, sources } = cite(r.cut ? whole(text) : text, top, all.map((p) => p.key));
      console.log(JSON.stringify({ message: "trin", pieces: chunks.length, top: top.length, ms: Date.now() - started, micros }));
      const shown = answer || "I couldn't find anything on that yet.";
      const reply: TrinReply = { answer: shown, sig: await signTurn(asker, shown), sources };
      return c.json(reply);
    } catch (e) {
      if (e instanceof HTTPException) throw e;
      console.error(JSON.stringify({ level: "error", message: "trin failed", error: (e as Error).name }));
      // A question that got no answer doesn't count against the person. What it may have cost counts toward the month
      await add(held, (calling && !UNBILLED.has((e as Error).name) ? most : costOf(d.trin.modelId, 0, 0, embedded)) - most);
      await add([mine], -1);
      fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
    }
  });
}
