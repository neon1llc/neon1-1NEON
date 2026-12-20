# CDA-E01: A 40-person land-records software maker gets one release pipeline and a way back

Parcelwright Software (41 staff, remote-first, office in Raleigh), cloud devops ai, simple, core workflow, 2027-03-02 to 2027-04-20.

A land-records software company needs sales to double, but only one developer can ship a release, by hand, from his laptop. Pradeep quotes a capped fix: one build pipeline, an approval before production, a tested way back. The first real release rolls back, a switched-off key breaks a county export, and a forgotten monthly job turns up after the build box is retired.

Replay: 149 events, 142 calls; 122 native, 0 workaround, 23 gap, 4 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Whitfield, Director of Products and Technology | admin | sponsor, decision_maker | Up by 7, reads on her phone; at a land-records conference in Charlotte Mar 16 to 18; wants a short answer, not options |
| Colm Reardon, Senior Developer | editor | tech_contact | The only person who ships. Online 6:30 to 2:30 Eastern, terse, off on Good Friday |
| Priya Raman, Customer Success Lead | editor | stakeholder | Answers county phone calls from 8; in the office Tuesday to Thursday, remote the other days; speaks for the customers |
| Hollis Brandt, Finance and Office Manager | editor | stakeholder | Raises purchase orders, pays by ACH on Mondays; accounts payable rejects invoices without a PO number |
| Ezra Lindqvist, Former contract developer | outside 1NEON | stakeholder | Left in 2023; his deploy key was never removed |
| Joanne Pruitt, County GIS Coordinator, customer | outside 1NEON | stakeholder | Her county imports Parcelwright's nightly export at 8; talks only to Priya |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [AWS (4Asset customer story), customer story](https://aws.amazon.com/blogs/smb/how-one-small-business-launched-products-twice-as-fast-because-of-the-cloud/) (large)
  1. "Founded in 2018, 4Asset now has around 40 employees."
  2. "Our goal for the coming year was to double our sales,"
  3. "Our challenge was modernizing our systems."
  4. "The great we challenge we had was to consolidate this data that is spread out in several places"
  5. "The first priority for 4Asset in their cooperation with AWS was to build better security measures."
  6. "Today, we are able to launch products and new features much faster than before."
  7. "The time for us to develop and deliver to the customer is absurdly faster than we had before AWS."
  8. "With AWS, 4Asset only pays for what they need to keep costs efficient."
  9. "We work with a very high volume of data"

## Log

### Tue, Mar 2, 2027

- 9:07 AM Dana Whitfield: Dana emails neon1 between calls: sales has to double this year, the last release took Colm two days by hand, and a county demo ran on the old build. [S1:2]
- 10:21 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: After a short reply to Dana, Pradeep opens an organization for her 41-person company before Colm's afternoon. `POST /orgs` "Parcelwright Software" [S1:1]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects` "One release pipeline, with a way back"
- 10:49 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 12:06 PM Dana Whitfield: Dana opens the invite on her phone in the car park after a lunch meeting. `GET /me`
- 12:19 PM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items` "Releases take two days and nobody can undo one" [S1:3]
- 12:33 PM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Sales wants to double this year and I can't promise a customer a ship date. Last Thursday's county demo ran on the previous build because the deploy stalled ..."
- 1:04 PM Colm Reardon: `GET /me`
- 1:19 PM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "It's three places. deploy.sh on my laptop builds and pushes the web app, a Mac mini by the supply shelf builds the export worker image, and the web config is..." [S1:4]
- 3:46 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks Colm. Before our call: which AWS account production runs in and who can sign in to it, where the database changes get run, and whether a release has e..."

### Wed, Mar 3, 2027

- 6:27 AM Colm Reardon: `GET /me`
- 6:44 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "One account. My keys are in ~/.aws and also pasted into the Mini's crontab. Migrations are psql files I run by hand after the deploy. We rolled back once, in..."
- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: Pradeep and Colm screen-share deploy.sh for 40 minutes: 900 lines, three hard-coded hostnames and a commented-out rollback.
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage` [S1:3]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Mac mini build box"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production AWS account and who can sign in" [S1:5]
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The AWS credential report and the Mini's crontab"

### Thu, Mar 4, 2027

