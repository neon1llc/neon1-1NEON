// apps/api/src/routes/orgs.ts - Operator routes outside any one organization: creating an
// organization, and the read-only All clients view.


import { checkFace } from "../lib/vet.ts";
import { CreateTenantInput, DEFAULT_STAGES, can, formatClientId, isOwnOrg, isProspect, newId, slugify, type Tenant, flowOf, placeIn } from "@1neon/domain";
import { body, check, fail, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { once } from "../lib/once.ts";
import { replayExempt } from "../replay.ts";
import { ConflictError } from "../store/types.ts";
import { testUntilFrom } from "../lib/time.ts";


// Organization creation and neon1's view of every project
export function orgRoutes(app: App, k: Kit) {
  const { repo, d } = k;

  // Create an organization with the default stages and the next client ID
  app.post("/orgs", async (c) => {
    const { actor, user } = who(c);
    check(can(actor, "manage_orgs", undefined));
    const input = await body(c, CreateTenantInput);
    const made = await once(repo, "ORGS", user.id, input.requestId, async (id) => repo.getTenant(id), async (claim) => {
    const slug = input.slug ?? slugify(input.name);
    if (input.test && isOwnOrg(slug)) fail(409, "own_org", "neon1's own organization can't be a test organization.");
    input.place = await checkFace(d.vetting, input.place, input.link);
    // The form asks for a name alone, so a clash is said about the name. Looked up first, so a refused try keeps no client number
    const taken = () => fail(409, "slug_taken", input.slug ? `The address "${slug}" is taken. Choose another.` : `Another organization already uses the address "${slug}". Use a different name.`);
    if (await repo.tenantIdForSlug(slug)) taken();
    const n = await repo.nextClientNumber();
    const t = now();
    const tenant: Tenant = {
      id: newId("t"),
      slug,
      clientId: formatClientId(n),
      name: input.name,
      ...(input.test ? { test: true, tags: ["test"] } : {}),
      ...(input.test && process.env.MACHINE_SIGNIN === "1" && await replayExempt(k, c, { test: true }) ? { testUntil: testUntilFrom(t) } : {}),
      ...(input.place ? { place: input.place } : {}),
      ...(input.link ? { link: input.link } : {}),
      status: "active",
      stages: DEFAULT_STAGES,
      version: 1,
      createdAt: t,
      updatedAt: t,
      updatedBy: user.id,
    };
    try {
      await repo.table.write([...repo.newTenantOps(tenant), ...claim(tenant.id)]);
    } catch (e) {
      if (e instanceof ConflictError) taken();
      throw e;
    }
    await repo.table.write([repo.auditOp({ tenantId: tenant.id, actorId: user.id, action: "org.created", target: tenant.id, summary: `Created ${tenant.name} (${tenant.clientId})` })]);
    return tenant;
    });
    return c.json(made, 201);
  });

  // All clients: every active project across organizations, read only
  app.get("/all/projects", async (c) => {
    check(can(who(c).actor, "read", undefined, "all"));
    // Clients only: prospects that signed themselves up are on the Prospects page instead
    const [tenants, projects] = await Promise.all([repo.listTenants().then((ts) => ts.filter((t) => !isProspect(t) && (!t.test || c.req.query("test") === "1") && !t.neon1Out)), repo.listAllProjects()]);
    const byId = new Map(tenants.map((t) => [t.id, t]));
    return c.json({
      // Every client's work on neon1's own lanes: a project sits in the lane for the step its own lane stands
      // for (or its phase), so nothing a client renames, hides, or adds changes this view. `flowName` and
      // `lane` say what the client calls them
      orgs: tenants.map((t) => ({ id: t.id, slug: t.slug, name: t.name, clientId: t.clientId, stages: DEFAULT_STAGES, ...(t.test ? { test: true } : {}), ...(t.standing ? { showcase: true } : {}) })),
      projects: projects.filter((p) => byId.get(p.tenantId)?.status === "active" && !p.archived).map((p) => {
        const flow = flowOf(byId.get(p.tenantId)!, p);
        const own = flow.stages.find((s) => s.id === p.stageId);
        return { ...p, stageId: placeIn(DEFAULT_STAGES, own).id, flowId: flow.id, flowName: flow.name, lane: own?.name ?? "" };
      }),
      stages: DEFAULT_STAGES,
    });
  });

  // Any write under /all is refused outright: the aggregate is a view, never a place to edit
  app.on(["POST", "PUT", "PATCH", "DELETE"], "/all/*", (c) => {
    check(can(who(c).actor, "write", undefined, "all"));
    return c.notFound();
  });
}
