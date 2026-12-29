// apps/api/src/cases/fresh.ts - Give a case an address and sign-up emails nobody on the table holds yet. An older copy
// under the plain name keeps its address and its people, and either one would stop the new copy from being made
import { slugify } from "@1neon/domain";
import { keys, type Repo } from "../store/repo.ts";
import type { Case } from "./schema.ts";


/** The first of "", "2", "3" and so on that nobody holds */
async function firstFree(name: (n: string) => string, held: (name: string) => Promise<unknown>) {
  for (let n = 1; ; n++) {
    const candidate = name(n === 1 ? "" : String(n));
    if (!(await held(candidate))) return candidate;
  }
}


export async function freshCase(c: Case, repo: Repo): Promise<Case> {
  const slugHeld = async (slug: string) => repo.table.get(keys.slug(slug).PK, "META");
  let text = JSON.stringify(c);
  // An existing account can't sign up again, so that person gets a numbered email wherever the case names them
  const signups = new Set(c.events.filter((e) => e.call?.path === "/auth/signup").map((e) => (e.call!.body as { email: string }).email));
  for (const email of signups) text = text.replaceAll(email, await firstFree((n) => email.replace("@", `${n && "."}${n}@`), (e) => repo.userIdForEmail(e)));
  const fresh = JSON.parse(text) as Case;

  for (const e of fresh.events) {
    if (e.call?.method !== "POST" || e.call.path !== "/orgs") continue;
    const body = e.call.body as { name: string; slug?: string };
    const base = body.slug ?? slugify(body.name);
    body.slug = await firstFree((n) => (n ? `${base.slice(0, 36).replace(/-+$/, "")}-${n}` : base), slugHeld);
  }
  return fresh;
}