- 6:38 AM Colm Reardon: `GET /me`
- 7:04 AM Colm Reardon: `POST /t/{org}/docs` "aws-credential-report-0304.csv"
- 7:06 AM Colm Reardon: `POST /t/{org}/docs/{doc:iam}/done?p={project:main}`
- 10:02 AM Priya Raman: `GET /me`
- 10:11 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Counties start loading parcels at 8 and some run imports all day. Any release or downtime between 8 and 5 Eastern shows up on somebody's screen, so early mor..." [S1:9]
- 12:24 PM Pradeep Tathineni: `GET /me`
- 12:31 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:iam}/download?p={project:main}` [S1:5]
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aws}/comments` "The credential report lists two active access keys: Colm's, and one named ezra-deploy, created in 2022 and used this morning. Ezra left in 2023. I'm not swit..." [S1:5]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A former contractor's deploy key is still live" [S1:5]
- 2:36 PM Pradeep Tathineni: From the files and the call, Pradeep decides this fits a capped quick fix and writes the quote. `POST /t/{org}/projects/{project:main}/quote` "One build pipeline, an approval before production, and a one-command way back" [S1:6]
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Quote is up for Dana to read: 8 to 12 hours at $125, capped at 12, nothing billed up front. Colm, thanks for the report. Priya, the 8-to-5 rule is noted: rel..."
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read deploy.sh, call with Colm, credential report read, risk written, quote drafted"

### Fri, Mar 5, 2027

- 8:18 AM Dana Whitfield: `GET /me`
- 8:34 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Does the twelve hours include teaching Colm to run this without you? That matters more to me than the pipeline. Hollis also needs to see this before I sign, ..."
- 10:40 AM Hollis Brandt: `GET /me`
- 10:52 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "I can raise a PO for $1,500 once Dana signs. Our accounts payable bounces any invoice that doesn't carry the PO number, so I need to know where it goes." [S1:8]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Yes, teaching Colm is inside the twelve hours; it's the last task. I'll put the PO number in the invoice note and see whether your AP accepts that, since the..." **(gap)** no email to dana, hollis.
- 12:27 PM Pradeep Tathineni: Pradeep wants the client's PO number as a field on the quote and the invoice, and finds only the free-text note. **(gap)** Quotes and invoices carry no customer PO number, so a client whose accounts payable rejects unmatched invoices has to be told to look in the note..

### Mon, Mar 8, 2027

