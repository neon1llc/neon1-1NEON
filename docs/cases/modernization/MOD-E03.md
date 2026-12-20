# MOD-E03: A window and door dealer replaces the 2006 quoting program that keeps crashing

Larkspur Window & Door (Owner, 4 office and sales staff, 6-person install crew, 1 showroom), modernization, simple, established workflow, 2027-02-02 to 2027-07-13.

A family window and door dealer in Eau Claire runs every proposal through a 2006 Windows program that crashes and is backed up by hand. After a crash costs eleven proposals, the owner signs up free. Pradeep reads the old source, finds rules nobody remembered, and proposes a staged rebuild. Stage 1 goes live in May, a price list and a tax gap cost time, and the owner holds stage 2 until after the busy season.

Replay: 150 events, 143 calls; 130 native, 1 workaround, 12 gap, 7 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Gene Sorensen, Owner and president | admin | sponsor, decision_maker | Second-generation owner. In the showroom Monday to Friday 7:30 to 4:30 and Saturday 8 to noon; reads on his phone at lunch and after 5 and writes short. Away Monday Feb 22 to Friday Mar 5 (Sarasota, laptop stays home) and Friday Jul 2 to Sunday Jul 11 (lake cabin, phone off). |
| Kayla Reinholt, Office manager | editor | tech_contact, process_owner | Monday to Friday 7:30 to 4 at the proposal PC in the back office. Builds every proposal, work order and purchase order; writes carefully and at length; never on 1NEON in the evening. |
| Tomás Villanueva, Senior sales consultant | editor | stakeholder, process_owner | Tuesday to Saturday, mostly at customers' houses. Phone and iPad only, types short messages between visits, usually 4 to 6 in the afternoon. |
| Dale Kvam, Retired contractor who wrote the Estimator in 2006 | outside 1NEON | stakeholder | Lives in Mesa, Arizona. Not on 1NEON; Gene reaches him by phone in the evening. |
| Marcy Dahl, Territory rep for the window manufacturer | outside 1NEON | stakeholder | Emails price lists as PDFs. Not on 1NEON; Kayla passes on what she sends. |
| Pradeep Tathineni, Engineer | super | lead_engineer |  |

## Sources

