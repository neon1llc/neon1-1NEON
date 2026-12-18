import { z } from "zod";

const source = z.object({ id: z.string(), url: z.string().url(), firm: z.string(), firm_size: z.string(), kind: z.string(), retrieved: z.string(), facts: z.array(z.string()).min(4).max(10) });
const castMember = z.object({ key: z.string(), name: z.string(), email: z.string().email(), access: z.enum(["admin", "editor", "viewer"]).nullable(), roles: z.array(z.string()), limits: z.string().optional(), super: z.boolean().optional() });
export const Header = z.object({ case: z.string().regex(/^[A-Z]{3}-E\d{2}$/), lane: z.string(), tier: z.enum(["simple", "involved", "very involved", "chaos"]), workflow: z.string(), title: z.string(), org: z.object({ name: z.string(), kind: z.enum(["client", "free", "prospect_to_client"]), size: z.string(), zone: z.string() }), span: z.tuple([z.string(), z.string()]), summary: z.string().max(500), sources: z.array(source), cast: z.array(castMember), draft: z.boolean().optional() });
const expected = z.object({ status: z.number(), events: z.array(z.object({ action: z.string(), tier: z.enum(["audit", "access"]).optional() })).default([]), notify: z.array(z.string()).optional() });
export const Event = z.object({ seq: z.number().int().positive(), at: z.string().datetime(), actor: z.string(), src: z.string().optional(), world: z.string().max(200).optional(), call: z.object({ method: z.string(), path: z.string(), body: z.unknown().optional(), bind: z.string().optional() }).nullable().optional(), expect: expected.optional(), fit: z.enum(["native", "workaround", "gap"]), gap: z.string().optional(), want: z.string().optional() });
export type CaseHeader = z.infer<typeof Header>;
export type CaseEvent = z.infer<typeof Event>;
