// apps/api/src/lib/allowed.ts - Who may use each route, in one table, enforced by lib/declared.ts ahead of the route's
// own code. A route may ask for more than its line here (a named approver, a fresh confirmation), never less. Data only:
// scripts/api-doc.mjs reads it too.


import type { Action } from "@1neon/domain";


/** An action from the permission table (packages/domain/src/access.ts), or one of these */
export type Allowed = Action
  | "anyone" // no sign-in, or one the route checks itself
  | "self" // anyone signed in, about their own account
  | "admin" // an admin of the organization, neon1 included, where the route picks how they confirm
  | "client_admin" // an admin of the organization who isn't neon1
  | "neon1" // neon1 only
  | "neon1_page"; // neon1 only, and to everyone else it doesn't exist

/** What a route needs; with a reason where it changes something on less than "write", because its own code decides more */
type Line = Allowed | readonly [Allowed, string];


export const ROUTES: Record<string, Line> = {
  // Public: reads that say nothing about anyone, and forms with limits of their own
  "GET /health": "anyone",
  "GET /health/deep": "anyone",
  "GET /status": "anyone",
  "GET /go/:code": "anyone",
  "GET /calendar.ics": ["anyone", "a calendar app can't sign in: the key in the address is the check, and each read decides again what its person may see"],
  "POST /crash": ["anyone", "logs a page's crash, checked field by field and capped"],
  "GET /form-gate/:form": "anyone",
  "GET /check/challenge/:action": "anyone",
  "POST /check/address": ["anyone", "neon1-verify's limits"],
  "POST /check/code": ["anyone", "neon1-verify's limits"],
  "POST /check/confirm": ["anyone", "neon1-verify's limits"],
  "POST /contact": ["anyone", "limits by sender and by day"],
  "POST /feedback": ["anyone", "limits by sender and by day"],
  "POST /bug": ["anyone", "limits by sender and by day"],
  "POST /bug/:ref/:token/image": ["anyone", "the report's own token"],
  "POST /billing/stripe": ["anyone", "Stripe's signature"],
  // The local file store; deployed, files go straight to S3 on signed links
  "GET /dev-files/:key": "anyone",
  "PUT /dev-files/:key": ["anyone", "local runs only"],

  // Signing in and up
  "GET /auth/login": "anyone",
  "GET /auth/callback": "anyone",
  "POST /auth/step": ["anyone", "Cognito, and lib/signinlimit.ts"],
  "POST /auth/not-me": ["anyone", "the emailed token, which can only take access away"],
  "POST /auth/keep": ["anyone", "only shortens what this browser keeps"],
  "POST /auth/logout": ["anyone", "only ends this browser's session"],
  "GET /auth/signup": "anyone",
  "POST /auth/signup": ["anyone", "the human check and sign-up limits"],
  "POST /auth/appeal": ["anyone", "limits by sender"],

  // A person's own account
  "GET /me": "self",
  "PATCH /me": "self",
  "POST /me/invitations/:tid/accept": "self",
  "POST /me/signup": "self",
  "POST /me/phone/verify": "self",
  "POST /me/phone/confirm": "self",
  "POST /me/passkey/start": "self",
  "POST /me/passkey/finish": "self",
  "POST /me/totp/start": "self",
  "POST /me/totp/confirm": "self",
  "DELETE /me/totp": "self",
  "POST /me/text-factor": "self",
  "DELETE /me/text-factor": "self",
  "POST /me/confirm": "self",
  "POST /me/confirm/text": "self",
  "POST /me/confirm/email": "self",
  "GET /me/security": "self",
  "DELETE /me/security/devices/:id": "self",
  "DELETE /me/security/calendar/:tid": "self",
  "POST /me/security/signout-all": "self",
  "DELETE /me/passkeys/:id": "self",
  "GET /me/export": "self",
  "POST /me/deletion-request": "self",
  "GET /me/ai-credit": "self",
  "GET /me/credits": "self",
  "GET /me/credits/quote": "self",
  "POST /me/credits/checkout": "self",

  // neon1, across organizations
  "GET /all/projects": "neon1",
  "POST /all/*": "neon1",
  "PUT /all/*": "neon1",
  "PATCH /all/*": "neon1",
  "DELETE /all/*": "neon1",
  "GET /chat/inbox": "neon1_page",
  "GET /clients": "neon1",
  "GET /clients/search": "neon1",
  "GET /platform": "neon1",
  "GET /prospects": "neon1",
  "GET /suspensions": "neon1",
  "GET /archives": "manage_orgs",
  "POST /clients/bulk": "manage_orgs",
  "PUT /platform/pause": "manage_orgs",
  "PUT /signup": "manage_orgs",
  "PUT /signup/allowed-domain": "manage_orgs",
  "POST /orgs": "manage_orgs",
  "PATCH /orgs/:tid/meta": "manage_orgs",
  "POST /orgs/:tid/off": "manage_orgs",
  "POST /orgs/:tid/on": "manage_orgs",
  "POST /orgs/:tid/members/:uid/off": "manage_orgs",
  "POST /orgs/:tid/members/:uid/on": "manage_orgs",
  "POST /orgs/:tid/suspend": "manage_orgs",
  "POST /orgs/:tid/recommission": "manage_orgs",
  "POST /orgs/:tid/downgrade": "manage_orgs",
  "POST /orgs/:tid/keep": "manage_orgs",
  "POST /orgs/:tid/members/:uid/suspend": "manage_orgs",
  "POST /orgs/:tid/members/:uid/recommission": "manage_orgs",
  "POST /orgs/:tid/archive": "manage_orgs",
  "POST /orgs/:tid/reset": "manage_orgs",
  "GET /orgs/:tid/jobs/:id": "manage_orgs",
  "POST /orgs/:tid/hold": "manage_orgs",
  "POST /archives/:tid/:stamp/restore": "manage_orgs",
  "POST /recommissions/:tid/:rid/dismiss": "manage_orgs",
  "POST /prospects/:tid/promote": "manage_orgs",
  "POST /prospects/:tid/suspend": "manage_orgs",
  "POST /prospects/:tid/resume": "manage_orgs",
  "POST /prospects/:tid/hold": "manage_orgs",
  "POST /prospects/:tid/release": "manage_orgs",
  "POST /prospects/:tid/delete": "manage_orgs",

  // One organization: itself, its people, and what it is told
  "GET /t/:tid": "read",
  "GET /t/:tid/workspace": "read",
  "GET /t/:tid/upcoming": "read",
  "GET /t/:tid/insights": "read",
  "GET /t/:tid/activity": "read",
  "PUT /t/:tid/profile": "write",
  "PUT /t/:tid/stages": "manage_settings",
  "PUT /t/:tid/workflows": "manage_settings",
  "GET /t/:tid/members": "read",
  "POST /t/:tid/members/invite": "admin",
  "POST /t/:tid/members/:uid/resend": "admin",
  "PATCH /t/:tid/members/:uid": "admin",
  "POST /t/:tid/neon1/remove": "client_admin",
  "POST /t/:tid/neon1/restore": "client_admin",
  "GET /t/:tid/notifications": "read",
  "POST /t/:tid/notifications/:id/read": ["read", "marks only the caller's own"],
  "POST /t/:tid/notifications/read-all": ["read", "marks only the caller's own"],
  "GET /t/:tid/calendar": "read",
  "POST /t/:tid/events": "write",
  "PATCH /t/:tid/events/:eid": "write",
  "DELETE /t/:tid/events/:eid": "write",
  "GET /t/:tid/calendar/feed": "read",
  "POST /t/:tid/calendar/feed": ["read", "makes only the caller's own address, for a client's own people, with a proved second step"],
  "DELETE /t/:tid/calendar/feed": ["read", "turns off only the caller's own address"],
  "GET /t/:tid/requests": "read",
  "PUT /t/:tid/requests/assessment": "write",
  "DELETE /t/:tid/requests/assessment": "write",
  "POST /t/:tid/requests": "write",
  "GET /t/:tid/keep": "read",
  "POST /t/:tid/keep": "write",
  "GET /t/:tid/recommission": "read",
  "POST /t/:tid/recommission": ["read", "anyone may ask for their own account; the route checks for whom"],
  "GET /t/:tid/export/trash": "manage_settings",
  "GET /t/:tid/export/history": "manage_settings",
  "GET /t/:tid/export/trash/:pid/docs/:did/download": "manage_settings",

  // Talking
  "GET /t/:tid/chat": "read",
  "GET /t/:tid/chat/unread": "read",
  "POST /t/:tid/chat": "comment",
  "PATCH /t/:tid/chat/:mid": "comment",
  "POST /t/:tid/chat/:mid/report": "comment",
  "POST /t/:tid/chat/block/:uid": "neon1_page",
  "DELETE /t/:tid/chat/block/:uid": "neon1_page",
  "GET /t/:tid/projects/:pid/stream": "read",
  "POST /t/:tid/projects/:pid/stream": "comment",
  "DELETE /t/:tid/projects/:pid/stream/:cid": "comment",
  "GET /t/:tid/projects/:pid/items/:iid/comments": "read",
  "POST /t/:tid/projects/:pid/items/:iid/comments": "comment",
  "DELETE /t/:tid/projects/:pid/items/:iid/comments/:cid": "comment",
  "POST /t/:tid/trin": ["read", "asks Neo about what the caller can read, within their credit"],

  // Projects and what is in them
  "GET /t/:tid/projects": "read",
  "POST /t/:tid/projects": "write",
  "GET /t/:tid/projects/:pid": "read",
  "PATCH /t/:tid/projects/:pid": "write",
  "DELETE /t/:tid/projects/:pid": "delete",
  "POST /t/:tid/projects/:pid/grow": "neon1",
  "POST /t/:tid/projects/:pid/move": "write",
  "POST /t/:tid/projects/:pid/items": "comment",
  "PATCH /t/:tid/projects/:pid/items/:iid": "write",
  "DELETE /t/:tid/projects/:pid/items/:iid": "write",
  "POST /t/:tid/projects/:pid/items/:iid/triage": "approve",
  "POST /t/:tid/projects/:pid/items/:iid/archive": "neon1",
  "POST /t/:tid/projects/:pid/items/:iid/unarchive": "neon1",
  "POST /t/:tid/projects/:pid/items/:iid/move": "write",
  "POST /t/:tid/projects/:pid/items/:iid/duplicate": "write",
  "POST /t/:tid/projects/:pid/edits": "write",
  "DELETE /t/:tid/projects/:pid/edits/:recordId": ["read", "clears only the caller's own editing marker"],
  "GET /t/:tid/projects/:pid/labels": "read",
  "POST /t/:tid/projects/:pid/labels": "write",
  "PATCH /t/:tid/projects/:pid/labels/:lid": "write",
  "DELETE /t/:tid/projects/:pid/labels/:lid": "write",
  "GET /t/:tid/projects/:pid/relations": "read",
  "GET /t/:tid/projects/:pid/items/:iid/relations": "read",
  "POST /t/:tid/projects/:pid/relations": "write",
  "DELETE /t/:tid/projects/:pid/relations/:rid": "write",
  "GET /t/:tid/projects/:pid/deliverables": "read",
  "POST /t/:tid/projects/:pid/deliverables": "neon1",
  "PATCH /t/:tid/projects/:pid/deliverables/:did": "neon1",
  "DELETE /t/:tid/projects/:pid/deliverables/:did": "neon1",
  "GET /t/:tid/projects/:pid/parts": "read",
  "POST /t/:tid/projects/:pid/parts": "neon1",
  "PATCH /t/:tid/projects/:pid/parts/:sid": "neon1",
  "DELETE /t/:tid/projects/:pid/parts/:sid": "neon1",
  "GET /t/:tid/projects/:pid/progress": "read",
  "GET /t/:tid/projects/:pid/dates": "read",
  "GET /t/:tid/projects/:pid/playback": "read",
  "GET /t/:tid/views": "read",
  "POST /t/:tid/views": "neon1",
  "PATCH /t/:tid/views/:vid": "neon1",
  "DELETE /t/:tid/views/:vid": "neon1",

  // Deciding: the project's named approvers, whom each route checks for
  "POST /t/:tid/projects/:pid/items/:iid/approve": "approve",
  "POST /t/:tid/projects/:pid/items/:iid/agree": "approve",
  "POST /t/:tid/projects/:pid/items/:iid/approve-change": "approve",
  "POST /t/:tid/projects/:pid/items/:iid/accept": "approve",
  "POST /t/:tid/projects/:pid/handover/accept": "approve",
  "POST /t/:tid/projects/:pid/proposals/:iid/refresh": "approve",
  "POST /t/:tid/projects/:pid/proposals": "neon1",
  "POST /t/:tid/projects/:pid/quote": "neon1",

  // Files and pages
  "GET /t/:tid/docs": "read",
  "POST /t/:tid/docs": "comment",
  "POST /t/:tid/docs/:did/done": "comment",
  "GET /t/:tid/docs/:did/download": "read",
  "PATCH /t/:tid/docs/:did": "comment",
  "DELETE /t/:tid/docs/:did": "comment",
};