- **S1** [Emergent Software, client case study](https://www.emergentsoftware.net/client-stories/modernizing-a-legacy-app-with-azure-enables-remote-access-and-scalability/) (mid)
  1. "family-owned retailer and installer of windows and doors"
  2. "no internal developers and no formal support structure"
  3. "a legacy tool that was crashing frequently, creating daily disruptions for the sales team"
  4. "document the functionality of the legacy tool, review the original source code, and identify pain points across the business"
  5. "map out a feature backlog that combined the core logic of the original app with new enhancements"
  6. "it couldn’t support remote work or on-site access"
  7. "backed up manually each week to an external hard drive"
  8. "allowing employees to log in with their existing Microsoft 365 credentials"
  9. "Over the next six months, Emergent rebuilt the system from the ground up."
  10. "Emergent continues to support Gladstone as an ongoing partner, helping refine the app and explore new feature enhancements."

## Log

### Tue, Feb 2, 2027

- 2:47 PM Kayla Reinholt: At 2:47 Kayla saves the Pfeiffer lake house, fourteen windows and a slider, and the Estimator freezes, throws an error box and closes. The file will not open again. [S1:3]

### Wed, Feb 3, 2027

- 3:05 PM Kayla Reinholt: She goes for the backup drive in her desk drawer. Its last copy is from January 8, so eleven proposals written since are gone. She and Tomás re-key them from his paper notes over two days. [S1:7]

### Mon, Feb 8, 2027

- 7:18 AM Gene Sorensen: Gene is in the showroom before it opens. A neighbor from the chamber breakfast had mentioned a consultant who rebuilt a tool for him, so Gene signs up on his phone. `POST /auth/signup` "Gene Sorensen" [S1:1]
- 7:24 AM Gene Sorensen: `GET /me`
- 7:37 AM Gene Sorensen: `POST /t/{org}/projects` "Replace the Estimator" [S1:1]
- 7:52 AM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items` "The Estimator crashed and took eleven proposals with it" [S1:2]
- 7:59 AM Gene Sorensen: He texts Kayla and Tomás to watch for the email from neon1. `POST /t/{org}/members/invite`
- 11:42 AM Kayla Reinholt: Kayla opens the invitation at the proposal PC while the Estimator sits open in the other window. `GET /me`
- 11:58 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "It crashes about twice a week now, usually when I save a job with more than ten openings, and the Pfeiffer file would not open afterward. The program lives o..." [S1:7]
- 3:19 PM Pradeep Tathineni: `GET /me`
- 3:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Gene, Pradeep at neon1. This account is free: you and two more people, 50 items in a project, 10 files. Nothing is built or billed until you and I agree o..."
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`

### Tue, Feb 9, 2027

- 4:48 PM Tomás Villanueva: Tomás opens the invitation on his phone in the truck outside a site visit in Altoona. `GET /me`
- 4:56 PM Tomás Villanueva: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I quote off a paper price book from 2019 and then Kayla re-prices it in the program, so the customer hears back in two or three days. Two jobs this winter we..." [S1:6]

### Thu, Feb 11, 2027

- 1:34 PM Pradeep Tathineni: Two hours at the proposal PC. Kayla prices a real kitchen and bath job from Tomás's paper sheet while Pradeep writes down every screen she opens and every number she types by hand. [S1:4]
- 7:14 PM Dale Kvam: Gene phones Dale in Mesa that evening. The source is on an old laptop in his garage and he will mail a drive this week. He warns that the price tables are typed into the code, not kept in a file. [S1:4]

### Fri, Feb 12, 2027

- 2:08 PM Pradeep Tathineni: `GET /me`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does the Estimator do, screen by screen?" [S1:4]
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Estimator, its files, and the Friday backup" [S1:7]
- 2:38 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Tue, Feb 16, 2027

- 8:12 AM Kayla Reinholt: `GET /me`
- 8:26 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:screens}/comments` "Price lookup is the heart of it: series 200, 400 and 500, about 1,400 combinations of size, glass, grilles and color, from the manufacturer's book that I ret..."
- 8:48 AM Kayla Reinholt: `POST /t/{org}/docs` "pfeiffer-lake-house.lre" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 9:07 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:screens}/comments` "It won't take the real file, only documents and pictures. I'll print the Pfeiffer proposal to a PDF and send that instead, which has the price lines but none..."
- 9:14 AM Kayla Reinholt: `POST /t/{org}/docs` "pfeiffer-proposal-printout.pdf"
- 9:15 AM Kayla Reinholt: `POST /t/{org}/docs/{doc:sample}/done?p={project:main}`

### Wed, Feb 17, 2027

- 11:08 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Price a job on a phone or an iPad at the customer's house" [S1:6]
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every price and labor rule in the old program carries over"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The 2,311 old proposals open and can be found by name, street or job number"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff sign in with their Microsoft 365 accounts" [S1:8]

### Thu, Feb 18, 2027

- 12:08 PM Gene Sorensen: `GET /me`
- 12:14 PM Gene Sorensen: `POST /t/{org}/events` "Gene away: Sarasota, laptop stays home"

### Fri, Feb 19, 2027

- 2:40 PM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:rules}/comments` "The rules I know are in there: labor by the opening, extra for second floor, and the manufacturer's volume break at 20 openings. I don't know what else. If s..."

### Tue, Feb 23, 2027

- 4:20 PM Tomás Villanueva: `POST /t/{org}/projects/{project:main}/items/{item:phone}/comments` "Half my jobs are out past Chippewa Falls and I get one bar. If it only works with a signal I'm still calling Kayla from the driveway. It has to take the numb..." [S1:6]

### Thu, Feb 25, 2027

- 8:04 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:screens}/comments` "Dale's package came to the shop yesterday in a padded mailer: a USB stick and a printed page headed 'Estimator 4.2 notes'. Gene is away, so I'm sending both ..." [S1:4]

### Tue, Mar 2, 2027

- 11:47 AM Pradeep Tathineni: The mailer arrives. Pradeep copies the stick to an encrypted drive and starts reading: about 38,000 lines of Delphi 7, with the price tables typed into eleven source files and last edited in 2022. [S1:4]

### Wed, Mar 3, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the code knows that nobody told us" [S1:4]
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A price rule that lives only in the code may be missed"

### Thu, Mar 4, 2027

