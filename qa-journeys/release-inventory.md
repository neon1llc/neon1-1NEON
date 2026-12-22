# Release qualification inventory

## Baseline

- Repositories: `neon1-1NEON` and `neon1-site`
- Comparison: freshly fetched `origin/main..origin/dev`
- 1NEON dev: `c6559f9`, 60 non-merge commits ahead
- neon1-site dev: `c85d0d49`, 18 non-merge commits ahead
- Coverage status records the local dev evidence collected for this lane. Automated source tests do not count as a completed user journey.

## 1NEON

| Change | Journey and role | Status and evidence |
|---|---|---|
| Local sign-in and interactive demo now expose operator, client admin, and client editor personas | Open the demo, choose each person, reach their starting workspace | Passed for three demo roles. 48-case render matrix covers Chromium/WebKit desktop and phone, Sentinel/Matrix, light/dark (`portal-role-matrix.jsonl`). Separate local route smoke covered admin/editor workspace, board, projects, FLOW-1, SEC-1, files, people, settings; operator All clients, Potentials, profile; reload and navigation history. No JS errors. Viewer and free account are absent from local demo seed. |
| New project starts by choosing Workbench, Quick fix, Build a proposal, or NEON, then asks what kind of work; adds APP and MOD templates | Client admin or operator starts each project path; editor checks the resulting work | Failed/incomplete: twice from fresh admin sessions, `/projects/new` opens a form asking “How do you like to see the work?” (Page/Board/Timeline/Steps). The promised Workbench/Quick fix/Build a proposal/NEON first choice is absent; “What kind of work?” is hidden under collapsed “More about it.” No project was submitted. Screenshot `portal-admin-new-project.png`. |
| Workbench projects use a shared page for notes, tasks, and files; users can switch between Workbench and NEON | Admin creates or switches a project; editor writes and completes work; viewer reads | Not covered yet. |
| Projects add Page, Board, Timeline, and Steps lenses, with the next action visible | Admin/editor opens the same project in each lens; viewer reads; Back/Forward preserves the project | Not covered yet. |
| Home becomes a per-organization, per-device card grid with move, resize, presets, Hide, Tidy up, and reset controls | Admin rearranges desktop and phone Home; editor uses a trimmed layout; viewer uses defaults | Not covered yet. |
| Home adds grouped View controls, urgent/suggested/knowledge badges, Overdue and blocked, Projects by layer, and Shortcuts | Each client role opens View and follows an urgent item to its source | Not covered yet. |
| Board cards move by hold-and-drop; phone presets and card padding change | Editor moves a card on phone and desktop; admin checks the resulting board | Not covered yet. |
| Notifications support Mark all read, individual reads, and exact destination links | Each role opens one notification, follows its deep link, then returns with Back | Not covered yet. |
| Profile and organization settings add personal, business, and company LinkedIn/site links | Admin updates organization details; editor checks People; external links open correctly | Not covered yet. |
| Service agreement 2.4 changes review, payment, pause, deposit, ending, and legal terms; old signatures retain their edition | Admin reviews and signs exact current text; operator verifies immutable signature text and older edition | Not covered yet. |
| Proposal options state the default deposit; approvals bind the reviewed revision and terms | Editor reviews options; admin approves one; operator verifies the recorded revision | Not covered yet. |
| Execute/Normalize add delivery, client review, waiting, pause, ending, and defect-period records | Operator records handover; admin reviews; editor checks the requested client action and notice | Not covered yet. |
| Client can dispute part of an issued invoice; undisputed amount remains due; one overdue reminder is added | Admin disputes a portion; operator responds; admin pays the undisputed balance | Not covered yet. |
| Suspensions, recommission requests, and conversion between client and potential preserve organization identity and work | Operator suspends/recommissions or converts; affected member reads the banner and requests return | Not covered yet. |
| Inactive organizations and free accounts gain automatic suspension notices and clocks | Operator reviews notices and inactivity state; free account checks its own limits and path back | Not covered yet. |
| A third automatic chat mute suspends an account for abuse | Editor reports or sends a flagged message; operator reviews the mute and suspension; affected member reads chat | Not covered yet. |
| Operator chat inbox includes every organization, search, and Potentials filtering; organization selection is tab-local | Operator switches organizations in two tabs and filters clients/potentials | Not covered yet. |
| Trin answers from an organization's own work and cites linked sources; panel can open when Neo is off | Admin asks a synthetic question and follows a citation; verify no unrelated organization is exposed | Not covered yet. No paid or live model call has been made. |
| Role names, suspended free-account reads, member links, and own-person display change | Admin/editor/viewer exercise People and account banners; operator checks names and role copy | Render-only role coverage passed; changed People and suspension journeys not covered. |
| New notification, agreement, proposal, home, page, suspension, and Trin routes and models | Exercise each route as the permitted role; try a denied role/object and a stale deep link | `npm run check` passed: 140 domain, 523 API, 287 web tests. Only workspace/projects/board/files/people/settings and operator Potentials routes were smoke-driven; other UI/API journeys, role denials and stale destinations not covered yet. |
| Older saved themes, deep links, and project records remain usable after adding family/mode and workflow/lens fields | Load production-era `business`/`lamp` theme keys with no shared flag, old `/faq` and `/help` URLs, and projects without workflow/lens | Passed locally: both URLs redirect to FAQs; legacy keys resolve to Sentinel dark (`data-look=desert-of-the-real`) and migrate mode to dark without setting shared choice. Seed projects omit workflow/lens and FLOW-1/SEC-1 detail pages load. `portal-upgrade-probes.log`. |
| Mobile organization chooser and Home View fit above tabs/keyboard; touch no longer focuses the chooser | Admin opens and closes both controls on phone, with keyboard, outside tap, Back, and Escape | Home View interaction passed in Chrome phone emulation: first touch opens, Escape closes and returns focus, Enter opens/closes, reload starts closed, no JS errors (`portal-home-view-mobile.jsonl`). Organization chooser, outside tap, and Back/Forward from the open control not covered. Render-only phone matrix passed. |
| Shared arrow, footer, booking link, legal copy, and page spacing changes | Client/prospect follows disclosure, footer, booking, and legal links on desktop and phone | Not covered yet. |
| Public sample, guided walkthroughs, and demo entry remain available | Prospect plays every walkthrough from a clean browser on desktop and phone | Passed: all 50 walkthrough runs reached their end across desktop and phone, including the 21 stories, scenario engagements, and demo looks (`portal-walkthroughs.log`). |

