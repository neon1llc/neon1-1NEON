# Spec: a set rhythm for status updates, with reminders and "Update missing"

Status: ready to build, not built. Written December 22, 2026.

Each project in delivery gets a day by which its next status update is due. neon1's lead engineer is reminded on that day, nudged twice if nothing is posted, and the project says "Update missing" in words when an update is well past due. A small-business client can see at a glance whether the project is on track and whether neon1 has said so lately.

## Prior art

Linear's project updates, checked against [its own docs](https://linear.app/docs/initiative-and-project-updates) on December 22, 2026:

- Each update carries a health: On track, At risk, or Off track. The newest shows on the project's Overview, and older ones in its activity.
- Admins turn reminders on for the workspace: daily, weekly, every two weeks, or a custom schedule, on a chosen day and hour in the lead's time zone. Each project follows the workspace default, uses its own schedule, or never reminds.
- Reminders go only to the project lead, and only for active projects in the In Progress category. With no update, nudges follow 1 working day later, then 2 working days after that.
- A project shows "Update Missing" only when its last update was On track and it is overdue by one reminder cycle plus 3 days. A dashed outline marks a slightly late update; a long-late one turns its health grey. Completed projects and those set to never say "No update expected".

What 1NEON already has: status updates with health in the Updates lens (`components/Updates.tsx`), posted as `update` items that set `Project.health` with `assessedBy` and `assessedAt` (`routes/items.ts`), and the health shown on Overview, Projects, and the status report. Nothing asks for the next one.

Where this spec differs from Linear, and why:

- No daily rhythm. A small-business project with a daily status update is noise for the client; weekly and every two weeks cover it.
- Grey alone would say "late" by color. 1NEON never shows state by color alone (`docs/DESIGN.md`, Due), so a long-late health also reads "Last update Dec 1" in words.

## What changes

### Data model

On `Tenant` (organization settings) and on `Project`, the same optional shape:

```ts
/** How often a status update is due. "default" (project only) follows the organization */
export const UpdateCadence = z.object({
  every: z.enum(["weekly", "biweekly", "never"]),
  // ISO weekday the update is due: 1 Monday to 5 Friday
  day: z.number().int().min(1).max(5),
  // Hour the reminder goes, in the organization's time zone, inside its sending hours
  hour: z.number().int().min(9).max(17),
});
// Tenant
updateCadence: UpdateCadence.optional(),     // missing reads as { every: "weekly", day: 5, hour: 10 } for client orgs, "never" for free accounts
// Project
updateCadence: z.union([z.literal("default"), UpdateCadence]).optional(),   // missing reads as "default"
```

One reminder row per project, `REMIND#updates#<pid>` under the tenant, holding `dueAt`, `remindedAt`, and `nudges` (0 to 2), so a pass that runs twice sends once, the same way `REMIND#decisions` works in `routes/reminders.ts`.

### Pure rules (`packages/domain/src/cadence.ts`, new)

```ts
export type UpdateState = "none" | "fresh" | "due" | "late" | "missing" | "stale";
export function cadenceOf(project, tenant): UpdateCadence           // project's own, else the organization's, else the default above
export function expectsUpdates(project, lane, closed): boolean        // false when every is "never", the project is closed, paused, ended, in Trash,
                                                                      // or its lane's step is before "build" (Needs has nothing to report yet)
export function updateDueAt(lastUpdateAt, cadence, timeZone): string  // the first due weekday at the hour after the last update; the first one counts from stageEnteredAt into build
export function updateState(project, lastUpdate, cadence, now, timeZone): { state: UpdateState; dueAt?: string; lastAt?: string }
```

- `fresh`: before the due time.
- `due`: past the due time, under 1 business day.
- `late`: 1 business day or more past due. The health keeps its color and gains a dashed outline.
- `missing`: past due by one cycle (7 or 14 days) plus 3 days, and the last update was On track. At risk and Off track already ask for attention, as in Linear.
- `stale`: past due by two cycles, whatever the last health. The health reads "Last update Dec 1" beside it.
- `none`: `expectsUpdates` is false.

Business days use the existing `businessDaysBetween` and the organization's time zone (`todayIn`).

