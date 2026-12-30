// apps/api/src/routes/trin.ts - Ask Trin about this organization's work. Capped twice before any model call:
// questions per person per day, and the month's estimated model spend across all organizations ($5 by default).
// Free organizations have smaller caps of their own, so sign-ups can't use up what clients rely on. Where the shared AI
// credit ledger is on (lib/credits.ts), the month's limits are the ledger's instead: each account's free allowance and the
// free pool, then its paid credit. Logs carry counts and cost only, never what was asked or answered.


import { isOver, isProspect, stagesFor, type Project, TrinAsk, type TrinReply, workflowsOf } from "@1neon/domain";
import { HTTPException } from "hono/http-exception";
import { body, fail, need, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { accountKind, cite, gather, leftOut, material, nudges, RULES, search, sha, whole } from "../trin/trin.ts";
import { EMBED_PER_MTOK, MODELS, typicalCost } from "@neon1llc/credits";
import { accountOf, creditOf, priced, refuse, tokensIn } from "../lib/credits.ts";
import { nowFor } from "../lib/http.ts";


// The credits package holds every price. Qwen3 Next 80B unless the model is Nova Lite, by whatever region it is reached
const priceFor = (modelId: string) => MODELS[/nova-lite/.test(modelId) ? "amazon.nova-lite-v1:0" : "qwen.qwen3-next-80b-a3b"] ?? fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
const DAILY_PER_PERSON = 40;
// A month, in millionths of a dollar: one free organization, and all free organizations together
const FREE_ORG = 100_000;
const FREE_ALL = 1_000_000;
// What a question is held for on the ledger: the most that is sent to the model (ten pieces, the history, the rules) and the
// most that is embedded (120 new pieces, and the how-to pieces the first time anyone asks), at the model's own prices
const PIECES_CHARS = 10 * 1_800;
// What goes along with the pieces: up to 12 lines on what needs attention, what isn't in this work, and which rules apply
const ALONG_CHARS = 14_000;
const NEW_EMBED_CHARS = 120 * 1_600 + 110_000;
const ANSWER_TOKENS = 700;
// Prices round up in parts, by up to a millionth of a dollar each
const ROUNDING_TOKENS = 20;
/** What an embedding token costs, in the answering model's input tokens */
const embedShare = (modelId: string) => EMBED_PER_MTOK / priceFor(modelId).inputPerMTok;
/** Embedding tokens as the same money in the answering model's input tokens */
const asInput = (modelId: string, tokens: number) => Math.ceil(tokens * embedShare(modelId));


// An answer lost on the way back is worked out again rather than kept, so its text is never stored. The question that was
// charged is answered again at no cost, this many times and for this long after the charge, and isn't counted toward the
// day again
const AGAIN_TIMES = 2;
const AGAIN_MS = 10 * 60 * 1000;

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
    // The hold's input tokens, which the charge stays within
    let heldTokens = 0;
    // What the question already cost, when it is sent again after its answer was charged and lost
    let paid: { micro: number; count: string } | undefined;
    // The ledger knows a request by what it asked, so an id sent again with other words is a new, charged question
    const requestId = ask.requestId && `${ask.requestId.slice(0, 40)}_${sha(JSON.stringify([ask.requestId, t.id, ask.projectId, ask.history, ask.question]))}`;
    if (ai) {
      if (!priced(d.trin.modelId)) fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
      heldTokens = tokensIn(RULES.length + PIECES_CHARS + ALONG_CHARS + ask.history.reduce((n, h) => n + h.text.length, 0) + ask.question.length) + asInput(d.trin.modelId, (NEW_EMBED_CHARS + ask.question.length) / 4);
      const r = await ai.ledger.reserve({
        accountId: accountOf(c),
        feature: "trin",
        model: d.trin.modelId,
        inputTokens: heldTokens,
        maxOutputTokens: ANSWER_TOKENS,
        ...(requestId ? { requestId } : {}),
      });
      if (r.ok) held = r.reservationId;
      else {
        // The ledger refuses a question it already holds or has charged; its own entries say which, and hold no text
        const charges = r.reason === "duplicate" && requestId ? (await ai.ledger.history(accountOf(c))).filter((e) => e.kind === "usage" && e.ref?.feature === "trin" && e.ref.gen === `${requestId}~${accountOf(c)}`) : [];
        if (!charges.length) refuse(r, "trin");
        const at = Math.max(...charges.map((e) => Date.parse(e.at)));
        const count = `TRINAGAIN#${accountOf(c)}#${requestId}`;
        const spent = () => fail(409, "trin_spent", "That question was already answered. Asking it again is charged as a new one.");
        if (Date.now() - at > AGAIN_MS) spent();
        if ((await repo.table.increment("COUNTER", count, 1, Math.floor((at + AGAIN_MS) / 1000) + 60)) > AGAIN_TIMES) {
          // Refused, so it isn't one of the tries
          await repo.table.increment("COUNTER", count, -1).catch(() => undefined);
          spent();
        }
        paid = { micro: -charges.reduce((n, e) => n + e.micro, 0), count };
      }
    }
    const mine = `TRIN#${user.id}#${day}`;
    const asked = paid ? 0 : await repo.table.increment("COUNTER", mine, 1, Math.floor(Date.now() / 1000) + 3 * 86_400).catch(async (e: Error) => {
      // Not counted, so not asked: the hold goes back, or the same question would read as still being answered
      console.error(JSON.stringify({ level: "error", message: "trin day count failed", error: e.name }));
      if (ai && held) await ai.ledger.release({ reservationId: held }).catch(() => undefined);
      return fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
    });
    if (asked > DAILY_PER_PERSON) {
      if (ai && held) await ai.ledger.release({ reservationId: held }).catch(() => undefined);
      fail(429, "trin_daily", "That's a lot of questions for one day. Neo is back tomorrow.");
    }
    const started = Date.now();
    try {
      // Work left open in a closed or ended project isn't stuck, in the list or in the pieces
      const over = (p: Project) => isOver(p, stagesFor(t, p));
      const { chunks, projects, items, all } = await gather(repo, t.id, t.slug, [...workflowsOf(t).flatMap((w) => w.stages), ...t.stages], over);
      const { top, embedChars } = await search(repo, d.trin.model, t.id, chunks, ask);
      const today = new Date().toLocaleDateString("en-CA", { timeZone: t.timeZone ?? "America/New_York" });
      const inView = ask.projectId ? projects.find((p) => p.id === ask.projectId) : undefined;
      const question = `${material(top, nudges(projects.filter((p) => !over(p)), items, today, t.timeZone), today)}\n\n${[accountKind(t), leftOut(all, ask.projectId)].filter(Boolean).join("\n\n")}\n\n${inView ? `Project in view: ${inView.key} ${inView.name}\n\n` : ""}Question: ${ask.question}`;
      const r = await d.trin.model.answer(RULES, [...ask.history.map((h) => ({ role: h.role, text: h.text })), { role: "user" as const, text: question }]);
      // Millionths of a dollar. An embedding token is about four characters
      const price = priceFor(d.trin.modelId);
      const micros = Math.ceil((r.inputTokens * price.inputPerMTok + r.outputTokens * price.outputPerMTok + (embedChars / 4) * EMBED_PER_MTOK) / 1_000_000);
      for (const key of [`TRIN#${month}`, ...free.map((f) => f.key)]) {
        // The answer is already here: a count that can't be saved is logged, never a reason to throw it away
        await repo.table.increment("COUNTER", key, micros).catch((e: Error) => { console.error(JSON.stringify({ level: "error", message: "trin month count failed", error: e.name })); });
      }
      // Each [n] becomes a link to its piece; the cited pieces come back as the sources
      const { answer, sources } = cite(r.cut ? whole(r.text.trim()) : r.text.trim(), top, all.map((p) => p.key));
      console.log(JSON.stringify({ message: "trin", pieces: chunks.length, top: top.length, ms: Date.now() - started, micros }));
      // What it really used is charged, free credit first; a ledger that can't record it is logged, never shown as a failed answer
      let cost: TrinReply["cost"];
      if (ai && held) {
        const hold = held;
        // Never more than was held. Text that takes more tokens than the hold allows for (not in Latin letters) can use more
        const embedTokens = Math.min(Math.ceil(embedChars / 4), Math.floor(heldTokens / embedShare(d.trin.modelId)));
        const usage = { inputTokens: Math.min(r.inputTokens, Math.max(0, heldTokens - asInput(d.trin.modelId, embedTokens) - ROUNDING_TOKENS)), outputTokens: Math.min(r.outputTokens, ANSWER_TOKENS), embedTokens };
        if (usage.inputTokens < r.inputTokens || usage.outputTokens < r.outputTokens) console.log(JSON.stringify({ level: "warn", message: "trin used more than was held", input: r.inputTokens, output: r.outputTokens, held: heldTokens }));
        try {
          // A second try first: settling is recorded once per hold, however often it is asked
          const settle = () => ai.ledger.settle({ reservationId: hold, usage });
          const s = await settle().catch(settle);
          held = undefined;
          cost = { micro: s.chargedMicros, leftMicro: s.balanceMicros };
        } catch (settleError) {
          console.error(JSON.stringify({ level: "error", message: "trin settle failed", error: (settleError as Error).name }));
          // Nothing waits on the hold any more, so asking again isn't refused as still being answered
          await ai.ledger.release({ reservationId: hold }).catch(() => undefined);
        }
      } else if (ai && paid) {
        // A balance that can't be read is left out, never a reason to lose the answer again
        const left = await ai.ledger.balance(accountOf(c)).catch(() => undefined);
        cost = left && { micro: paid.micro, leftMicro: left.available };
      }
      const reply: TrinReply = { answer: answer || "I couldn't find anything on that yet.", sources, cost };
      return c.json(reply);
    } catch (e) {
      if (e instanceof HTTPException) throw e;
      console.error(JSON.stringify({ level: "error", message: "trin failed", error: (e as Error).name }));
      // A question that got no answer doesn't count, and its hold goes back
      if (ai && held) await ai.ledger.release({ reservationId: held }).catch(() => undefined);
      await repo.table.increment("COUNTER", paid ? paid.count : mine, -1).catch(() => undefined);
      fail(503, "trin_unavailable", "Neo couldn't answer. Try again.");
    }
  });
}