- 8:02 AM Dana Whitfield: `GET /me`
- 8:05 AM Dana Whitfield: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:19 AM Dana Whitfield: `POST /t/{org}/agreement/sign`
- 8:26 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:fix}/approve` **(gap)** no email to op.
- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One pipeline that builds a numbered image on every merge"
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging deploy, then a production approval someone has to click"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roll back to the previous build with one command"
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retire the old keys and the Mac mini"
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Colm runs a release and a rollback on his own"
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:build}`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aws}/comments` "Colm, GitHub says my invitation to the org needs SSO authorization before I can see the repo. Can you authorize it, or add me through your company sign-in pa..." **(gap)** no email to colm.

### Tue, Mar 9, 2027

- 6:44 AM Colm Reardon: `GET /me`
- 6:50 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:aws}/comments` "Authorized. I didn't know the org forces SSO on outside collaborators. Crontab is on the Mini, I'll copy it out today."
- 8:20 AM Pradeep Tathineni: `GET /me`
- 10:34 AM Pradeep Tathineni: The first image the pipeline builds starts on the runner and dies on the production host with an exec format error. `POST /t/{org}/projects/{project:main}/items/{item:build}/comments` "The first image won't start on production hosts. The Mini has always built for ARM and production is x86, and nobody noticed because nothing else built it. I..." [S1:4]
- 2:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:build}`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "SSO wait, repo layout, build workflow for web and export worker, platform pinned after the ARM image failed"

### Wed, Mar 10, 2027

- 9:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:gate}`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Decision needed from Dana and Colm: who clicks approve before production? Colm for everything is fast but has no second pair of eyes. Dana for everything mea..." **(gap)** no email to dana, colm.
- 11:10 AM Dana Whitfield: `GET /me`
- 11:22 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "I don't want to be the bottleneck. Colm approves routine releases. Anything that touches the database needs me, and I'll answer within the day."
- 12:41 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Please put me on the release notice. I'm the one who tells counties about maintenance and I take the phone calls when it goes wrong."
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decision: who approves a production release"
- 3:14 PM Pradeep Tathineni: Pradeep wants the build number, approver and outcome kept against a release, and finds he can only write them into an update. **(gap)** A production release has no record of its own: version, who approved, outcome and the build to roll back to live in free text..
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:gate}`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging deploy on merge, production environment with a reviewer rule and release window"

### Thu, Mar 11, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "Colm, before I switch ezra-deploy off: does anything besides the web deploy use it? Anything on the Mini that talks to AWS, even a script nobody touches?" **(gap)** no email to colm. [S1:5]
- 11:05 AM Colm Reardon: `GET /me`
- 11:09 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "Only the nightly county export, and I'm fairly sure that runs on my key. I'd have to read the crontab again to say."
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "ezra-deploy is deactivated, not deleted, so it can be turned back on. The pipeline now deploys through a scoped role it assumes for the run, and no key sits ..." [S1:5]
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scoped deploy role for the pipeline, ezra-deploy deactivated"

### Fri, Mar 12, 2027

- 7:28 AM Priya Raman: `GET /me`
- 7:36 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "Joanne at the county GIS office says this morning's parcel export never landed on their SFTP. Her import runs at 8 and she wants to know if she should rerun ..." **(gap)** no email to op. [S1:9]
- 8:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "That one is mine. The Mini's export was using the ezra key, which I switched off yesterday. I've turned it back on and re-run the export, so Joanne's file sh..."
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "No, release days don't touch the export. I'll move it onto its own scoped role in the pipeline account first, run it for two nights, and only then turn the o..."
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "County export missed after the key went off, key re-enabled and export re-run"
- 10:02 AM Ezra Lindqvist: Ezra answers Pradeep's email from yesterday: the Mini's export was wired to his key in 2023 and he meant to tell Colm.

### Mon, Mar 15, 2027

- 7:02 AM Colm Reardon: `GET /me`
- 7:10 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:rollback}/comments` "The county renewal branch merges this week and it has a migration that drops the legacy_owner column. Does the rollback story cover that?"
- 9:48 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rollback}/comments` "Not yet. Rolling back the app is the easy half; a rolled-back app that expects a column that's gone is not. I'll try it on staging this afternoon so we know ..."
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rollback}/comments` "Rolled back from 7 to 6 on staging in two minutes, and then every parcel page failed: the migration had already dropped legacy_owner, which build 6 still rea..." [S1:9]
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rollback command written and tried on staging, destructive migration found"
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Make every migration reversible: add first, remove a release later, with down scripts" **(gap)** no email to dana.

### Tue, Mar 16, 2027

- 9:55 AM Dana Whitfield: `GET /me`
- 10:03 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "I'm on the conference floor until Thursday. Is this what stops the renewal module, or can it go out after? Short answer please."
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "It doesn't stop it. The renewal module goes out after this, in two steps: first a release that only adds the new column, later one that drops the old. It cos..." **(gap)** no email to dana.

### Wed, Mar 17, 2027

- 7:20 AM Colm Reardon: `GET /me`
- 7:47 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "Ran a staging release and rollback alone from my notes of what Pradeep showed me. The release was fine. The rollback command asked for a build number, I type..."
- 9:12 PM Dana Whitfield: Dana gets back from the conference dinner and opens 1NEON on her phone before bed. `GET /me`
- 9:19 PM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change` **(gap)** no email to op.

### Thu, Mar 18, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "Thanks Colm, that's my mistake in the command. Rollback now defaults to the build before the current one and refuses to run if the schema has moved ahead. Th..."
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg}`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Down scripts, add-then-remove rule, rollback default fixed and tried on staging"

### Wed, Mar 24, 2027

- 6:31 AM Colm Reardon: `GET /me`
- 6:48 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Build 41 is on staging and green: the renewal module plus the additive column. Because it has a migration the approval request is with Dana, as agreed."
- 6:55 AM Dana Whitfield: `GET /me`
- 6:57 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Approved from my phone. Go."
- 7:12 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Production health check failed on the new tasks: database timeouts. Rolling back to build 40."
- 7:21 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Back on 40 at 7:17. About four minutes of 502s. The rollback was one command and took under three minutes by the clock, which is better than the 90 minutes w..." **(gap)** no email to dana, priya, op. [S1:7]
- 7:50 AM Pradeep Tathineni: `GET /me`
- 8:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Found it, and it's my miss. The new task definition reads DB_HOST from the Mini's shell environment, which the pipeline doesn't have, so it fell back to a re..." [S1:4]
- 9:05 AM Priya Raman: `GET /me`
- 9:12 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Joanne's office saw a red error banner around 7:10 and phoned me at 8:20. Can someone tell me plainly that no parcel data was lost? I'd like to give her thos..."
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Nothing was lost. The release stopped at the health check, before the database step ran, and build 40 came back on the same data. I'll write two sentences yo..." **(gap)** no email to priya.
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 41 rolled back at the health check"
- 11:30 AM Joanne Pruitt: Joanne reads Priya's two sentences and tells her director it was a short maintenance blip.
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 41 watched and rolled back, cause found in the task definition"

