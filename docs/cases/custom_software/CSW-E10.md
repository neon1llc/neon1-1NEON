# CSW-E10: A union local's member portal pauses, narrows, overruns its cap and leaves a deletion unproven

Local 214 (1,240 members, 27 staff), custom software, chaos, established -> full workflow, 2027-01-04 to 2027-09-30.

A union local opens a free account to fix member sign-in, hits the free limits, and becomes a client for a capped member portal. The board goes silent, the project pauses, the treasurer changes, a live member export arrives from the old IT firm, outside vendors stall, and a launch breaks login. An invoice is partly disputed and credited, work ends on notice, and a deletion request cannot be proven complete.

Replay: 291 events, 285 calls. 240 native, 34 workaround, 14 gap, 3 outside 1NEON. 4 access events missing.

Access records: 3. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni | super | lead_engineer | One engineer. Out sick three workdays in April. |
| Dana Hall, Member Services Coordinator | admin | sponsor | Eastern time, office laptop. Leaves the union in March but keeps emailing for a few weeks after. |
| Rafi Jones, Assistant Treasurer, Treasurer from March | admin | decision_maker | Shared finance laptop, limited daytime hours, cannot join calls before 5 p.m. Eastern. Wants a ceiling stated and kept. |
| Lupe Vega, Member Organizer | editor | tech_contact, stakeholder | Pacific time, phone-only on an iPhone, Spanish preferred. Tests by calling and screen-sharing her phone. |
| Jay Cole, Records Steward | editor | stakeholder | Uses NVDA with Firefox on Windows. Cannot review long PDFs on a phone. |
| Mateo Ruiz, Election Committee Chair | editor | stakeholder | Runs the separate election calendar on a union-managed shared laptop. Leaves the office in May. |
| Omar Bell, Office Systems Administrator | editor | tech_contact | Opens tickets with outside providers, each with a two-day queue. Owns the union's repository, cloud and domain accounts. |
| Elena Park, Recording Secretary until February | editor | stakeholder | Left the union in February; her account on the election calendar is still active. |
| Priya Shah, Support Engineer, Harborline Identity Services | outside 1NEON | vendor | Outside vendor support, Eastern business hours only. Never signs in to 1NEON. |

## Sources

