// apps/web/src/lib/monitoring.ts - Sends fixed 1NEON screen and action keys after analytics consent.

export type Surface = "portal" | "demo" | "walkthrough";
export type Screen = "start" | "workspace" | "workflow" | "projects" | "project" | "proposal" | "invoice" | "agreement" | "layer" | "people" | "documents" | "insights" | "settings";

const screens = new Set<Screen>(["start", "workspace", "workflow", "projects", "project", "proposal", "invoice", "agreement", "layer", "people", "documents", "insights", "settings"]);
const portalScreens = new Set<Screen>(["workspace", "workflow", "projects", "project", "proposal", "invoice", "agreement", "layer", "people", "documents", "insights", "settings"]);
const neoActions = new Set(["opened", "message_sent", "answer_link_followed"]);
const routeActions = new Set([...portalScreens].map((screen) => `open_${screen}`));

/** Reduces a portal address to a fixed screen name without retaining account or project identifiers. */
export function screenFor(path: string, surface: Surface): Screen | undefined {
  if (surface === "demo" && /^\/demo(?:\/|$)/.test(path)) path = path.slice("/demo".length) || "/";
  if (surface === "walkthrough" && /^\/live(?:\/|$)/.test(path)) path = path.slice("/live".length) || "/";
  if (path === "/") return surface === "portal" ? undefined : "start";
  if (/^\/o\/[^/]+\/workspace$/.test(path)) return "workspace";
  if (/^\/o\/[^/]+\/workflow$/.test(path) || path === "/all/workflow") return "workflow";
  if (/^\/o\/[^/]+\/projects$/.test(path)) return "projects";
  if (/^\/o\/[^/]+\/projects\/new$/.test(path)) return "projects";
  if (/^\/o\/[^/]+\/projects\/[^/]+\/proposal$/.test(path)) return "proposal";
  if (/^\/o\/[^/]+\/projects\/[^/]+\/invoices\/[^/]+$/.test(path)) return "invoice";
  if (/^\/o\/[^/]+\/projects\/[^/]+(?:\/[^/]+)?$/.test(path)) return "project";
  if (/^\/o\/[^/]+\/agreement$/.test(path)) return "agreement";
  if (/^\/o\/[^/]+\/layer\/[^/]+$/.test(path)) return "layer";
  if (/^\/o\/[^/]+\/people$/.test(path)) return "people";
  if (/^\/o\/[^/]+\/documents$/.test(path)) return "documents";
  if (/^\/o\/[^/]+\/insights$/.test(path)) return "insights";
  if (/^\/o\/[^/]+\/settings$/.test(path)) return "settings";
  return undefined;
}

/** Builds a payload only from the registry's fixed fields and values. */
export function screenEvent(surface: Surface, screen: Screen, id: string) {
  const allowed = surface === "portal" ? portalScreens : screens;
  return allowed.has(screen) ? { id, type: "page_view" as const, route: surface, target: screen } : undefined;
}

/** Builds a named navigation event only when the target is a known screen. */
export function navigationEvent(surface: Surface, screen: Screen, id: string) {
  const target = `open_${screen}`;
  return screens.has(screen) && routeActions.has(target) ? { id, type: "action" as const, route: surface, target } : undefined;
}

export function createMonitoring(enabled: boolean, request: typeof fetch = fetch) {
  const send = async (event: ReturnType<typeof screenEvent> | ReturnType<typeof navigationEvent> | { id: string; type: "action"; route: "neo"; target: string }) => {
    if (!enabled || !event) return false;
    try {
      const consent = await request("/amplify/v1/consent", { credentials: "same-origin", cache: "no-store" });
      if (!consent.ok) return false;
      const state = await consent.json() as { analytics?: boolean; sessionActive?: boolean };
      if (state.analytics !== true || state.sessionActive !== true) return false;
      const response = await request("/amplify/v1/events", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "content-type": "application/json" }, body: JSON.stringify([event]),
      });
      return response.ok;
    } catch {
      return false;
    }
  };

  return {
    screen(surface: Surface, path: string) {
      const screen = screenFor(path, surface);
      return screen ? send(screenEvent(surface, screen, crypto.randomUUID())) : Promise.resolve(false);
    },
    navigation(surface: Surface, path: string) {
      const screen = screenFor(path, surface);
      return screen ? send(navigationEvent(surface, screen, crypto.randomUUID())) : Promise.resolve(false);
    },
    neo(action: unknown) {
      if (typeof action !== "string" || !neoActions.has(action)) return Promise.resolve(false);
      return send({ id: crypto.randomUUID(), type: "action", route: "neo", target: action });
    },
  };
}
