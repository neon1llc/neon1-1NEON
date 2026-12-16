# Layout checks

Three checks open the portal on the MATRIS fixture, in a real browser, with a fixed clock, as every kind of person. They run in CI on every push (`ci-layout`) and fail on any finding.

| Command | What it does | Fails on |
|---|---|---|
| `npm run layout` | Measures 117 screens in five windows (two desktop Chromes, desktop Safari, an iPhone, an Android phone) and four looks | Spacing off the scale, parts off center or out of line, uneven insets, card heads off their card's edge, columns that stagger, overlaps, cut text, sideways scrolling, touch targets under 44px, page errors |
| `npm run layout:press` | Presses every kind of control from a fresh screen, then measures what opened | A control that does nothing, is covered, or raises an error, and anything above in what it opens |
| `npm run layout:pictures` | Compares the main screens with the pictures in `baselines/` | Any visible change: color, weight, a part that moved or went missing |

Run `npm run layout:build` first. Narrow a run with `--only <regex>`, `--screens iphone`, and `--looks matrix-dark`.

## When one fails

- **A measurement:** fix the shared token or component, not the one screen. If the design is right as it is, add it to `exceptions.mjs` with the reason.
- **A picture you meant to change:** download `layout-pictures` from the failed run, look at the full-size pictures, and copy its `baselines/` over `layout/baselines/` in the same commit. Baselines come from CI's machine, because fonts draw differently on a Mac.
- **A picture you didn't mean to change:** that is the regression.

## Keeping it complete

- A new screen or state gets a line in `cases.mjs`.
- After neon1.tech's shared styles, scripts, or fonts change, run `layout/sync-site.sh <path to neon1-site>`. `site/PIN` is the neon1-site commit they came from.
- Neo's panel is neon1.tech's own and is checked there.