- **S1** [U.S. Government Accountability Office, audit report on a failed system replacement (GAO-24-107223, September 2024)](https://www.gao.gov/products/gao-24-107223) (large)
  1. "the new system required an additional 564,770 hours of labor to complete tasks in 2021 alone"
  2. "the system cost at least $40 million—triple BLM's original estimate"
  3. "was fully deployed 4 years later than planned"
  4. "BLM did not have an approved baseline for the system until over 2 years into the effort"
  5. "relying instead on paper records"

## Log

### Mon, Jan 4, 2027

- 9:05 AM Dana Hall: Dana signs up on the Local 214 office laptop and names the account after the union. `POST /auth/signup` "Dana Hall"
- 9:07 AM Dana Hall: `GET /me`
- 9:22 AM Dana Hall: `POST /t/{org}/projects` "Member sign-in repair"
- 9:30 AM Dana Hall: `GET /t/{org}/projects/{project:fix}`
- 9:44 AM Dana Hall: `POST /t/{org}/projects/{project:fix}/items` "Members cannot sign in to the dues page: repair it this month"
- 9:48 AM Dana Hall: `PUT /t/{org}/requests/assessment`
- 10:13 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items/{item:ask}/triage`

### Wed, Jan 6, 2027

- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects` "Member services portal" (workaround) A quick fix that grows into a project cannot be converted. neon1 starts a second project and carries the reasons across by hand, so the quote, signature and request history stay on the old project..
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Why a two-hour sign-in repair cannot fix the repeat calls"

### Thu, Jan 7, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A synthetic roster, no live member data"
- 11:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Search must find a member by the name they actually use, including a nickname"

### Fri, Jan 8, 2027

- 9:15 AM Dana Hall: `POST /t/{org}/projects` "Election calendar"
- 9:48 AM Dana Hall: `POST /t/{org}/projects/{project:election}/items` "Candidate preference notes live here: union members only, neon1 not invited"
- 1:20 PM Dana Hall: Dana tries to bring in Lupe, Jay and Mateo at once. `POST /t/{org}/members/invite`
- 1:26 PM Dana Hall: `POST /t/{org}/members/invite`
- 1:31 PM Dana Hall: `POST /t/{org}/members/invite`
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No live member data in this project or in any test environment"
- 3:00 PM Lupe Vega: `GET /me`

### Sat, Jan 9, 2027

- 8:10 AM Jay Cole: `GET /me`
- 9:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Members phone to ask whether dues posted this month"
- 10:30 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A member who forgot their password cannot reset it without calling"
- 12:00 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Staff can find a member by name, nickname, or member ID"
- 12:30 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "A receipt row says what it is and whether it is expanded, for a screen reader"
- 1:30 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Show dues standing: paid through what month"
- 3:00 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Everything on a phone, with no pinch and zoom"
- 3:30 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Which of the old system's twelve screens does the hall office actually use?"
- 4:30 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Receipts should open as a page, not only as a long PDF"
- 6:00 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "A member should see their own record and nobody else's"
- 6:30 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Spanish labels on the member screens"
- 7:30 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Who is allowed to see dues standing: stewards, officers, staff?"
- 9:00 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Household linking: one record for a couple who both belong"
- 9:30 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Does the receipt show the amount, or only the date and the period?"
- 10:30 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A way to tell members the portal is down without a flyer"

### Sun, Jan 10, 2027

- 12:00 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "The old spreadsheet stays read-only until the portal is trusted"
- 12:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Export a list of members behind on dues for the stewards' meeting"
- 1:30 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Large type option on the receipt page"
- 3:00 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A member who changes phone number can update it themselves"
- 3:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Can the old system's member table be exported at all?"
- 4:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Show the last three dues payments, not only the latest"
- 6:00 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Every button has a name that makes sense read aloud"
- 6:30 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A plain-language error message when the member ID is wrong"
- 7:30 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Board wants a dashboard of dues collected per month"
- 9:00 AM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "How many members have no email address on file?"
- 9:30 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A call-back button for members who cannot find their receipt"
- 10:30 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "The portal works with the keyboard alone"
- 12:00 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Retire the paper receipt book for new members"
- 12:30 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "What does the identity provider need to approve a new sign-in address?"
- 1:30 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "A short video or phone script that shows members how to sign in"
- 3:00 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Reconcile the dues ledger against what the treasurer has on paper"
- 3:30 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Alternative text for every icon on the member screens"
- 4:30 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items` "Nothing is retyped twice between the old sheet and the portal"
- 6:00 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Remind members by text before their dues lapse"

### Mon, Jan 11, 2027

- 9:50 AM Dana Hall: After the board's last additions the project holds fifty open items, and the next one is turned away. `POST /t/{org}/projects/{project:main}/items` "Dues reconciliation by month, for the treasurer"
- 10:05 AM Dana Hall: Dana tries to send the synthetic roster as her 14 MB binary spreadsheet. `POST /t/{org}/docs` "member-roster-synthetic.xlsb"
- 10:20 AM Dana Hall: She exports a 280 KB CSV with invented names and no bank fields. `POST /t/{org}/docs` "member-roster-synthetic.csv"
- 10:22 AM Dana Hall: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`
- 1:20 PM Dana Hall: `POST /t/{org}/requests` **(gap)** no email to op.
- 1:40 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 1:45 PM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Tue, Jan 12, 2027

- 9:00 AM Rafi Jones: `GET /me`
- 9:06 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "Nothing above $41,600 starts without a change the board has approved"
- 9:15 AM Dana Hall: `PATCH /t/{org}/projects/{project:main}`
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Search only, with the spreadsheet cleaned first"
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Search and receipt lookup, with the spreadsheet cleaned first"

### Wed, Jan 13, 2027

- 4:20 PM Dana Hall: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "The board met last night and said no to both. Their words: each one mixes cleaning an unknown spreadsheet with building the portal, and nobody can price the ..."
- 4:40 PM Dana Hall: Dana tries to mark option A declined herself. `PATCH /t/{org}/projects/{project:main}/items/{item:opta}` (workaround) A client cannot decline an option. The board's no is a comment, and neon1 has to record the status..
- 4:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}` "Declined January 13: the board will not price build and cleanup together."
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}` "Declined January 13: the board will not price build and cleanup together."

### Thu, Jan 14, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/quote` "Repair the member sign-in loop"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search and receipt lookup, build priced apart from the spreadsheet"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Discovery call, three approaches, the quick-fix quote, the revised proposal and the deposit worked out"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Jan 15, 2027

