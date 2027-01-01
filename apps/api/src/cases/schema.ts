// apps/api/src/cases/schema.ts - The shape of a case file (docs/cases/README.md): line 1 is the header,
// every later line one event in the engagement's activity log. The replayer and the gate both read
// through these, so a file that parses here is one the replayer can run.


import { z } from "zod";


/** A fixed fact from a real, published source; events cite it as `S1:3` */
const Source = z.object({
  id: z.string().regex(/^S\d+$/),
  url: z.string().url(),
  firm: z.string().min(2),
  firm_size: z.enum(["solo", "small", "mid", "large"]),
  kind: z.string().min(3),
  retrieved: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  facts: z.array(z.string().min(8).max(220)).min(4).max(10),
});

/** One person in the case. `access` null means they never sign in (another vendor, a landlord) */
const Person = z.object({
  key: z.string().regex(/^[a-z][a-z0-9]*$/),
  name: z.string().min(3),
  email: z.string().email(),
  access: z.enum(["admin", "editor", "viewer"]).nullable(),
  roles: z.array(z.string()),
  title: z.string().optional(),
  limits: z.string().optional(),
  super: z.boolean().optional(),
});

// A case file's first line: the case, its lane and tier, the organization and the cast
export const Header = z.object({
  case: z.string().regex(/^(BLK|CSW|WFA|CDA|MOD|NET|SEC|TSP)-E\d{2}$/),
  lane: z.enum(["blank", "custom_software", "workflow_automation", "cloud_devops_ai", "modernization", "network_systems", "security_readiness", "tech_support"]),
  tier: z.enum(["simple", "involved", "very involved", "chaos"]),
  workflow: z.string(),
  title: z.string().min(8).max(120),
  org: z.object({
    name: z.string().min(2),
    kind: z.enum(["client", "free", "prospect_to_client"]),
    size: z.string(),
    zone: z.string(),
  }),
  span: z.tuple([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  summary: z.string().min(40).max(700),
  sources: z.array(Source),
  cast: z.array(Person).min(2),
  // A worked example that may skip the source rules
  draft: z.boolean().optional(),
});
export type Header = z.infer<typeof Header>;

/** One audit or access event the call should write */
const Expected = z.object({ action: z.string().min(3).max(40), tier: z.enum(["audit", "access"]).default("audit") });

// Every later line: one event, who did it and when, with its source and the API call it expects
export const Event = z.object({
  seq: z.number().int().positive(),
  at: z.string().datetime(),
  actor: z.string(),
  src: z.string().regex(/^(S\d+:\d+|fill)$/),
  world: z.string().max(200).optional(),
  call: z.object({
    // JOB runs one scheduled pass (path names it: requests, reminders, overdue, nudges, dormant, quiet, signups)
    method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "JOB"]),
    path: z.string(),
    body: z.unknown().optional(),
    // Name for what this call returns, used later as {kind:name}
    bind: z.string().regex(/^[a-z]+:[a-z0-9-]+$/).optional(),
    // Where the ID is in the reply when it isn't `id` (a dotted path, e.g. "project.id")
    pick: z.string().optional(),
    // More names from the same reply, each with where it is (e.g. {"edition:agr": "edition"})
    binds: z.record(z.string().regex(/^[a-z]+:[a-z0-9-]+$/), z.string()).optional(),
    // The actor proves it's them first (passkey or emailed code), as approvals and signatures require
    confirm: z.boolean().optional(),
  }).nullable().optional(),
  expect: z.object({
    status: z.number().int(),
    events: z.array(Expected).default([]),
    // Cast keys who should get an email from this event
    notify: z.array(z.string()).optional(),
  }).optional(),
  fit: z.enum(["native", "workaround", "gap"]),
  gap: z.string().max(400).optional(),
  want: z.string().max(400).optional(),
});
export type Event = z.infer<typeof Event>;

// A loaded case and the file it came from
export interface Case { header: Header; events: Event[]; file: string }
