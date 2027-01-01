# All clients: Projects, Clients, Settings

super's own view across every organization (`/1NEON/all/...`). Pradeep's ask of 2026-12-18; this is the spec the code follows.

## Prior art and what we take

| Reference | What we take |
|---|---|
| GitLab Admin Area: Maintenance Mode, Broadcast messages, Sign-up restrictions | One instance-wide read-only switch with its own banner text; banners with an optional end time; one sign-up switch in settings, not on a list page |
| Plane instance admin ("God mode") | Instance settings live apart from workspace settings; a plain list of every workspace with its members and creation date |
| Stripe Dashboard customer list, Linear and Intercom company lists | Dense rows with quiet facts, filter chips over the list, a search that matches inside each record, select rows then act on the selection from one bar |
| GitHub Primer DataTable and ActionBar | Checkbox column, "n selected" bar that replaces the filter row, per-row Actions menu |

## Menu (All clients chosen in the organization chooser)

Projects, Clients, Settings. The page title on `/all/workflow` reads "Projects". Contact neon1 is not in super's All menu. Potentials folds into Clients as the "Free" filter (`/all/prospects` redirects to `/all/clients?kind=free`).

## Clients (`/all/clients`)

One row per organization, test organizations hidden until "Show test" is on. A showcase test organization (one kept per replay case) carries a "Showcase" badge: it never expires or is purged, it can't be deleted or reset, and the timed passes skip it unless its own test clock is moved (`scripts/standing-orgs.ts`).

- Row: checkbox, name (into the organization), client ID, kind (Client, Free, Test), tags, access (Open, Suspended, Off, with "until" when timed), alert counts, people count, age, last active. Expanding a row shows its facts: people with their roles and access, created, first joined, invited, signed up free, became a client, recent activity, and the per-person activity link.
- Alert counts, as small round counts: red for projects off track or past target, amber for projects at risk, accent for open requests to neon1 (recommission asks, items waiting on neon1).
- Filters: kind, access, tag (any of), Show test. All kept in the address.
- Keyword search runs inside every organization's data: its name, people, projects, items, pages, file names, and activity. An invoice number finds the invoice first, as copied off a check: any case, spaced or dashed, with or without "INV". A matching organization shows the best snippet under its name.
- Selection: per row, "select all shown" (so selection works inside a filtered list), and a bar with: Add tag, Remove tag, Suspend, Turn off, Open, each with an optional "until" date and banner note. Per-row Actions adds the free-account actions (Promote, Keep), Make potential, Reset, Delete, and people actions (Suspend, Turn off, Open, Activity).
- Archive before purge (routes/archive.ts): Reset and Delete archive first for 0-30 days (real organizations, which also need who asked; erasure is due within a month of a request) or 0-90 (test). Delete hides the organization and shuts its people out; Reset clears its work now (keeping people, settings and workflows, or shared files if ticked) and copies what it cleared to `ARCHIVE#<tid>#<stamp>`. Archived, under the list in Clients (test ones only with Show test), restores either until its purge date; the minute pass then starts the two-step purge or drops the copy and the cleared files. A legal hold (Settings, super section) stops every purge and refuses new resets and deletions. Each action needs a fresh passkey or code check.
- New organization lives here.

## Access levels, one vocabulary for an organization and for one person

| Level | Meaning | Existing code |
|---|---|---|
| Open | Normal | |
| Suspended | Can sign in and read, can't change anything | `Tenant.suspended`, `Member.suspended` (suspension.ts) |
| Off | Can't open the organization at all | new `Tenant.off`, `Member.off` |

Suspended and Off take an optional `until`: the hourly pass lifts it then, writes the activity, and emails nothing beyond what lifting already sends.

## Tags

`Tenant.tags`: up to 20, lowercase letters, digits, and hyphens, up to 24 characters. super-only: never shown to the organization's own people. `Tenant.test` stays the switch that keeps an organization out of notices, clocks, and counts; the `test` tag is set with it. The 80 replayed cases use `["test", "case-<service>"]` and names like "[test] CSW-E01 Cedar Run Veterinary". `PATCH /orgs/:tid/meta { tags?, test? }`.

## Settings (`/all/settings`)

1. Service: free sign-up open or paused (the existing switch, moved here from Potentials), and Pause 1NEON (below).
2. Timers and reminders: every timer the portal runs, with its value and where it is stated. Timers written into the terms, privacy policy, or FAQs show that source. No timer is editable here.
3. Workflows and blueprints: neon1's built-in workflows (Core, Established, Full) and type mappings, read here, and neon1's own blueprints offered to every organization. Later phase.

## Pause 1NEON

A 1NEON-wide read-only switch for security containment (a suspected stolen session or a data bug) and write-freeze migrations. While on: every write but super's is refused with one message; the sign-in page and every portal page show the banner; `GET /status` (public, cacheable 30 s) reports it, so neon1.tech shows the same banner and the admin console shows it under Signals. Optional "until". Turning it on or off needs a confirmed session and is written to activity.

The switch lives in 1NEON, where the data and super's confirmed session are; the admin console reads it. Writing it from admin would give the admin stack write access to 1NEON's table, which it doesn't have today.

While it's on, no timed pass deletes, suspends, or emails clients, and no automatic charge runs. When it ends, the free-account, inactivity, archive, and unconfirmed sign-up clocks leave the paused time out (`afterPauses`; the pause row keeps past `spans`). A charge whose day passed during a pause is marked held on its invoice and waits for neon1's Charge button, which schedules it with the usual notice. Invoice due dates don't move; paying stays open throughout.

## Activity

Every Clients action writes an audit event in the organization it touched (`org.tagged`, `access.off`, `access.on`, `access.suspended`, `platform.paused`, ...). Per-person activity is the organization's activity filtered to that person.