- 2:03 PM Rafi Jones: Rafi tries to approve the two-hour repair before the agreement is signed. `POST /t/{org}/projects/{project:fix}/items/{item:fixq}/approve`
- 2:08 PM Rafi Jones: `GET /t/{org}/agreement`
- 2:10 PM Rafi Jones: He types 'Dana Hall', the name on the file Dana started, while signed in as himself. `POST /t/{org}/agreement/sign` **(gap)** {edition:agr} is not bound by an earlier call.
- 2:14 PM Rafi Jones: He retries from an older tab holding a copy of the agreement that has since been reissued. `POST /t/{org}/agreement/sign`
- 2:27 PM Rafi Jones: `POST /t/{org}/agreement/sign`
- 2:30 PM Rafi Jones: `GET /t/{org}/billing/method`
- 2:32 PM Rafi Jones: Saving a card normally opens Stripe's hosted page; a replay can't drive it, so dev's stand-in saves Stripe's test card. `POST /t/{org}/dev/pay-method` **(gap)** expected 200, got 404.
- 3:02 PM Rafi Jones: `POST /t/{org}/projects/{project:fix}/items/{item:fixq}/approve`
- 3:08 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:opt}/approve`

### Sat, Jan 16, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items` "Sign-in callback and password loop repaired, tested from an iPhone on cellular"
- 10:14 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:fix}`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:fix}/items/{item:fixstep}` "Members can sign in again. The loop came from an old callback address. Tested on an iPhone over cellular."
- 10:41 AM Rafi Jones: Rafi checks the repair from his phone and accepts it; the $320 is held on the local's saved card, not taken. `POST /t/{org}/projects/{project:fix}/handover/accept` **(gap)** not recorded: payment.held.
- 10:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:fix}`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices/{invoice:fixinv}/issue` **(gap)** not recorded: payment.received.
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/move`
- 12:20 PM Rafi Jones: With the free ceiling gone, Rafi invites the people the board named. Jay already has his own account, which he asked for instead of the shared laptop login. `POST /t/{org}/members/invite`

### Sun, Jan 17, 2027

- 9:00 AM Mateo Ruiz: `GET /me`

### Mon, Jan 18, 2027

- 9:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:20 AM Pradeep Tathineni: Finance asks for net-30 terms rather than the default due date. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 9:31 AM Pradeep Tathineni: Pradeep tries to shorten the terms after issuing and is stopped. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`

### Tue, Jan 19, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 3:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Wed, Jan 20, 2027

- 11:00 AM Omar Bell: `GET /me`
- 11:05 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Read-only export of the old member table from the previous IT firm: ticket 6620" (workaround) An outside firm's ticket, its promised date and who is chasing it live in the body of a task. Nothing records that the firm acknowledged, or marks the schedule effect when it misses..

### Sat, Jan 23, 2027

- 4:20 PM Omar Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:msp}` "Ticket 6620, January 23: the firm says the export needs approval from its former account owner, who left in December. No response date given."

### Mon, Jan 25, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:msp}/comments` "Omar, please ask the firm to escalate to a named person and to give a date in writing. As of today they have not acknowledged a response date, so the migrati..." (workaround) The unanswered escalation is a comment. No field shows that the firm has not committed to a date, who is chasing, or when the follow-up is due..

### Sat, Jan 30, 2027

- 1:30 PM Dana Hall: The board postpones the portal vote while it reviews the annual budget. Dana stops answering about member access and the export decision.
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Fri, Feb 5, 2027

- 10:00 AM Pradeep Tathineni: Pradeep asks whether he can pause yet. Five business days is too early. `POST /t/{org}/projects/{project:main}/pause`

### Sat, Feb 13, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`
- 10:25 AM Pradeep Tathineni: The March 15 target no longer means anything, so Pradeep clears it until work resumes. `PATCH /t/{org}/projects/{project:main}`

### Mon, Feb 15, 2027

- 11:54 AM Lupe Vega: `GET /t/{org}/projects/{project:main}` (workaround) Lupe, who works from a phone, did not see that the project was paused; she learned it when Dana forwarded her own copy of the notice. Nothing marks a pause to the people who only open the app..

### Mon, Mar 1, 2027

- 10:35 AM Rafi Jones: Dana's last week. Rafi, now treasurer, takes the decision from her and cannot tell which open requests carried her authority. `PATCH /t/{org}/projects/{project:main}`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Board position: the approved scope is search and receipts only; the dues dashboard is not approved" (workaround) A decision that is not a priced option has no record of its own. It is a sign-off item whose status is set by neon1..

