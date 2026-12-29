# Page check

A read-only visitor that opens 1NEON's signed-in pages, so a release can be checked without a person's passkey. It is the only automated way into production. Dev also has machine sign-in, which can do everything and is never built into production.

## What it can do

- **See:** every page as super sees it, in neon1's own organization and in test organizations: marked as a test, with at least one made-up or test address in them and otherwise only neon1's.
- **Not see:** a client's organization. It answers "not found", and lists leave it out. Sign-in codes, sessions, authenticator secrets, and reply tokens never reach a page.
- **May see:** a client's name where neon1 typed it into its own organization's work. Those are neon1's records. Client IDs run in one sequence, so a gap in them hints that there are others, without a name.
- **Not do:** anything else. Every request but a read is refused. The one read sent as a POST, a written page asking for what changed, is let through only when it carries no change. What a page saves by being opened (last seen, opened, read) is dropped, and no email, text, payment, or Neo question goes out. Files are listed but can't be downloaded, because a link would outlive the check.

Some pages look emptier than super's: AI credit is off, Your devices and pending sign-ups are empty, and Suspensions and Prospects leave out test organizations as they always do. Check those on dev with machine sign-in.

## How it works

`{"source": "neon1-inspect", "op": "open", "minutes": 30}`, sent straight to the API's function, opens one session and returns its token once. Only a role allowed to invoke that function can do that; no web address can. Today that is neon1's own AWS sign-in, the deploy role, and neon1-notify. In production an opening emails neon1 (the page-check-opened alarm); another within about five minutes of it doesn't email again, but each one is in the log. If a check ends early with 401, someone opened another. The log says when a check opened, not who opened it. The table keeps the token's hash until it ends: 30 minutes by default, an hour at most, or `"op": "close"`. Opening another ends the first. With none open there is no way in.

A request with the token's cookie runs in its own copy of the app (`apps/api/src/inspect.ts`) over a narrowed table (`apps/api/src/store/inspect.ts`), which lists what may be read and has no way to write. New routes are covered without doing anything, and `inspect.test.ts` runs over every registered route.

Each request logs one line, `"message":"inspection"`: the path without its query, the status, how many writes were dropped, and any kind of row it was refused.

## Use it

From neon1-harness: `n1 inspect open --env prod --out .auth/check.json`, then Playwright with that `storageState`. `n1 inspect close --env prod` ends it.

A new kind of row outside an organization's own partitions reads as empty here until it is added to `store/inspect.ts`. Add it only if a page shows it and it holds nothing secret.