## neon1-site

| Change | Journey and role | Status and evidence |
|---|---|---|
| Landing and services add Custom software and Modernization; security copy and contact topics change | Prospect opens each service, follows Full description, and chooses a contact topic | Failed: both new Full description links return 404 twice from fresh local sessions. `site-dev-software-guide-404.png`, `site-dev-modernization-guide-404.png`. `make check` fails on both missing paths; clean `origin/main` check passes. |
| Landing lists six service cards while the committed behavior check and shared brief specify four service categories | New visitor understands the service offer and can distinguish the four core categories from related work | Failed check contract: `make behavior` expects four `.pitch-services a` elements; dev renders six. The isolated check fails twice on dev and passes on main. Screenshot: `site-dev-home-first-screen.png`. Reconcile service taxonomy and the test expectation before release. |
| Accounting and dermatology cases add rounded outcomes and subcontractor disclosure | Prospect opens each case and reads scope, result, and attribution | Not covered yet. |
| Shared arrows, native dropdown fallback, disclosures, shared footer, and phone footer separators change | Visitor opens/closes disclosures and dropdowns, navigates the mobile menu, and uses footer links | Site behavior suite passed its menu, disclosure, footer, touch-target, and keyboard checks except the six-versus-four service count assertion. |
| Contact/report-bug/feedback shell and hidden bot-field behavior change | Visitor submits valid, invalid, delayed, and oversized synthetic inputs | Site behavior suite passed contact, report-bug, and feedback checks. No real submission was sent. |
| Knowledge Center form fields/signature blocks and generated metadata change | Reader opens an agreement form, checks signature blocks, and follows generated metadata | Not covered in a rendered PDF journey. Site `make check` tests generated metadata and static pages. |
| Shared type/theme/footer files affect 1NEON sign-in and public pages | Visitor loads both surfaces in Sentinel/Matrix and light/dark, then navigates Back/Forward | Site render checks passed across both families and modes; portal 48-case render matrix also passed. |
| History restoration changes across landing, Knowledge Center, blog, and forms | Visitor scrolls, follows links, uses Back/Forward, and reloads in Chromium and WebKit | Passed: 158/158 Chromium and WebKit history cases, including landing, menus, service/case links, knowledge, blog and reload positions (`site-dev-history.log`). |
| Budget and performance baselines change | Visitor loads the landing and site assets within the published size budget | `make budget` passed at 8,150 KB of 8,192 KB. |
| Sitemap, llms.txt, dev sign-in configuration, and CI metadata checks change | Verify generated outputs and dev sign-in route | Source/automation changes are not all user-visible journeys. `make content` outputs were restored after checks to keep this lane source-read-only. |

## Paths and changes accounted for

The full path comparison includes 1NEON API/domain/web, legal/help, dev infrastructure, design documentation, fixture and CI budget changes; neon1-site includes shared CSS/HTML, form and Knowledge Center generators, behavior/performance/history scripts, metadata checks, and generated navigation data. CI-only, tests-only, and documentation-only changes are accounted for but do not get a separate end-user journey.