### Tue, Mar 2, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`
- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging callback in the identity provider"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:25 AM Pradeep Tathineni: The union wants a longer review sequence than the Established lanes give it. `PATCH /t/{org}/projects/{project:main}`
- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cbk}` "Add the staging address as a callback so members and staff can sign in to the staging portal. Moved from March 19: the identity provider has not yet verified..."
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "MSP escalation, resume plan, workflow change, deliverable and parts"

### Wed, Mar 3, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Search and receipts"
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Part 1: member search"
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Part 2: receipt lookup"
- 3:40 PM Rafi Jones: Dana has left the union. Rafi removes her account. `PATCH /t/{org}/members/{user:dana}`

### Sat, Mar 6, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Create the portal repository in Local 214's GitHub organization"
- 10:40 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Review GitHub owners: the old IT firm's contractor is still an owner"

### Sun, Mar 7, 2027

- 8:40 AM Omar Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:gh}` "Contractor removed from the owner list at 08:30. GitHub's own audit log has the entry; the saved note is in Documents. The union's repository, not 1NEON, hol..."
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:repo}/comments` "Pull request 4 is open for member ID search: github.com/local214-portal/member-portal/pull/4. Rafi, you will not see the diff from here; the review is on Git..."

### Wed, Mar 10, 2027

- 9:20 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Blank page after sign-in on an iPhone over cellular" (workaround) A phone defect is a free-text task. Device, browser, steps and expected result are not fields, and a later retest cannot be linked to this run..
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member ID search build and pull request 4; staging callback defect, Safari repro, accent-insensitive search (day 1 of 3)"
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member ID search build and pull request 4; staging callback defect, Safari repro, accent-insensitive search (day 2 of 3)"
- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:blank}` "iPhone 13, Safari, cellular. White page after sign-in. Reproduced in Safari after eighteen minutes: the callback address registered at the identity provider ..."
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member ID search build and pull request 4; staging callback defect, Safari repro, accent-insensitive search (day 3 of 3)"

### Thu, Mar 11, 2027

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The new callback address waits on Harborline's ticket 7714" (workaround) The outside vendor's ticket number, promised date and next step are body text. Priya is not in the portal, and a missed promise leaves no mark..

### Mon, Mar 15, 2027

- 4:40 PM Priya Shah: Priya does not reply by March 15: the request landed in the wrong support queue. **(gap)** The promise was made outside the portal and broken outside it. Only a person reading the date notices..

### Wed, Mar 17, 2027

- 10:05 AM Omar Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:cbk}` "Staging callback set in Harborline's console on March 17 at 10:05. First sign-in worked on Omar's laptop. Environment: staging only." (workaround) The identity console and the deployment are outside the portal. The task says it was done; it cannot show it..

### Sat, Mar 20, 2027

- 3:30 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Search for 'Lupita' returns nothing"

### Sun, Mar 21, 2027

- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Make search ignore accents and extra spaces, and match a nickname to the legal name"
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Mon, Mar 22, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback configured with Omar, nickname handling and retest, receipt lookup API by the approved rule (day 1 of 4)"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback configured with Omar, nickname handling and retest, receipt lookup API by the approved rule (day 2 of 4)"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback configured with Omar, nickname handling and retest, receipt lookup API by the approved rule (day 3 of 4)"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback configured with Omar, nickname handling and retest, receipt lookup API by the approved rule (day 4 of 4)"

### Tue, Mar 23, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt lookup: show the amount, or only the date?"

### Wed, Mar 24, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt lookup test with two officers"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dues dashboard"

### Mon, Mar 29, 2027

- 10:20 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:rcpt}/comments` "A member may see the receipt date and the amount. Never a full card number, never a bank number, never a payment reference. That is the rule."

### Tue, Mar 30, 2027

- 3:40 PM Dana Hall: Dana, no longer with the union, still emails requirements. She tries to add one here and finds her account is off. `POST /t/{org}/projects/{project:main}/items` "Household linking"
- 3:50 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "Household linking: one record for a couple who both belong (Dana's email of March 30)" (workaround) An email request is typed in by someone else. The original sender, date and wording are only in the body..
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:hh}/triage`

### Thu, Apr 1, 2027

- 9:15 AM Pradeep Tathineni: Part 1 ends with the receipt test unfinished because the identity callback slipped. `PATCH /t/{org}/projects/{project:main}/items/{item:rtest}`
- 9:30 AM Rafi Jones: Rafi drops the dues dashboard from the release to keep member lookup on schedule. `PATCH /t/{org}/projects/{project:main}/items/{item:dash}`

### Fri, Apr 2, 2027

- 1:10 PM Omar Bell: `POST /t/{org}/projects` "Election results page"
- 1:15 PM Omar Bell: `POST /t/{org}/projects/{project:results}/items` "Reuse the member portal's sign-in callback"
- 1:20 PM Omar Bell: `POST /t/{org}/projects/{project:results}/relations`

### Sun, Apr 4, 2027

- 8:40 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "One-time dues reconciliation CSV export"
- 11:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg}` "A single export of dues by member so the treasurer can reconcile against the ledger. Warning from the estimate: the export would carry payment references, wh..." (workaround) The change record has time and cost but no section for the sensitive data it would touch. That warning is body text..

