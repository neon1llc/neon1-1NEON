// apps/web/src/lib/monitoring.test.ts - Keeps only fixed screen and action keys in monitoring requests.

import { describe, expect, it, vi } from "vitest";
import { createMonitoring, navigationEvent, screenEvent, screenFor } from "./monitoring.ts";

describe("1NEON monitoring", () => {
  it("reduces dynamic portal addresses to named screens", () => {
    expect(screenFor("/o/CLIENT-MARKER/projects/PROJECT-MARKER/needs", "portal")).toBe("project");
    expect(screenFor("/o/CLIENT-MARKER/projects/PROJECT-MARKER/invoices/INVOICE-MARKER", "portal")).toBe("invoice");
    expect(screenFor("/auth/start/EMAIL-MARKER", "portal")).toBeUndefined();
    expect(screenFor("/demo/o/CLIENT-MARKER/projects", "demo")).toBe("projects");
    expect(screenFor("/live/o/CLIENT-MARKER/workspace", "walkthrough")).toBe("workspace");
  });

  it("builds screen and navigation events from allowlisted values", () => {
    expect(screenEvent("portal", "project", "id")).toEqual({ id: "id", type: "page_view", route: "portal", target: "project" });
    expect(navigationEvent("demo", "projects", "id")).toEqual({ id: "id", type: "action", route: "demo", target: "open_projects" });
  });

  it("sends no path, account, project, or Neo message text", async () => {
    const payloads: string[] = [];
    const request = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      if (String(_url).endsWith("/consent")) return new Response(JSON.stringify({ analytics: true, sessionActive: true }));
      payloads.push(String(init?.body));
      return new Response("", { status: 202 });
    }) as unknown as typeof fetch;
    const monitoring = createMonitoring(true, request);

    await monitoring.screen("portal", "/o/CLIENT-MARKER/projects/PROJECT-MARKER/needs");
    await monitoring.neo("message_sent");
    await monitoring.neo("MESSAGE-MARKER");

    expect(payloads).toHaveLength(2);
    expect(payloads.join(" ")).not.toContain("CLIENT-MARKER");
    expect(payloads.join(" ")).not.toContain("PROJECT-MARKER");
    expect(payloads.join(" ")).not.toContain("MESSAGE-MARKER");
  });

  it("does not send when consent is inactive", async () => {
    const request = vi.fn(async () => new Response(JSON.stringify({ analytics: false, sessionActive: false })));
    const monitoring = createMonitoring(true, request as unknown as typeof fetch);
    expect(await monitoring.screen("portal", "/o/client/projects")).toBe(false);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