// Pages belong to an organization or to one of its projects, at the same paths under each
for (const at of ["/t/:tid/pages", "/t/:tid/projects/:pid/pages"]) Object.assign(ROUTES, {
  [`GET ${at}`]: "read",
  [`POST ${at}`]: "write",
  [`GET ${at}/:pgid`]: "read",
  [`PATCH ${at}/:pgid`]: "write",
  [`DELETE ${at}/:pgid`]: "comment",
  [`GET ${at}/:pgid/history`]: "read",
  [`POST ${at}/:pgid/sync`]: ["read", "readers only say they are here; a change asks for write"],
});

// Agreements, invoices, and the contract's own steps
Object.assign(ROUTES, {
  "GET /t/:tid/agreement": "read",
  "POST /t/:tid/agreement/sign": "client_admin",
  "PUT /t/:tid/agreement/choices": "client_admin",
  "GET /t/:tid/billing/details": "read",
  "PUT /t/:tid/billing/details": "write",
  "GET /t/:tid/billing/method": "read",
  "POST /t/:tid/billing/method/setup": "client_admin",
  "POST /t/:tid/billing/method/confirm": "client_admin",
  "DELETE /t/:tid/billing/method": "client_admin",
  "GET /t/:tid/projects/:pid/contract": "read",
  "POST /t/:tid/projects/:pid/invoices/:iid/pay": ["read", "whoever the invoice goes to may pay it; the route checks who"],
  "POST /t/:tid/projects/:pid/invoices/:iid/autopay/off": "write",
  "POST /t/:tid/projects/:pid/invoices/:iid/dispute": ["read", "a decider, an admin, or whoever pays; the route checks who"],
});
for (const step of [
  "invoices", "invoices/:iid/issue", "invoices/:iid/void", "invoices/:iid/sent", "invoices/:iid/payments", "invoices/:iid/autopay/charge", "invoices/:iid/dispute/resolve",
  "handover", "waiting", "waiting/clear", "pay-notice", "end-notice", "pause", "resume", "end",
]) ROUTES[`POST /t/:tid/projects/:pid/${step}`] = "neon1";
ROUTES["PATCH /t/:tid/projects/:pid/invoices/:iid"] = "neon1";


// Dev automation's own routes. The build writes MACHINE_SIGNIN in as a literal, so no other build carries them
const devRoutes = (): Record<string, Line> => (process.env.MACHINE_SIGNIN === "1" ? {
  "POST /auth/machine": ["anyone", "a signed challenge"],
  "GET /dev/mail": "self",
  "GET /t/:tid/dev/clock": "read",
  "POST /t/:tid/dev/clock": ["read", "a machine session in a test organization"],
  "POST /t/:tid/dev/pay-method": "client_admin",
} : {});


/** What a route's line asks for, without its reason */
export const allowedOn = (route: string): Allowed | undefined => {
  const all = { ...ROUTES, ...devRoutes() };
  const line = Object.hasOwn(all, route) ? all[route] : undefined;
  return line === undefined || typeof line === "string" ? line : line[0];
};
