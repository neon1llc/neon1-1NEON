// apps/web/src/lib/invite.test.ts - The invite link's email leaves the address before anything can send it on.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { takeInviteEmail } from "./invite.ts";


function page(address: string, state: Record<string, unknown> | null = null) {
  const at = { href: `https://neon1.tech${address}`, state, referrer: "strict-origin" };
  takeInviteEmail({
    location: { get href() { return at.href; } },
    history: {
      get state() { return at.state; },
      replaceState: (s: Record<string, unknown>, _: string, url: string) => { at.state = s; at.href = new URL(url, at.href).href; },
    },
    document: { querySelector: () => ({ setAttribute: (_: string, v: string) => { at.referrer = v; } }) },
  } as unknown as Window);
  return at;
}


describe("an invite link", () => {
  it("moves the email out of the address and keeps the rest", () => {
    const at = page("/1NEON/?signup=1&email=dana%40example.com#x", { key: "a" });
    expect(at.href).toBe("https://neon1.tech/1NEON/?signup=1#x");
    expect(at.state).toEqual({ key: "a", inviteEmail: "dana@example.com" });
    expect(at.referrer).toBe("strict-origin-when-cross-origin");
  });

  it("leaves other addresses alone", () => {
    const at = page("/1NEON/?signup=1");
    expect(at.href).toBe("https://neon1.tech/1NEON/?signup=1");
    expect(at.state).toBeNull();
  });

  it("sends only the origin until the address is clean: the tag comes before every file the page loads", () => {
    const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
    const tag = html.indexOf('<meta name="referrer" content="strict-origin" />');
    expect(tag).toBeGreaterThan(-1);
    expect(tag).toBeLessThan(html.search(/<(link|script)\b/));
  });
});