- 8:31 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:code}/comments` "The red line under bedroom windows is the egress note. Tomás has leaned on it for years and I never knew it came from the program. KVAM is Dale: he gets 5 pe..."

### Mon, Mar 8, 2027

- 7:41 AM Gene Sorensen: Monday morning back from Florida, he reads the thread on his phone in the showroom before the first customer. `GET /me`
- 7:48 AM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:code}/comments` "Back from Florida. I read what Pradeep found in the code and I'm glad somebody did. Give me options and prices in plain words by Friday, and tell me what hap..."
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keep the Estimator and protect it"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuild it as a web app: stage 1 now, stage 2 later" [S1:9]
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Subscribe to a quoting product for window and door dealers"
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 9, 2027

- 4:44 PM Tomás Villanueva: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Put the iPad pricing first. A customer who gets a number in the driveway signs, and one who waits three days calls the other guy. Kayla can keep doing work o..."

### Wed, Mar 10, 2027

- 8:20 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Will the new one open the old files, and who does the backup? I don't want to be the person with the drawer drive again. And I want the old program left alon..." [S1:7]
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Kayla, yes to all three: the old proposals are read in once and kept, backups run every night and you'll see on the page when one didn't, and the old program..."

### Thu, Mar 11, 2027

- 5:48 PM Gene Sorensen: `GET /me`
- 5:55 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "$9,500 for just the first half is more than I had in my head, about what Dale charged my father for the original. The boxed one is $7,320 the first year, so ..."

### Fri, Mar 12, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Fair question. The boxed product is cheaper this year, but it would replace Kayla's labor rules with a flat rate, drop the bedroom window note, and cost $4,9..."

### Tue, Mar 16, 2027

- 4:20 PM Pradeep Tathineni: Gene says yes to stage 1 on a half-hour call, but not live in April, when the phones start. Pradeep names May 17 and promises the old program stays open until Kayla says the new one matches.

### Wed, Mar 17, 2027

- 12:40 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 12:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Thu, Mar 18, 2027

- 5:22 PM Gene Sorensen: Thursday after closing Gene reads the proposal on his phone at the kitchen counter, then signs from the laptop he brought home. `GET /me`
- 5:26 PM Gene Sorensen: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 5:44 PM Gene Sorensen: `POST /t/{org}/agreement/sign`
- 5:53 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 6:01 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed for stage 1. Kayla and Tomás, tell me if it's the right first half. And if anybody loses the Kvam code on the way across, Dale will notice before I do."

### Fri, Mar 19, 2027

- 8:06 AM Pradeep Tathineni: `GET /me`
- 8:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Backlog"
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Price a job with no signal and send it later" [S1:5]
- 9:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Work orders and purchase orders made from the job, with job photos (stage 2)" (workaround) The $5,700 price and the October 29 hold sit in the item's text, so nothing reminds Gene or neon1 when the date nears.. [S1:5]
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Approve the sign-in app in Larkspur's Microsoft 365 and add neon1 as a guest" [S1:8]
- 9:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Price book and every rule found in the old code"
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load the 2022 price tables from the old source"
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Proposal builder, duplicate a job, search, and the proposal PDF"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring across the 2,311 old proposals and check 40 jobs against the old program"

### Mon, Mar 22, 2027

- 12:44 PM Gene Sorensen: `GET /me`
- 12:48 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:consent}/comments` "Tried the link. It wants a code from my phone, and the phone it texts is the one that went in Lake Hallie last August. I'll get the number moved at the carri..."

### Fri, Mar 26, 2027

- 2:15 PM Pradeep Tathineni: `GET /me`
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Apr 1, 2027

- 4:44 PM Gene Sorensen: `GET /me`
- 4:48 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:consent}/comments` "New phone, new codes. I approved the app and made Pradeep a guest like the page said, and the screen says it can read names and email addresses and nothing e..." [S1:8]

### Tue, Apr 6, 2027

- 2:12 PM Pradeep Tathineni: `GET /me`
- 2:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:consent}`
- 2:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 6: price tables loaded and sign-in works"

### Thu, Apr 22, 2027

- 5:04 PM Tomás Villanueva: Tomás opens it in the truck after a showing in Chippewa Falls, on the iPad Gene bought him last year. `GET /me`
- 5:12 PM Tomás Villanueva: `POST /t/{org}/projects/{project:main}/items/{item:builder}/comments` "Priced the Pfeiffer job on the iPad in the truck in about six minutes, on one bar, and it didn't hang. The red note came up under the bedroom window and I'd ..." [S1:6]

### Mon, Apr 26, 2027

- 3:41 PM Marcy Dahl: Marcy emails Kayla the 2027 price list: 6.2 percent more across all three series from May 1, three new glass options on the 500 series, and a different column order from the 2019 book.

### Tue, Apr 27, 2027

- 8:12 AM Kayla Reinholt: `GET /me`
- 8:19 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:book}/comments` "Marcy sent the 2027 list yesterday and the new prices start May 1. If you load it into the new program I won't have to type it into the old one for six weeks..."
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load the 2027 price list instead of the 2022 tables"