### Mon, Apr 5, 2027

- 12:30 PM Rafi Jones: Rafi says go ahead by email, then the board secretary says that was not a board vote. `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "Go ahead with the export. I wrote this by email as well."
- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "I am not starting anything on an email. The secretary says the board has not voted, so this stays proposed until the change is approved here by the named dec..." (workaround) The conflict is recorded as comments. The portal cannot show that the approver's own email and the board's position disagreed..

### Tue, Apr 6, 2027

- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg}` "Narrowed on April 6 to what the board voted: a two-hour review of the data model for the export. Not the export itself."
- 11:15 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change`

### Wed, Apr 7, 2027

- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Schema review for the reconciliation CSV export (board-approved two hours)"
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The export would include a payment token by default"

### Thu, Apr 8, 2027

- 10:20 AM Omar Bell: Omar receives a CSV from the old IT firm: it holds 14 live member rows and a masked card-number column. **(gap)** Nothing in the portal flags live member or payment data that arrives outside the agreed process, or starts containment or notice. The people involved make their own checklist..
- 10:26 AM Omar Bell: He uploads it before he has looked inside. `POST /t/{org}/docs` "member-table-export-from-old-firm.csv"
- 10:28 AM Omar Bell: `POST /t/{org}/docs/{doc:mspcsv}/done?p={project:main}`
- 10:32 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Live member rows and a masked card column arrived outside the invented-data rule" (workaround) The incident is a note. The file, the window it sat in the project, who opened it, who must be told and what was contained are separate records that nobody joins..
- 11:00 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "The old firm is asked to purge its copy and keep its ticket for the union's review" (workaround) The request to purge and the firm's reply are tracked as an item with a date. The firm's acknowledgement is not a state the portal knows..
- 11:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:20 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:mspcsv}?p={project:main}`
- 12:05 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "No live row was copied into the repository, staging or any laptop" (workaround) A hand-made checklist stands in for the incident procedure. It lists what was checked, not what could not be checked..

### Fri, Apr 9, 2027

- 9:30 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "The firm's written reply is on its side of ticket 6620; I have copied its words here. One attachment is deleted from the ticket store. They cannot say about ..." (workaround) The firm's answer is a document. 'Deleted, but we cannot confirm backups' has no state, so the incident looks closed or open and nothing in between..

### Mon, Apr 12, 2027

- 11:20 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "NVDA + Firefox on Windows: cannot tell which receipt row is expanded" (workaround) An accessibility session is a free-text check. Browser, screen reader, keystrokes and expected announcement are not fields..
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Demo of search and receipts"

### Tue, Apr 13, 2027

- 1:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:nvda1}/comments` "Changed the disclosure button's accessible name to 'Show receipt details' and added the open or closed state. Pull request 12: github.com/local214-portal/mem..."

### Wed, Apr 14, 2027

- 11:30 AM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "iPhone SE: the receipt button is below the fold and has no Spanish label"

### Thu, Apr 15, 2027

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt total is cut off at 320 pixels wide"

### Fri, Apr 16, 2027

- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt page, generated receipts, accessible disclosure button, narrow-screen and Spanish label fixes (day 1 of 3)"
- 1:00 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items/{item:clip}/comments` "Confirmed on a twelve-minute call while I shared my screen. The total wraps to two lines at 320 pixels wide, and the cents drop off the end." (workaround) Width and result are in a comment. A phone test is not recorded with the model, the width and what was seen..
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt page, generated receipts, accessible disclosure button, narrow-screen and Spanish label fixes (day 2 of 3)"
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt page, generated receipts, accessible disclosure button, narrow-screen and Spanish label fixes (day 3 of 3)"

### Sat, Apr 17, 2027

- 1:10 PM Pradeep Tathineni: Pradeep is sick and cannot give Monday's demo. No one else has access to the union's repository to cover.

