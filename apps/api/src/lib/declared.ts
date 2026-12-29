// apps/api/src/lib/declared.ts - Nothing is open by default: a route with no line in lib/allowed.ts stops the API from
// starting, and the line is enforced before the route's own code runs.


import type { Context, MiddlewareHandler } from "hono";
import { allowedOn, type Allowed } from "./allowed.ts";
import { fail, need, who, type Env } from "./http.ts";
import type { App } from "./kit.ts";


// Turn away whoever the line doesn't let in. A route needing a sign-in but registered ahead of it has no caller to
// check, so it fails for everyone rather than letting anyone through
function admit(c: Context<Env>, allowed: Allowed) {
  if (allowed === "anyone") return;
  const { actor } = who(c);
  const admin = c.get("access") === "admin";
  switch (allowed) {
    case "self": return;
    case "admin": return void (actor.operator || admin || fail(403, "forbidden", "Your access level doesn't allow that."));
    case "client_admin": return void ((admin && !actor.operator) || fail(403, "admin_only", "Only an admin of your organization can do that."));
    case "neon1": return void (actor.operator || fail(403, "neon1_only", "Only neon1 can do that."));
    case "neon1_page":
      if (actor.operator) return;
      c.set("hidden", true);
      return fail(404, "not_found", "That doesn't exist.");
    default: need(c, allowed);
  }
}


const VERBS = new Set(["get", "post", "put", "patch", "delete"]);

/** The app every route is registered on: each needs its line in ROUTES, which is enforced ahead of its own code */
export function declared(app: App): App {
  const guard = (method: string, path: string): MiddlewareHandler<Env> => {
    const allowed = allowedOn(`${method} ${path}`);
    if (!allowed) throw new Error(`${method} ${path} doesn't say who may use it. Add it to lib/allowed.ts.`);
    return async (c, next) => { admit(c, allowed); await next(); };
  };
  type Register = (first: string | string[], ...rest: unknown[]) => unknown;
  return new Proxy(app, {
    get(target, name) {
      const value = Reflect.get(target, name, target) as unknown;
      if (typeof value !== "function") return value;
      const add = value.bind(target) as Register;
      if (VERBS.has(String(name))) return (path: string, ...handlers: unknown[]) => add(path, guard(String(name).toUpperCase(), path), ...handlers);
      if (name === "on") return (methods: string | string[], path: string, ...handlers: unknown[]) => {
        for (const m of [methods].flat()) (add as (m: string, p: string, ...h: unknown[]) => unknown)(m, path, guard(m, path), ...handlers);
      };
      // These add routes this table couldn't see
      if (name === "all" || name === "route" || name === "mount") return () => { throw new Error(`Register routes one method at a time, not with app.${String(name)}.`); };
      return add;
    },
  });
}