### Wed, Apr 28, 2027

- 12:03 PM Gene Sorensen: `GET /me`
- 12:07 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Mon, May 3, 2027

- 2:22 PM Pradeep Tathineni: `GET /me`
- 2:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 3: 61 old proposals won't open, and 3 of 40 jobs differ"
- 2:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:import}`

### Tue, May 4, 2027

- 8:34 AM Kayla Reinholt: `GET /me`
- 8:38 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "44 of the 61 are from before 2012 and I'd never open them again, so skip them. The 17 from this winter are the crash ones, and I'll retype those from Tomás's..."

### Mon, May 17, 2027

- 7:42 AM Kayla Reinholt: Go-live Monday. Kayla is first in and opens the new program on the proposal PC, with the old one minimized behind it. `GET /me`
- 11:52 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:builder}/comments` "First three proposals of the day went out without opening the old program once. The PDF looks like ours, with the logo and the red bedroom window note in the..."

### Wed, May 19, 2027

- 9:53 AM Kayla Reinholt: `GET /me`
- 9:58 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:builder}/comments` "The Red Wing job came out with 5.5 percent tax and Minnesota is higher. In the old program I typed the rate over by hand, and here there's nowhere to type it."
- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:builder}/comments` "Done. Every job now carries its own tax rate, and Minnesota jobs open at 6.875 percent plus whatever local rate you pick. My mistake: I copied the old county..."
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tax rate typed over per job, Minnesota rates added, Red Wing proposal reissued"

### Mon, May 24, 2027

- 3:01 PM Kayla Reinholt: `GET /me`
- 3:05 PM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "Forty jobs matched and I've worked only in the new one all week. The old program is read-only from today, and I put a sticky note on the PC so I don't open i..."

### Fri, May 28, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/docs` "larkspur-admin-guide.pdf" [S1:4]
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:main}`

### Tue, Jun 1, 2027

- 8:20 AM Kayla Reinholt: `GET /me`
- 8:24 AM Kayla Reinholt: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:51 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "Hollis and I ran the guide's steps on the live program: add a customer, load a price list, restore a proposal from last night's copy. Tomás did the restore f..."

### Wed, Jun 2, 2027

- 12:08 PM Gene Sorensen: `GET /me`
- 12:12 PM Gene Sorensen: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:20 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "I own the hosting account and the Microsoft app now, and Pradeep is a guest on both. The second admin login is in the safe with the alarm code, in an envelop..."

### Fri, Jun 4, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:24 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 9:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 9:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 9:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through July 9" [S1:10]

### Tue, Jun 8, 2027

- 5:36 PM Gene Sorensen: `GET /me`
- 5:42 PM Gene Sorensen: `POST /t/{org}/projects/{project:main}/handover/accept`

### Wed, Jun 9, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:19 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Jun 24, 2027

- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:08 PM Pradeep Tathineni: Gene's check came in the mail to the shop, and Kayla scanned it to neon1 on Tuesday. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Jul 6, 2027

- 8:31 AM Kayla Reinholt: `GET /me`
- 8:36 AM Kayla Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "A long proposal now breaks onto a second page and the column headings are missing there, so the customer sees a block of numbers with no labels. It only happ..."

### Wed, Jul 7, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Found it: the headings were set to repeat only on the first page. They repeat now, and I regenerated the Lindgren and Hauge proposals so the copies Kayla alr..."
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Column headings repeat on every page; two proposals regenerated"

### Mon, Jul 12, 2027

- 7:48 AM Gene Sorensen: `GET /me`
- 7:53 AM Gene Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:stage2}/comments` "Back from the lake. I read everything. Kayla still types the work orders by hand and I'd like that gone, but not in the middle of the season. Ask me again th..." [S1:10]

### Tue, Jul 13, 2027

- 8:48 AM Pradeep Tathineni: `GET /me`
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:stage2}/comments` "Understood. Stage 2 stays on the list at $5,700 until October 29 and nothing is billed in the meantime. Until then the guide is the first stop, and questions..." [S1:10]
- 8:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
