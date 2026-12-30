// apps/web/src/components/invitations.test.tsx - What someone invited sees, and where a yes takes them. The web tests have
// no DOM, so what renders is rendered, and the rules behind the buttons are called directly.


import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { invitedHere, INVITED_TITLE, onePress, onward, untilListed } from "../lib/invitations.ts";
import { backWords, invitedAgain } from "../lib/member-words.ts";
import type { Invitation, Me, OrgSummary } from "../lib/types.ts";


// The API module reads the address bar as it loads, which this run doesn't have
vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/")));
const { InvitationRows, InvitedStep, NoOrganization } = await import("./invitations.tsx");

const invitation = (slug: string, name: string): Invitation => ({ tenantId: `t-${slug}`, slug, name, inviter: "Priya Raman", invitedAt: "2026-12-29T12:00:00Z" });
const harbor = invitation("harbor", "Harbor Dental"), kim = invitation("kim", "Kim & Co.");
const mine: OrgSummary = { id: "t-mine", slug: "mine", name: "Mine", clientId: "N1-0009", access: "admin" };
const me = (more: Partial<Me> = {}) => ({ user: { id: "u1", email: "dana@example.com", name: "" }, operator: false, orgs: [], ...more }) as unknown as Me;
const draw = (page: ReactNode) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><MemoryRouter>{page}</MemoryRouter></QueryClientProvider>);
const at = (path: string) => { const u = new URL(path, "https://example.invalid"); return { pathname: u.pathname, search: u.search, hash: u.hash }; };
const count = (html: string, part: string) => html.split(part).length - 1;


describe("when the invitation screen shows", () => {
  it("shows every invitation to someone in no organization, where 1NEON opens", () => {
    expect(invitedHere(me({ invitations: [harbor, kim] }), "/")).toEqual([harbor, kim]);
    // Their profile still opens
    expect(invitedHere(me({ invitations: [harbor] }), "/me")).toBeUndefined();
  });

  it("never takes over from an organization they're in", () => {
    const both = me({ orgs: [mine], invitations: [harbor] });
    for (const path of ["/", "/o/mine/workspace", "/me"]) expect(invitedHere(both, path)).toBeUndefined();
  });

  it("answers an address in the organization that invited them, that one first", () => {
    expect(invitedHere(me({ orgs: [mine], invitations: [kim, harbor] }), "/o/harbor/projects/FLOW-1")).toEqual([harbor]);
    expect(invitedHere(me({ invitations: [kim, harbor] }), "/o/harbor/people")).toEqual([harbor, kim]);
    // Somewhere they weren't invited stays "Not here"
    expect(invitedHere(me({ invitations: [harbor] }), "/o/elsewhere/people")).toBeUndefined();
  });

  it("changes nothing against an older API, or with nothing waiting", () => {
    for (const path of ["/", "/o/mine/workspace", "/o/harbor/people"]) {
      expect(invitedHere(me(), path)).toBeUndefined();
      expect(invitedHere(me({ orgs: [mine] }), path)).toBeUndefined();
    }
  });
});


describe("where a yes leads", () => {
  it("goes on to the address they opened, a short link's page, or Home", () => {
    expect(onward("harbor", at("/o/harbor/projects/FLOW-1?view=board#item-i1"))).toBe("/o/harbor/projects/FLOW-1?view=board#item-i1");
    expect(onward("harbor", at("/#people"))).toBe("/o/harbor/people");
    expect(onward("harbor", at("/"))).toBe("/o/harbor/workspace");
    // Their own organization, chosen instead of the one whose address they opened
    expect(onward("mine", at("/o/harbor/projects/FLOW-1"))).toBe("/o/mine/workspace");
    expect(onward("harbor", at("/o/mine/people#x"))).toBe("/o/harbor/workspace");
  });

  it("waits until the organization is in their list, and not forever", async () => {
    const answers = [me(), me(), me({ orgs: [mine] })];
    const read = vi.fn(async () => answers.shift() ?? me());
    await untilListed("mine", read, async () => undefined);
    expect(read).toHaveBeenCalledTimes(3);
    read.mockClear();
    await untilListed("never", read, async () => undefined);
    expect(read).toHaveBeenCalledTimes(4);
  });

  it("takes one press while a request runs, and another once it has ended or failed", async () => {
    const press = onePress(), job = vi.fn();
    let done = () => {};
    const first = press(() => new Promise<void>((r) => { job(); done = r; }));
    await press(async () => { job(); });
    expect(job).toHaveBeenCalledTimes(1);
    done();
    await first;
    await expect(press(async () => { throw new Error("down"); })).rejects.toThrow("down");
    await press(async () => { job(); });
    expect(job).toHaveBeenCalledTimes(2);
  });
});