### Sat, Apr 24, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging demo preparation and receipt page performance (day 1 of 2)"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging demo preparation and receipt page performance (day 2 of 2)"
- 5:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:demo}` "Shown over a call on staging: https://staging.local214-portal.example. The receipt page loaded in 4.8 seconds on the union's Wi-Fi."
- 6:05 PM Rafi Jones: Rafi records his partial approval himself, after the demo. `POST /t/{org}/projects/{project:main}/items` "Member search approved for the pilot; receipt lookup is not ready" (workaround) A partial approval is a free-text sign-off. It records neither what is approved nor what is held, and does not move any step..

### Sun, Apr 25, 2027

- 8:50 AM Mateo Ruiz: Mateo asks to use the same sign-in for the election calendar and the member portal, and tries to write it down as an option. `POST /t/{org}/projects/{project:main}/items` "Shared sign-in for the election calendar and the member portal"
- 8:55 AM Mateo Ruiz: `POST /t/{org}/projects/{project:main}/items` "Use the same sign-in for the election calendar and the member portal"
- 9:30 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:shared}/comments` "No. Election officers should not see member-services activity, and members should not see election work. Please keep the two apart."
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:shared}/triage`

### Mon, Apr 26, 2027

- 1:55 PM Elena Park: Elena, who left the union in February, signs in to her still-active account to look for a file. `GET /me`
- 2:10 PM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Access review: election calendar and portal people"
- 2:20 PM Omar Bell: Omar, an editor, tries to turn Elena's account off himself. `PATCH /t/{org}/members/{user:elena}`
- 2:30 PM Rafi Jones: `PATCH /t/{org}/members/{user:elena}`

### Wed, Apr 28, 2027

- 2:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mobile receipt fixes and the evidence for progress invoice 1 (day 1 of 2)"
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mobile receipt fixes and the evidence for progress invoice 1 (day 2 of 2)"
- 3:30 PM Pradeep Tathineni: 238 hours are logged against a ceiling of 260; the receipt export is not built. `PATCH /t/{org}/projects/{project:main}`

### Fri, Apr 30, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Sat, May 1, 2027

- 4:10 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "The board authorized twelve more hours within the original ceiling. It declined the 18 to 24 hour export itself. Please do not start it."

### Sun, May 2, 2027

- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clipped mobile receipt total fixed"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback retest after the staging change"

### Thu, May 6, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Show the payment processor's transaction ID on a member's receipt" (workaround) A request that came by phone is typed in by neon1. The caller, the time and the exact words are in the body..

### Fri, May 7, 2027

- 10:00 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:txid}/comments` "No. The processor's transaction ID is not for members to see. Declined."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:txid}/triage`

### Sat, May 8, 2027

- 11:30 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "The receipt PDF opens in a new tab and NVDA announces no title"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give the receipt PDF a real title"

### Sun, May 9, 2027

- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pdffix}` "Title added: pull request 22. Review asked for an error state when the receipt cannot be found."

### Tue, May 11, 2027

- 10:15 AM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "Invalid receipt ID: NVDA says 'Receipt not found' but focus stays at the top"

### Wed, May 12, 2027

- 2:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:foc}` "Moved focus to the error heading. First preview build was stale: https://preview-22.local214-portal.example served bundle 3c91e0 instead of the new commit."

### Fri, May 14, 2027

- 3:20 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items/{item:foc}/comments` "Repeated the invalid-ID flow with NVDA on Firefox. Focus now lands on the error heading and I hear 'Receipt not found, heading'."

### Sun, May 16, 2027

- 9:10 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Verify the app-store owner account: the old firm's email is still the recovery contact" (workaround) An outside support desk's case and its answer are body text. Whether it has answered, and by when, is not recorded..

### Fri, May 21, 2027

- 10:00 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items/{item:app}/comments` "Support confirmed May 21 at 10:00 that the union controls the account, and I removed the old firm's email as the recovery contact. The confirmation email is ..." (workaround) Proof that an outside account changed hands stays in the outside system..

### Sun, May 23, 2027

- 9:10 AM Rafi Jones: `PATCH /t/{org}/members/{user:mateo}` (workaround) Access is organization-wide, so making Mateo a read-only reviewer on the portal also makes him a read-only viewer on the election calendar; it cannot be taken away from the election project alone..

### Mon, May 24, 2027

- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "PDF title, error state and focus fix, build l214-0.8.6; unplanned callback repair after the registrar change"

### Wed, May 26, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Deployment checklist for production"
- 10:25 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Registrar domain transfer: identity review" (workaround) The registrar review and its answer are outside; this task records only Omar's reading of them..

### Sat, May 29, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The staging secret points at the test payment account" (workaround) The secret audit happens in the union's cloud console. The portal cannot hold, check or rotate a credential, only a note that someone did..

### Wed, Jun 2, 2027

- 1:00 PM Omar Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:dns}` "Registrar transferred the domain to Local 214 on June 2. DNS propagation took three hours." (workaround) DNS and registrar state are monitored outside. The task is closed on Omar's word..
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production release l214-0.9.0 (reaches the 260-hour cap)"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production login redirects to the staging hostname after build l214-0.9.0"
- 5:34 PM Omar Bell: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Rolled the callback setting back at 5:34 pm. Members could not sign in for fourteen minutes, from 5:20 to 5:34. Login works again."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rollback and callback fix after the launch (beyond the cap, not billed)"
- 6:05 PM Lupe Vega: `POST /t/{org}/projects/{project:main}/items` "Launch check: sign in from an iPhone on cellular and reach the search page"

