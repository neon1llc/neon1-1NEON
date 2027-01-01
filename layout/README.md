# Layout checks

Six checks open the portal on the MATRIS fixture, in a real browser, with a fixed clock, as every kind of person. They run in CI (`ci-layout`) every night, on pull requests and on manual runs (`gh workflow run ci --ref <branch>` checks a branch), and fail on any finding; inputs that already passed in an earlier run reuse that result. A push to dev runs the ones its change reaches (see "What a push is tested on").

| Command | What it does | Fails on |
|---|---|---|
| `npm run layout` | Measures 117 screens in five windows (two desktop Chromes, desktop Safari, an iPhone, an Android phone) and four looks | Spacing off the scale, parts off center or out of line, uneven insets, card heads off their card's edge, columns that stagger, overlaps, cut text, sideways scrolling, touch targets under 44px, page errors |
| `npm run layout:print` | Prints one of each document kind, and Home with its menu open, from three looks with motion on | A blank page, gray paper, pale text, frame or a menu left on the page, content cut off, or a font not embedded |
| `npm run layout:press` | Presses every kind of control from a fresh screen, then measures what opened | A control that does nothing, is covered, or raises an error, and anything above in what it opens |
| `npm run layout:states` | Opens every screen, presses each kind of control once, and puts what is there and what opens through rest, hover, focus, and held down in all twelve themes (`-- --since dev` keeps it to what a change reaches and lists it; `--report file.html` pictures it) | Words or an icon that can't be read, a control that moves under the pointer, shows no focus, or does nothing, and a changed rule no screen draws. The control, the theme and state, and the presses that lead there are named. `states.yml` runs it before a change can reach dev |
| `npm run layout:chaos` | Reaches a state by a path (a switch of look, a reload, a double press, Back, a rotation, a late clock or font, a failed read) and again by a fresh load, then compares every visible element | Any box, color, opacity, size, or element that differs between the two; a page left locked, focus lost after a panel closes, an aria state that disagrees with the page, sideways scrolling, an animation that never ends, page errors |
| `npm run layout:sweep` | Sets every phase, health, sort, search, and grouping together on phones, opens and focuses every control, and zooms every board by menu, pinch, trackpad, and drag | The wrong cards, a card or column that can't be seen whole, a filter with no way to clear it, a blank result, a control whose size, border, or corners change, a title or prompt shown as a choice, a focus ring cut off |
| `npm run layout:scale` | Opens 16 screens at 1440 and 1920 wide, with Controls and Content each at 50 and 150, and reads them with the shared `scale-audit.mjs` in `@neon1llc/tokens` | A side margin under the shared one, a title smaller than the text under it, and any text, icon, control, or gap that does not follow its slider |
| `npm run layout:menu` | Opens the menu in eleven windows, steps Controls from 50 to 150, and measures its shared lines, at rest and with Sign out or Preferences opened | An edge, icon, name, or inset off its line, a part that is cut off or touches another, or a press that lands on something else |
| `npm run layout:size` | Opens the main screens at Controls/Content 50/150, 150/50, 50/50, 150/150 on a phone and two desktops, Sentinel and Matrix | Sideways scrolling or a box past the right edge that 100/100 does not have, a script error, a bar that moves between content 50 and 150 |
| `npm run layout:first-load` | Films the first 3.5 seconds of two screens from nothing saved and from a saved Controls/Content 150/50 and 50/150 | Neo, the bars or the rail blinking in, moving after they show, a theme flash, a layout shift, a spinner under 150ms |
| `npm run layout:no-scripts` | Drops the connection after the page itself arrives, four ways, then brings it back; also a slow load | No message, no way to try again, a retry that doesn't open the portal, the message showing while a slow page is still loading |
| `npm run layout:calendar` | Presses Add to calendar on every dated thing in Home's month, in Chrome and Safari, desktop and phone, and reads each file | No file, a broken file, a wrong day or time, a missing link back, an amount in the file, or nothing said about the file being a copy |
| `npm run layout:calendar-feed` | Walks Subscribe on Home's calendar in Chrome and Safari, desktop and phone: the ask for a second step, the address shown once, Account safety, Replace, Turn off | An address made without a second step, shown twice, or shown in Account safety; a step that does nothing; a part past the panel's edge |
| `npm run layout:playback` | Walks Play it back in Chrome, Safari's engine, and Firefox, wide and on a phone: a past day, the keyboard, Play and Escape, Back, a reload, a second tab | The board not following the day, a play that can't be stopped, a date line lost on Back or a reload, one tab moving the other |
| `npm run layout:pictures` | Compares the main screens with the pictures in `baselines/` | Any visible change: color, weight, a part that moved or went missing |

Run `npm run layout:build` first. Narrow a run with `--only <regex>`, `--screens iphone`, and `--looks matrix-dark`.

## Chaos

`npm run layout:chaos -- --core` is the small slice CI runs. The whole test: `--screens desk,desk-webkit,phone,iphone`, narrowed with `--only <regex of screens>` and `--seq <regex>`; `--list` names the sequences. Motion is on and the window is real, unlike the other checks. A difference counts only when a second run shows it again. Each one saves `layout/chaos-out/<window>-<screen>-<sequence>-{path,fresh}.png`. A new way of reaching a state is a new entry in `chaos/sequences.mjs`; a new overlay is a line in `TRIGGERS`.

## When one fails

- **A measurement:** fix the shared token or component, not the one screen. If the design is right as it is, add it to `exceptions.mjs` with the reason.
- **A picture you meant to change:** download `layout-pictures` from the failed run, look at the full-size pictures, and copy its `baselines/` over `layout/baselines/` in the same commit. Baselines come from CI's machine, because fonts draw differently on a Mac.
- **A picture you didn't mean to change:** that is the regression.

## What a push is tested on

Each finished change ships on its own, so a push to dev runs the browser checks that change can touch, and the whole run follows at night.

- `scripts/affected.mjs` compares the commit with the one the last night recorded. A screen is picked when it ran a function that changed, or a function that reads a value that changed, or when it draws everything a changed style names. The run's summary gives the reason for each. Types, unit tests, builds, the secret scan, and the Terraform checks always run.
- The night (`nightly.yml`) runs everything on dev and records what each check reaches (`scripts/reach/record.sh`). A check that fails at night runs whole on every push until it passes.
- **The whole run comes first** for sign-in, payments, privacy, saved records, and package changes (`CAREFUL` in `scripts/reach/rules.mjs`), for code that runs as the app loads, for a file no rule knows, and when there is no map from the last week. Sign-in, payments, privacy, and saved-record code counts as tested once the whole run has passed on it. `ci-layout` is then skipped on the push, and `release-control` starts the whole run before main moves.
- A new check goes in ci.yml, in `SUITES` (`scripts/affected.mjs`), and in `record.sh`; `scripts/affected.test.mjs` and the nightly map fail when one is missing.
- To see what a change would be tested on: `node scripts/reach/latest.mjs && node scripts/affected.mjs --map reach-map.json` on a commit, after `npm ci`.

## Keeping it complete

- A new screen or state gets a line in `cases.mjs`.
- After neon1.tech's shared styles, scripts, or fonts change, run `layout/sync-site.sh <path to neon1-site>`. `site/PIN` is the neon1-site commit they came from. `site/shared/neon1.css` is the exception: `site.mjs` reads it from the `@neon1llc/tokens` package.
- Neo's panel is neon1.tech's own and is checked there.