describe("the invitation screen", () => {
  it("says who invited them where, with one leading button and a way out", () => {
    const html = draw(<InvitedStep me={me({ invitations: [harbor, kim] })} invitations={[harbor, kim]} />);
    expect(html).toMatch(/<h2[^>]*>You&#x27;re invited<\/h2>/);
    expect(html).toContain("Priya Raman invited you to Harbor Dental.</p>");
    // A name that ends in a period gets no second one
    expect(html).toContain("invited you to Kim &amp; Co.</p>");
    expect(count(html, ">Accept</button>")).toBe(2);
    expect(count(html, "n1-go")).toBe(1);
    // Each button is read out with whose invitation it is
    for (const i of [harbor, kim]) expect(html).toMatch(new RegExp(`id="invited-${i.tenantId}".*aria-describedby="invited-${i.tenantId}"`));
    expect(html).toContain(">Sign out</button>");
    expect(html).not.toContain("Set up");
    expect(html).not.toContain("Go to my workspace");
  });

  it("offers their own sign-up second and quieter", () => {
    const html = draw(<InvitedStep me={me({ invitations: [harbor], signup: { name: "Kim Dental" } })} invitations={[harbor]} />);
    expect(html).toMatch(/class="n1-go"[^>]*>Accept<.*class="n1-or"[^>]*>Set up Kim Dental instead</);
  });

  it("leads back to the organization someone is already in", () => {
    expect(draw(<InvitedStep me={me({ orgs: [mine], invitations: [harbor] })} invitations={[harbor]} />)).toMatch(/href="\/"[^>]*>Go to my workspace</);
  });
});


describe("someone in no organization and invited to none", () => {
  it("is offered the one they signed up for, and only then", () => {
    const html = draw(<NoOrganization me={me({ signup: { name: "Kim Dental" } })} />);
    expect(html).toContain("not in any organization yet");
    expect(html).toContain(">Set up Kim Dental</button>");
    expect(draw(<NoOrganization me={me()} />)).not.toContain("<button");
  });
});


describe("the organization switcher", () => {
  const shell = readFileSync(new URL("./shell.tsx", import.meta.url), "utf8");
  const chooser = shell.slice(shell.indexOf("function OrgChooser"));

  it("lists each waiting invitation with Accept", () => {
    const html = draw(<InvitationRows invitations={[harbor, kim]} />);
    expect(html).toMatch(/Invitation to <\/span>Harbor Dental<\/span> <small>Accept</);
    expect(count(html, "<button")).toBe(2);
  });

  it("opens with one organization while an invitation waits, and reads an older API's answer as none", () => {
    expect(chooser).toContain("const invitations = me.invitations ?? [];");
    expect(chooser).toContain("me.orgs.length > 1 || invitations.length > 0;");
    expect(chooser).toContain('".menu a, .menu button:not(:disabled)"');
  });
});


it("says a refusal beside its button and holds every button while one runs", () => {
  const source = readFileSync(new URL("./invitations.tsx", import.meta.url), "utf8");
  expect(source.match(/<button[^>]*type="submit"|<button[^>]*onClick=\{(setUp|\(\) => accept)/g)).toHaveLength(4);
  expect(source.match(/disabled=\{Boolean\(busy\)\}/g)).toHaveLength(4);
  expect(source.match(/role="alert"/g)).toHaveLength(3);
});


describe("bringing someone back on People", () => {
  // Someone who never accepted isn't back: they are invited again, and nothing emails them
  it("says invited again, and that no email goes, for someone who never joined", () => {
    const w = backWords({}, "Tank Ortiz", "MATRIS, Inc.", "viewer");
    expect(invitedAgain({})).toBe(true);
    expect(w.head).toBe("Invite Tank Ortiz again?");
    expect(w.yes).toBe("Invite again");
    expect(w.done).toBe("Tank Ortiz is invited again, as viewer. Use Resend to email them.");
    for (const said of [w.head, w.lead, w.yes, w.done]) expect(said).not.toMatch(/is back|access to .* back|email sent/);
    expect(w.lead).toContain("No email goes out");
  });

  it("keeps the words for someone who had joined, and for neon1's own people", () => {
    const joined = backWords({ joinedAt: "2026-03-01T12:00:00Z" }, "Cypher Reyes", "MATRIS, Inc.", "admin");
    expect(joined).toEqual({ head: "Reactivate Cypher Reyes?", lead: "They get access to MATRIS, Inc. back, at the level you choose.", yes: "Reactivate", done: "Cypher Reyes is back, as admin" });
    expect(invitedAgain({ neon1: true })).toBe(false);
  });

  it("names the invitation screen in the tab", () => {
    expect(INVITED_TITLE).toBe("You're invited · 1NEON");
    // The screen sets it and gives the page's own name back when it goes
    const shell = readFileSync(new URL("./shell.tsx", import.meta.url), "utf8");
    expect(shell).toMatch(/document\.title = INVITED_TITLE;\s+return \(\) => applyHead\(headFor\(location\.pathname\)\);/);
  });
});
