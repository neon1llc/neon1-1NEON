// apps/api/src/lib/clients.ts - A client's own people: who counts as theirs, and who is asked to pay.


import { askedToPay, isOwnOrg, type Member, type Project, type Tenant } from "@1neon/domain";
import type { Config } from "../config.ts";
import type { Repo } from "../store/repo.ts";
import { offNow } from "./off.ts";


/** The client's own joined members, never neon1 (in neon1's own organization, which is its own client, everyone) */
export async function clientMembers(repo: Repo, cfg: Pick<Config, "operatorEmails">, t: Pick<Tenant, "id" | "slug">, all?: Member[]): Promise<Member[]> {
  const own = isOwnOrg(t.slug);
  return (all ?? (await repo.listMembers(t.id))).filter((m) => m.status === "joined" && (own || !cfg.operatorEmails.includes(m.email.toLowerCase())));
}

/** Who is asked to pay each of a client's projects (askedToPay), reading its people and billing details once. Someone turned off isn't asked. `all`: the members, when already read */
export async function payers(repo: Repo, cfg: Pick<Config, "operatorEmails">, t: Pick<Tenant, "id" | "slug">, all?: Member[]): Promise<(p: Pick<Project, "people">) => Member | undefined> {
  const [members, bill] = await Promise.all([clientMembers(repo, cfg, t, all), repo.getBillDetails(t.id)]);
  const here = members.filter((m) => !offNow(m.off));
  return (p) => askedToPay(here, p.people, bill);
}


/** Is this person an admin of the client right now: joined, and not turned off? Who may save its card or bank account */
export async function adminNow(repo: Repo, cfg: Pick<Config, "operatorEmails">, t: Pick<Tenant, "id" | "slug">, userId: string): Promise<boolean> {
  return (await clientMembers(repo, cfg, t)).some((m) => m.userId === userId && m.access === "admin" && !offNow(m.off));
}
