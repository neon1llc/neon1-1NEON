// apps/api/src/routes/trin.ts - Ask Trin about this organization's work. Capped twice before any model call:
// questions per person per day, and the month's estimated model spend across all organizations ($5 by default).
// Free organizations have smaller caps of their own, so sign-ups can't use up what clients rely on. Where the shared AI
// credit ledger is on (lib/credits.ts), the month's limits are the ledger's instead: each account's free allowance and the
// free pool, then its paid credit. Logs carry counts and cost only, never what was asked or answered.


import { isProspect, TrinAsk, type TrinReply, workflowsOf } from "@1neon/domain";
import { HTTPException } from "hono/http-exception";
import { body, fail, need, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { cite, gather, material, nudges, RULES, search } from "../trin/trin.ts";
import { EMBED_PER_MTOK, MODELS, typicalCost } from "@neon1llc/credits";
import { accountOf, creditOf, priced, refuse, tokensIn } from "../lib/credits.ts";
import { nowFor } from "../lib/http.ts";


// Prices in dollars per million tokens (AWS Price List, us-east-1, 2026-11-26): the answering model in and out, and
// Titan V2 embeddings (about four characters a token). Qwen3 Next 80B unless the model is Nova Lite
const priceFor = (modelId: string) => (/nova-lite/.test(modelId) ? { input: 0.06, output: 0.24, embed: 0.02 } : { input: 0.14, output: 1.2, embed: 0.02 });
const DAILY_PER_PERSON = 40;
// A month, in millionths of a dollar: one free organization, and all free organizations together
const FREE_ORG = 100_000;
const FREE_ALL = 1_000_000;
// What a question is held for on the ledger: the most that is sent to the model (ten pieces, the history, the rules) and the
// most that is embedded (120 new pieces, and the how-to pieces the first time anyone asks), at the model's own prices
const PIECES_CHARS = 10 * 1_800;
const NEW_EMBED_CHARS = 120 * 1_200 + 100_000;
const ANSWER_TOKENS = 700;


// How long an answer is kept for a retry of its question
const REPLY_SECONDS = 600;

// The Trin route, which answers from the organization's records
export function trinRoutes(app: App, k: Kit) {
  const { d, repo } = k;

  // The signed-in person's AI credit: what is left, what is free this month, and where to add more. 404 where credit is off
  app.get("/me/ai-credit", async (c) => {
    if (!d.credits) fail(404, "not_found", "Not found.");
    const credit = await creditOf(d.credits, accountOf(c), nowFor(c));
    return c.json({ ...credit, ...(d.trin && priced(d.trin.modelId) ? { typicalMicro: typicalCost("trin", d.trin.modelId) } : {}) });
  });

  app.post("/t/:tid/trin", async (c) => {
    need(c, "read");
    if (!d.trin) fail(503, "trin_off", "Neo isn't available here.");
    const ask = await body(c, TrinAsk);
    const { user } = who(c);
    const t = c.get("tenant");
    const day = new Date().toISOString().slice(0, 10);
    const month = day.slice(0, 7);
    const ai = d.credits;
    // A question sent again, after a lost response, gets the answer it was already charged for
    const kept = ai && ask.requestId ? { PK: `TRINREPLY#${accountOf(c)}`, SK: ask.requestId } : undefined;
    if (kept) {
      const row = await repo.table.get(kept.PK, kept.SK);
      if (row) return c.json(row.reply as TrinReply);
    }
    // The month's limit first, so a question Trin can't take doesn't count against the person's day
    if (!ai && Number((await repo.table.get("COUNTER", `TRIN#${month}`))?.n ?? 0) >= d.trin.monthlyUsd * 1_000_000) {
      fail(429, "trin_month", "Neo has reached this month's limit and is back on the 1st.");
    }
    // What a free organization's questions also count against
    const free = !ai && isProspect(t) ? [{ key: `TRIN#${month}#free`, cap: FREE_ALL }, { key: `TRIN#${month}#${t.id}`, cap: FREE_ORG }] : [];
    for (const f of free) {
      if (Number((await repo.table.get("COUNTER", f.key))?.n ?? 0) >= f.cap) fail(429, "trin_month", "Neo has reached this month's limit for free accounts and is back on the 1st.");
    }
    // The ledger's refusal also comes before the day's count. The embedding is held as the same money in the answering model's
    // input tokens (Titan costs $0.02 a million, Qwen3 Next $0.14), since a hold has one price
    let held: string | undefined;
    if (ai) {
      if (!priced(d.trin.modelId)) fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
      const r = await ai.ledger.reserve({
        accountId: accountOf(c),
        feature: "trin",
        model: d.trin.modelId,
        inputTokens: tokensIn(RULES.length + PIECES_CHARS + ask.history.reduce((n, h) => n + h.text.length, 0) + ask.question.length) + Math.ceil(((NEW_EMBED_CHARS + ask.question.length) / 4) * (EMBED_PER_MTOK / MODELS[d.trin.modelId]!.inputPerMTok)),
        maxOutputTokens: ANSWER_TOKENS,
        ...(ask.requestId ? { requestId: ask.requestId } : {}),
      });
      if (!r.ok) refuse(r, "trin");
      held = r.reservationId;
    }
    const mine = `TRIN#${user.id}#${day}`;
    if ((await repo.table.increment("COUNTER", mine, 1, Math.floor(Date.now() / 1000) + 3 * 86_400)) > DAILY_PER_PERSON) {
      if (ai && held) await ai.ledger.release({ reservationId: held }).catch(() => undefined);
      fail(429, "trin_daily", "That's a lot of questions for one day. Neo is back tomorrow.");
    }
    const started = Date.now();
    try {
      const { chunks, projects, items } = await gather(repo, t.id, t.slug, [...workflowsOf(t).flatMap((w) => w.stages), ...t.stages]);
      const { top, embedChars } = await search(repo, d.trin.model, t.id, chunks, ask);
      const today = new Date().toLocaleDateString("en-CA", { timeZone: t.timeZone ?? "America/New_York" });
      const inView = ask.projectId ? projects.find((p) => p.id === ask.projectId) : undefined;
      const question = `${material(top, nudges(projects, items, today), today)}\n\n${inView ? `Project in view: ${inView.key} ${inView.name}\n\n` : ""}Question: ${ask.question}`;
      const r = await d.trin.model.answer(RULES, [...ask.history.map((h) => ({ role: h.role, text: h.text })), { role: "user" as const, text: question }]);
      // Millionths of a dollar: tokens times dollars per million tokens
      const price = priceFor(d.trin.modelId);
      const micros = Math.ceil(r.inputTokens * price.input + r.outputTokens * price.output + (embedChars / 4) * price.embed);
      for (const key of [`TRIN#${month}`, ...free.map((f) => f.key)]) await repo.table.increment("COUNTER", key, micros);
      // Each [n] becomes a link to its piece; the cited pieces come back as the sources
      const { answer, sources } = cite(r.text.trim(), top);
      console.log(JSON.stringify({ message: "trin", pieces: chunks.length, top: top.length, ms: Date.now() - started, micros }));
      // What it really used is charged, free credit first; a ledger that can't record it is logged, never shown as a failed answer
      let cost: TrinReply["cost"];
      if (ai && held) {
        try {
          const s = await ai.ledger.settle({ reservationId: held, usage: { inputTokens: r.inputTokens, outputTokens: r.outputTokens, embedTokens: Math.ceil(embedChars / 4) } });
          held = undefined;
          cost = { micro: s.chargedMicros, leftMicro: s.balanceMicros };
        } catch (settleError) {
          console.error(JSON.stringify({ level: "error", message: "trin settle failed", error: (settleError as Error).name }));
        }
      }
      const reply: TrinReply = { answer: answer || "I couldn't find anything on that yet.", sources, cost };
      if (kept) await repo.table.write([{ put: { ...kept, reply, ttl: Math.floor(Date.now() / 1000) + REPLY_SECONDS }, guard: { always: true } }]).catch(() => undefined);
      return c.json(reply);
    } catch (e) {
      if (e instanceof HTTPException) throw e;
      console.error(JSON.stringify({ level: "error", message: "trin failed", error: (e as Error).name }));
      // A question that got no answer doesn't count, and its hold goes back
      if (ai && held) await ai.ledger.release({ reservationId: held }).catch(() => undefined);
      await repo.table.increment("COUNTER", mine, -1).catch(() => undefined);
      fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
    }
  });
}