### Thu, Jun 3, 2027

- 5:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member search works for staff and members"
- 5:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt lookup works with a screen reader and on a phone"
- 5:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook: deploy, roll back, rotate the callback and add an owner"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:50 AM Rafi Jones: The union pays its bills by board-signed check, so Rafi picks the other way before the automatic charge. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/autopay/off` **(gap)** expected 200, got 409: This invoice isn't waiting for an automatic charge..
- 11:00 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:hsearch}/accept`

### Fri, Jun 4, 2027

- 2:15 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items` "The PDF receipt omits the dues period"

### Sat, Jun 5, 2027

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pdfdef}` "Added the dues period to the PDF on June 5. Jay found the PDF still uses an internal abbreviation for the period; a second correction follows."
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "PDF dues period and abbreviation fixed inside the 30-day defect period"

### Sun, Jun 6, 2027

- 1:00 PM Jay Cole: Jay confirms the expanded label in NVDA and tries to sign the receipt handover step himself. `POST /t/{org}/projects/{project:main}/items/{item:hrcpt}/accept`
- 1:10 PM Jay Cole: `POST /t/{org}/projects/{project:main}/items/{item:hrcpt}/comments` "I confirmed it with NVDA and Firefox: the expanded label is announced and the PDF has the dues period. Rafi, you are the one who can sign this."
- 1:30 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:hrcpt}/accept`

### Tue, Jun 8, 2027

- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`
- 5:00 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute`

### Thu, Jun 10, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p2}/comments` "The disputed $2,000 stays on the invoice and out of what is payable today. The duplicate-testing evidence: two retests of the receipt page on May 2 and May 1..."

### Fri, Jun 11, 2027

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr}/issue`

### Sat, Jun 12, 2027

- 9:00 AM Rafi Jones: Rafi tries to pay the card for the whole invoice and it is turned away: the disputed part is in dispute. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/pay` **(gap)** expected 409, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says..

### Sun, Jun 13, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Wed, Jun 16, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pay-notice`

### Mon, Jun 21, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`
- 4:00 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says..

### Wed, Jun 23, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute/resolve`

### Thu, Jun 24, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover walk-through and runbook (beyond the cap, not billed)"
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours: 267 logged, the last 7 above the cap and not billed" (workaround) Time is tracked and shown, but nothing stops or warns when the cap is reached; the overage is a note..

### Fri, Jun 25, 2027

- 10:00 AM Rafi Jones: Rafi tries to accept everything at once while a handover step is still open. `POST /t/{org}/projects/{project:main}/handover/accept`
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg}`

### Sat, Jun 26, 2027

- 11:25 AM Rafi Jones: Rafi reads agreement edition 2027-06-15, issued while the project was active, and declines its new optional terms. The signed edition stays in force.
- 11:30 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "Declined: agreement edition 2027-06-15, optional terms"

### Sun, Jun 27, 2027

- 9:45 AM Rafi Jones: Rafi removes Mateo. Mateo has a tab open from before. `PATCH /t/{org}/members/{user:mateo}`
- 9:50 AM Mateo Ruiz: He refreshes it. `GET /t/{org}/projects/{project:main}`
- 10:10 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items/{item:acc}/comments` "Confirmed: Mateo's old session cannot open the election calendar after a refresh. I tested it from a second laptop. The GitHub, registrar and identity accoun..." (workaround) An access test is a comment. The outside accounts have to be checked one by one in their own consoles..
- 11:00 AM Pradeep Tathineni: Pradeep asks whether the engagement can end before the fourteen days of notice are up. The ending needs the notice first. `POST /t/{org}/projects/{project:main}/end`

### Mon, Jun 28, 2027

- 2:25 PM Pradeep Tathineni: Rafi gives written notice to end the engagement once the closeout items are delivered. `POST /t/{org}/projects/{project:main}/end-notice`

### Mon, Jul 12, 2027

- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/end`

### Tue, Jul 13, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closeout record: what is open and what is not"

### Wed, Jul 14, 2027

- 11:10 AM Rafi Jones: `GET /t/{org}/export/history`

### Thu, Jul 15, 2027

- 10:40 AM Rafi Jones: Rafi reports a receipt-filter defect 42 days after handover, outside the 30-day defect period, and tries to add a task. `POST /t/{org}/projects/{project:main}/items` "Receipt filter shows the wrong period"
- 10:45 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "The receipt filter shows the wrong period: a paid repair estimate, please"
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:late}/triage`

### Fri, Jul 16, 2027

- 3:00 PM Rafi Jones: `GET /t/{org}/projects/{project:election}`
- 3:05 PM Rafi Jones: The election calendar still holds the signed officer authorization the union needs to keep. `POST /t/{org}/docs` "officer-authorization-signed.pdf"
- 3:07 PM Rafi Jones: `POST /t/{org}/docs/{doc:auth}/done?p={project:election}`
- 4:00 PM Rafi Jones: Rafi downloads the export and moves the election calendar to Trash, and asks whether backups and export copies will be purged as well. `DELETE /t/{org}/projects/{project:election}`
- 4:10 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "Delete the election calendar: files, exports and backups, by August 31"

### Sat, Jul 17, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:del}/comments` "The portal export was delivered. I can say what is in Trash and what I deleted, but not that every backup and every copy is gone: I cannot see the backup, an..." (workaround) The answer is a comment. Nothing records which copies were deleted, which cannot be confirmed and who said so..

### Sun, Jul 18, 2027

- 10:30 AM Rafi Jones: After the board reviews the April incident, Rafi changes the case-study choice to no. `PUT /t/{org}/agreement/choices`

### Mon, Jul 19, 2027

- 3:00 PM Pradeep Tathineni: `GET /t/{org}/export/trash` (workaround) Files in Trash are a separate download from the ordinary export. One historical link in the export points at a document that is only reachable from Trash..
- 3:05 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:auth}/download?p={project:election}`

### Wed, Jul 21, 2027

- 9:10 AM Rafi Jones: `GET /t/{org}/export/trash/{project:election}/docs/{doc:auth}/download` **(gap)** not recorded: file.opened.

### Thu, Jul 22, 2027

- 4:10 PM Rafi Jones: `POST /t/{org}/projects/{project:main}/items/{item:del}/comments` "The signed authorization is saved in the union's own repository. Please finish the deletion now, as I asked on July 16." (workaround) A final request is another comment; the item cannot be closed as 'asked twice, partly done'..
- 4:30 PM Pradeep Tathineni: Nothing in the portal says whether the Trash copy has been erased or will be on a date; Pradeep says so in writing and does not mark the request complete. **(gap)** There is no state for 'erased in Trash, backups unknown'. The request stays open by hand..

### Mon, Sep 20, 2027

- 9:00 AM 1NEON: Sixty days with nobody signed in and no change from neon1. The warning goes to the admin and to Pradeep. `JOB dormant` **(gap)** no email to op.

### Wed, Sep 22, 2027

- 9:00 AM Pradeep Tathineni: The dormant job has already suspended the organization on its own; Pradeep's own suspend is refused. `POST /orgs/{org}/suspend` **(gap)** expected 409, got 200.
- 9:02 AM Rafi Jones: Rafi signs in for a records request and is told the organization is suspended. `POST /t/{org}/projects/{project:main}/items/{item:del}/comments` "I can't open it."
- 9:05 AM Rafi Jones: `POST /t/{org}/recommission`
- 9:12 AM Pradeep Tathineni: `POST /orgs/{org}/recommission`
- 10:20 AM Rafi Jones: `GET /t/{org}/export/trash`

### Thu, Sep 23, 2027

- 10:00 AM Omar Bell: `POST /t/{org}/projects/{project:main}/items` "Old union users removed from the GitHub, registrar, app-store and identity-provider accounts" (workaround) Four outside consoles are checked by hand and recorded in one item, with no way to check them from here..

### Tue, Sep 28, 2027

- 9:30 AM Rafi Jones: `POST /t/{org}/projects/{project:main}/items` "Closeout decision: export readable, authorization kept, engagement ended; deletion not proven" (workaround) The real end state, a finished engagement and an unproven deletion, is written in prose; no field holds it..

### Thu, Sep 30, 2027

- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Reconciliation, September 30. Portal hours: 267 logged, the last 7 not billed. Portal net billed and paid: $38,500 ($39,600 invoiced, $1,100 credited). The s..." (workaround) Hours, money and the open deletion are in one comment because no screen holds all three..