### Thu, Mar 25, 2027

- 7:09 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Build 42 is live. Pradeep's settings fix was in, Dana approved at 6:52, and the health check went green on the first try. Merge to production took 14 minutes." [S1:6]

### Mon, Mar 29, 2027

- 8:40 AM Dana Whitfield: `GET /me`
- 8:52 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "The quarter closes Wednesday and a second county wants the contract number on its export before then. Colm, can you ship that tomorrow on your own so I can s..." [S1:2]

### Tue, Mar 30, 2027

- 6:32 AM Colm Reardon: `GET /me`
- 6:50 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "Contract number export is live as build 44. Nothing touched the database, so I approved it myself. Merge to production took 12 minutes and I did it with nobo..." [S1:7]
- 7:30 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "That's the first release I haven't held my breath for. Thank you, Colm. I'm telling the second county it's live."
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rollback}`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:train}`

### Thu, Apr 1, 2027

- 9:11 AM Hollis Brandt: `GET /me`
- 9:15 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:mini}/comments` "The monthly county usage sheet that I paste into billing always arrives on the first. Nothing this morning, and I invoice three counties off it today." [S1:9]
- 9:42 AM Colm Reardon: `POST /t/{org}/projects/{project:main}/items/{item:mini}/comments` "The Mini mailed that sheet from a launchd job, not cron, so it wasn't in the crontab I gave Pradeep. I shut it down last night like the list said. My miss as..."
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mini}/comments` "I should have looked at launchd as well as cron. Colm booted the Mini from its disk image, I ran the report from there and emailed this month's sheet to Holl..." **(gap)** no email to hollis, colm.
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shipping a release and undoing one"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "Parcelwright-release-runbook.pdf"
- 1:43 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walkthrough with Colm on staging, runbook written"
- 2:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly usage report found, re-run, moved to a scheduled job"

### Fri, Apr 2, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:retire}` [S1:5]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:key}/comments` "ezra-deploy is deleted. The credential report now lists only Colm's own key, and the pipeline, the export and the monthly mailing all use scoped roles. The M..." [S1:5]
- 10:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Key deleted, Mini powered off, credential report checked"
- 11:05 AM Pradeep Tathineni: Pradeep removes himself from the client's GitHub org and AWS roles, then looks for a way to end his own access to the 1NEON workspace on a date. **(gap)** neon1's access to a client workspace has no end date, so Pradeep's super role stays until someone remembers to reduce it..

### Mon, Apr 5, 2027

- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:handover}` "Colm ships and undoes releases on his own, every key is a scoped role, and the runbook says who approves what. Two jobs that lived on the Mini now run in the..."

### Tue, Apr 6, 2027

- 8:35 AM Dana Whitfield: `GET /me`
- 8:50 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "I watched Colm ship build 44 alone and I read the runbook on the train. Two jobs hiding on a Mac mini bother me, but you found them and wrote them down. Acce..."
- 9:02 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/handover/accept` **(gap)** no email to op.

### Wed, Apr 7, 2027

- 11:03 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:12 AM Pradeep Tathineni: The suggested invoice doesn't know the hours past the first cap were approved, so Pradeep sets its line by hand. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated. [S1:8]
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`

### Thu, Apr 8, 2027

- 10:40 AM Hollis Brandt: `GET /me`
- 10:42 AM Hollis Brandt: `GET /t/{org}/projects/{project:main}/items/{invoice:final}/comments` **(gap)** not recorded: invoice.opened.
- 10:55 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "AP wants the PO number at the top of the invoice, not in a note, or it sits in the exception queue. I'll key it in by hand this once and release payment next..."

### Tue, Apr 20, 2027

- 10:35 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: Hollis released the ACH on Monday the 19th and it lands Tuesday morning, after the exception queue held it a day. `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:30 AM Dana Whitfield: `POST /t/{org}/projects/{project:main}/stream` "Third release since the pipeline went in shipped this morning and I didn't hear about it until I read the log. Thanks, Pradeep. The database consolidation is..."
