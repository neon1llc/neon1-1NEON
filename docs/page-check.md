# Page check

A read-only visitor that opens 1NEON's signed-in pages, so a release can be checked without a person's passkey. It is the only automated way into production. Dev also has machine sign-in, which can do everything and is never built into production.

## What it can do

- **See:** every page as super sees it, in neon1's own organization and in organizations marked as tests.
- **Not see:** a client's organization. It answers "not found", and lists leave it out. Sign-in codes, sessions, authenticator secrets, and reply tokens are never read.
- **Not do:** anything else. Every request but a read is refused. What a page saves by being opened (last seen, opened, read) is dropped, and no email, text, payment, or Neo question goes out. Files are listed but can't be downloaded, because a link would outlive the check.

## How it works

`{"source": "neon1-inspect", "op": "open", "minutes": 30}`, sent straight to the API's function, opens one session and returns its token once. Only AWS access can do that; no web address can. The table keeps the token's hash until it ends: 30 minutes by default, an hour at most, or `"op": "close"`. Opening another ends the first. With none open there is no way in.

A request with the token's cookie runs in its own copy of the app (`apps/api/src/inspect.ts`) over a narrowed table (`apps/api/src/store/inspect.ts`), which lists what may be read and has no way to write. New routes are covered without doing anything, and `inspect.test.ts` runs over every registered route.

Each request logs one line, `"message":"inspection"`: the path without its query, the status, how many writes were dropped, and any kind of row it was refused.

## Use it

From neon1-harness: `n1 inspect open --env prod --out .auth/check.json`, then Playwright with that `storageState`. `n1 inspect close --env prod` ends it.

A new kind of row outside an organization's own partitions reads as empty here until it is added to `store/inspect.ts`. Add it only if a page shows it and it holds nothing secret.
