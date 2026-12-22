# PM features

## Hours near the estimate's high end

On an hourly estimate, hours that reach 80% of the high end (`HOURS_NEAR_PERCENT`, domain `billing.ts`) or the high end itself are said once, in one line: "12 of 15 hours: 80% of the high end". The pure state is `hoursBurn` (ok, near, at), built on `hoursStanding`, so no-charge hours stay out and a fixed price has none. Hours and the status report show the line, an amber bar fill at near and red at the end, and a mark (a triangle, then an octagon) so color is never the only cue; neon1 gets "Send a revised option" and the client "Review the revised option" only where the existing Revise terms flow (Needs, `#options`) has something to open. Logging hours (`routes/items.ts` → `lib/hoursBurn.ts`) writes the project's activity line (`hours.near`, `hours.at`), sends neon1 its operator notice through `alertNeon1`, and tells the decision maker once at 80% (`hours.warned`, a billing notice that follows their choices and the dev guard). A marker row per decision and line keeps it to once; a revised option approved as a new decision starts the count again. References, from memory of their documented behavior and not re-fetched: Harvest's project budget alert (a percent threshold, 80 by default, emailed once to the project manager), Toggl Track's project estimate alerts (a percent of the estimate, with the bar changing color past it), and Float's over-budget flag (state in words and color together).
# Project management features

One short paragraph per feature: what it does and what it took from where.

## Assigned to you, due soon

Home's Needs you opens with the signed-in person's open work that is overdue or due within seven days, overdue first and then soonest, five rows with the project key, each opening the item in place, and a link to the rest in the project's Work view filtered to them. A daily email on business days, within the organization's sending hours, names what is overdue or due by the next business day, one a person, off under Work due in Notifications. The rule is one pure function in the domain (`assignedDueSoon`, `assignedForEmail`), read by the workspace route, the email pass, and the tests. Taken from Linear's My issues (own work, grouped by when, in the inbox), Asana's My tasks (overdue and upcoming sections), and Todoist's daily overdue digest (one email a day, only what is due).
# Project management features: what each took from where

One short paragraph per feature: the references it learned from and what it took in.

## Move work to another project

Jira's Move issue and Linear's change of team set the shape: the item keeps its identity and history, fields the new project doesn't have are dropped and named, and labels follow by name. Jira's Move also warns when sub-tasks or links won't make the trip; here the sub-items go along and the dropped relations are counted in both projects' activity. GitHub's issue transfer showed that comments and files belong to the item and must travel with it. Plane keeps cross-project work out of the move itself (no shared deliverables or parts), which is why those are cleared here. Items in 1NEON have no per-project number, so the line reads "moved from PRJ-1 to PRJ-2" by project key.
