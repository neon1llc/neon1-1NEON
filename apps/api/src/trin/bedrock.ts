// apps/api/src/trin/bedrock.ts - Trin's models in production: a chat model (Qwen3 Next 80B on dev) through
// Bedrock's Converse API to answer, and Titan Text Embeddings V2 (256 numbers per piece) to search. Signed with the function's
// own role, which may call only these two (infra/modules/api, and the neon1-boundary-1neon ceiling). Imported
// only by the Lambda handler.


import { BedrockRuntimeClient, ConverseCommand, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { EMBED_CHARS, type TrinModel } from "./trin.ts";


// One question's model calls fit inside the API's 28 seconds: all the embedding, then the answer, retries included
const EMBED_MS = 8_000;
const ANSWER_MS = 17_000;


/** Bedrock calls bounded in time, a few embeddings at a time */
export function bedrockTrin(modelId: string, embedId: string, region = process.env.AWS_REGION ?? "us-east-1"): TrinModel {
  const client = new BedrockRuntimeClient({ region, maxAttempts: 2, requestHandler: { requestTimeout: 15_000, throwOnRequestTimeout: true } as never });
  const one = async (text: string, abortSignal: AbortSignal) => {
    const r = await client.send(new InvokeModelCommand({ modelId: embedId, contentType: "application/json", accept: "application/json", body: JSON.stringify({ inputText: text.slice(0, EMBED_CHARS), dimensions: 256, normalize: true }) }), { abortSignal });
    return (JSON.parse(new TextDecoder().decode(r.body)) as { embedding: number[] }).embedding;
  };
  return {
    async embed(texts) {
      const out: (number[] | undefined)[] = [];
      const until = AbortSignal.timeout(EMBED_MS);
      // Out of time, the pieces done so far are kept: thrown away, a long first question failed the same way every time
      for (let i = 0; i < texts.length && !until.aborted; i += 8) {
        const got = await Promise.allSettled(texts.slice(i, i + 8).map((t) => one(t, until)));
        if (i === 0 && got[0]?.status === "rejected") throw got[0].reason;
        out.push(...got.map((g) => (g.status === "fulfilled" ? g.value : undefined)));
      }
      return out;
    },
    async answer(system, messages) {
      const r = await client.send(new ConverseCommand({
        modelId,
        system: [{ text: system }],
        messages: messages.map((m) => ({ role: m.role, content: [{ text: m.text }] })),
        inferenceConfig: { maxTokens: 700, temperature: 0.3 },
      }), { abortSignal: AbortSignal.timeout(ANSWER_MS) });
      const text = r.output?.message?.content?.map((c) => c.text ?? "").join("") ?? "";
      return { text, inputTokens: r.usage?.inputTokens ?? 0, outputTokens: r.usage?.outputTokens ?? 0, cut: r.stopReason === "max_tokens" };
    },
  };
}