### Reminders (`apps/api/src/routes/cadence.ts`, new, in the scheduled pass)

The pass that already runs every minute (`infra/modules/api/main.tf`, `rate(1 minute)`) calls one more job, at most once an hour per organization:

1. For each project where `expectsUpdates`, at its `dueAt` hour: one email to the lead engineer (`ProjectRole` `lead_engineer`; with none on the project, to neon1 through `alertNeon1`).
2. With no update since, a nudge 1 business day later, then 2 business days after that. Then nothing until an update is posted.
3. Posting a status update clears the row and sets the next `dueAt`.

Reminders are for neon1 only: the client never gets one. The client sees the state on the project. The mail is a `factMail` under a new notification group, on by default:

```ts
{ id: "cadence", label: "Status update reminders", hint: "A project you lead has a status update due", level: "normal", email: true, match: (a) => a === "update.due" }
```

### UI placement

- **Overview**: under Next step, one line beside the health: "Next update due Friday, Jan 9" while `fresh` or `due`; "Update due 2 days ago" while `late`; "Update missing" while `missing`; "Last update Dec 1" while `stale`; nothing while `none`. The line links to Updates with the writing box open and health picked last time.
- **Projects and All clients**: the Health column adds "Update missing" or "Stale" as a word after the health, and the Health filter gains "Update missing". Worst first counts `missing` and `stale` after Off track.
- **Updates lens**: above the writing box, for editors only, "Your next update is due Friday. Pick a health and say what changed."
- **Settings, Organization card** (neon1 only): a "Status updates" row with Every (Week, Two weeks, Never), Day (Mon to Fri), and Time. **A project's "..." menu**: Status updates opens the same three controls with "Use the organization's" first.
- The dashed outline is `outline: 1px dashed` in the health token's own color. No new tokens. Every control is `--ctl-h` and `--hit` on touch.

### Copy

- Reminder email headline: "{project key}'s status update is due today"
- Figure: "Last update: {health}, {date}"
- Body: "Say how {project} is going and pick On track, At risk, or Off track. {client} reads it on the project's Overview."
- Button: "Write the update"
- Nudge headline: "{project key}'s status update is a day late" and then "{project key}'s status update is 3 days late"
- Small print: "You lead this project. Status update reminders are in Notifications."
- Settings hint: "When a status update is due on projects in delivery. The lead engineer is reminded on the day."
- Never selected: "No update expected" on Overview, as in Linear.

## Tests

Domain (`packages/domain/src/cadence.test.ts`), with fixed clocks in New York and Los Angeles:

- `cadenceOf` takes the project's own, then the organization's, then the default.
- `updateDueAt` lands on the right weekday and hour across a daylight saving change (March 8 and November 1, 2026).
- `updateState` gives each of the six states at its boundary: one minute before due, 1 business day after, cycle plus 3 days with On track (`missing`) and with At risk (stays `late`), two cycles (`stale`).
- `expectsUpdates` is false for never, closed, paused, ended, Trash, and lanes before build.

API (`apps/api/src/cadence.test.ts`):

- One reminder on the due hour, then nudges on business days 1 and 3, then none. A weekend in between moves the nudge to Monday.
- Running the pass twice in the same hour sends once.
- Posting a status update clears the row, and the next reminder is a full cycle later.
- No lead engineer: neon1 gets the alert instead.
- The client's people get no reminder, and nobody does when the project is paused or ended.
- Only neon1 can change the organization's cadence; anyone who can write on the project can change its own (`authorization-matrix.test.ts`).

Web:

- Overview shows each state's words; `missing` and `stale` never depend on color (`layout/` picture with colors removed).
- The Health filter's "Update missing" lives in the address (`?health=missing`).
- `scripts/mail-samples.ts` writes the reminder and both nudges for review.

## Open questions

1. Should the client's sponsor be able to turn a project's updates off? This spec keeps cadence with whoever can write on the project.
2. Should a missing update also show on the client's Home in Needs you? This spec leaves Home alone, since the update is neon1's to post.

## Not in this spec

Initiative updates across projects, Slack delivery, and comments on an update (the Updates thread already takes replies).
