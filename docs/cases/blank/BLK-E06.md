# BLK-E06: A county action agency gets five buildings funded in 28 days, then builds them

Bellmeade Community Action Commission (62 staff, five service sites), blank, involved, full workflow, 2027-01-13 to 2027-12-10.

A rural action agency signs up with one federal deadline and no drawings for five aging service buildings. Pradeep acts as owner's representative: three architect bids, consultant studies, a 28-day clock that is 21 days for the architect, and a submission on a day the federal registration lapsed. Funding comes in June. A second phase bids the work, takes one change order and one credit under a total that cannot move, and closes in December.

Replay: 350 events, 315 calls; 302 native, 5 workaround, 8 gap, 35 outside 1NEON; 7 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Owner's representative | super | lead_engineer | Works Bellmeade in evening and lunch sittings around other clients. Answers comments the same day and keeps his own schedule on the project page. |
| Marjorie Teague, Executive Director | admin | sponsor, decision_maker | In the office 7:30 to 4:00 Eastern, phone first, reads 1NEON on her phone between meetings. Can sign up to $25,000 after the executive committee votes. Away April 12 to 14 for her sister's wedding in Tucson. |
| Dale Brannigan, Facilities Manager | editor | tech_contact | Out in the truck most days, writes in short sentences from his phone at lunch or after 5. Down with the flu February 22 to 25. |
| Rosalind Chu, Finance Director | editor | stakeholder | Monday to Thursday 8:00 to 4:30, later in a deadline week. Pays vendors on the second and fourth Thursday and closes the month by the 5th. Writes in numbers and wants a purchase order on every invoice. |
| Walter Pruitt, Board Chair, retired school superintendent | editor | stakeholder | Reads in the evening, writes full careful paragraphs, chairs the executive committee that meets by phone on short notice. |
| Nadine Corliss, Principal, Corliss Hartwell Architects | outside 1NEON | architect | Studio in Lexington. Sends drawings by email with her team's rolling schedule, works late before a deadline. |
| Gus Albrecht, Licensed hazardous materials consultant, Albrecht Environmental | outside 1NEON | consultant | Samples on site in the morning, lab results arrive in two to five working days. |
| Cal Ewing, Owner, Ewing Brothers Construction | outside 1NEON | contractor | On site at 6:30, answers the phone from a ladder and the email at night. |
| Hal Mercer, County building administrator | outside 1NEON | landlord | Owns the courthouse annex. Fiscal court meets the first and third Tuesday. |
| Ines Barrow, Program specialist, federal funding agency | outside 1NEON | funder | Answers the portal help line and email on federal business days, nine to five Eastern. |

## Sources

- **S8** [Browne Engineering & Construction, case study](https://brownee.com/the-sprint-northern-kentucky-community-action-commission-multiple-building-renovation/) (mid)
  1. "renovate a series of their service locations"
  2. "strict federal funding deadlines"
  3. "in just 28 days"
  4. "budget could not change"
  5. "negotiating contracts"
  6. "met virtually at a minimum of twice a week"
  7. "Federal Application was submitted on-time"
  8. "all the NKCAC buildings were fully funded"
  9. "21-day sprint"

## Log

### Wed, Jan 13, 2027

- 9:52 AM Marjorie Teague: A county judge-executive at the Rotary breakfast points Marjorie to Pradeep. The federal facilities notice she printed on January 8 closes March 12 at 5 pm Eastern. `POST /auth/signup` "Marjorie Teague" [S8:2]
- 10:03 AM Marjorie Teague: `GET /me`
- 10:34 AM Marjorie Teague: `POST /t/{org}/projects` "Five-site renovation: federal facilities application" [S8:1]
- 11:21 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items` "Five buildings, one federal deadline, no drawings" [S8:1]
- 11:48 AM Marjorie Teague: `POST /t/{org}/docs` "facilities-notice-of-funding.pdf" [S8:2]
- 11:48 AM Marjorie Teague: `POST /t/{org}/docs/{doc:nofo}/done?p={project:app}`
- 12:26 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items` "The five sites: who owns them and how old they are"
- 8:12 PM Pradeep Tathineni: `GET /me`
- 8:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:app}` **(gap)** not recorded: project.viewed.
- 8:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:ask}/triage` [S8:1]
- 8:46 PM Pradeep Tathineni: `POST /t/{org}/chat` "Marjorie, Pradeep at neon1. This page is free while we find out whether I fit: three people, 50 items, 10 files. Can we talk Friday at 2:30? I want to hear w..."

### Thu, Jan 14, 2027

- 7:41 AM Marjorie Teague: `GET /me`
- 8:02 AM Marjorie Teague: `POST /t/{org}/members/invite`
- 3:02 PM Rosalind Chu: `GET /me`
- 3:11 PM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:sites}/comments` "Rosalind, finance. Whatever number goes in the application is the number we are held to. I would rather say $1.8 million and mean it than $2 million and be t..." [S8:4]
- 5:44 PM Dale Brannigan: `GET /me`
- 5:51 PM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:ask}/comments` "Dale, facilities. I know every one of these roofs and boilers by sound. What I don't have is a drawing for anything but the Ninth Street building." [S8:1]

### Fri, Jan 15, 2027

- 2:30 PM Marjorie Teague: Thirty-minute fit call by phone. Marjorie reads the scoring sheet aloud and says the executive committee will vote on any contract over $25,000 by phone with two days' notice.
- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "What exists on paper for each building?"
- 5:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Who must consent before a drawing touches each building?"
- 6:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`

### Mon, Jan 18, 2027

- 10:10 AM Dale Brannigan: `GET /me`
- 10:24 AM Dale Brannigan: Martin Luther King Day: the offices are shut. Dale walks Maple Street with a flashlight and a phone and finds the old roof report in the boiler room file cabinet. `POST /t/{org}/docs` "headstart-roof-report-2019.pdf"
- 10:24 AM Dale Brannigan: `POST /t/{org}/docs/{doc:roof19}/done?p={project:app}`
- 10:31 AM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:paper}/comments` "Roof report is from 2019 and says five to seven years left. The leaks over the cubbies say it was optimistic. Nothing on file for Dover Street or Linden at all."

### Tue, Jan 19, 2027

- 10:20 AM Hal Mercer: Hal Mercer at the county tells Marjorie by phone that the fiscal court takes up the annex consent on Tuesday, February 2, and nothing about the windows can be drawn before then.
- 1:05 PM Marjorie Teague: `GET /me`
- 1:12 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:own}/comments` "Hal says the court meets February 2 and that the annex windows are on the agenda only if a letter reaches him by the 28th. Can you write the letter? I will s..."
- 6:12 PM Pradeep Tathineni: `GET /me`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The notice closes Friday March 12 at 5 pm Eastern" [S8:2]
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The total in the application cannot be raised after award" [S8:4]
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "A building nobody has surveyed can pull its whole line out of the budget"

### Wed, Jan 20, 2027

- 9:20 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:risk1}/comments` "If we hire the lab ourselves I need a written quote and a PO before anyone cuts a floor tile. Our policy is three quotes over $5,000, or a letter saying why ..." [S8:5]
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:risk1}/comments` "Understood. Gus Albrecht is one of two licensed consultants within 90 miles, so I will ask the other for a quote too and put both in front of you Monday. The..."

### Thu, Jan 21, 2027

- 4:15 PM Gus Albrecht: Gus Albrecht quotes $6,900 to sample all five buildings. The second consultant would start after March 1 and is out. Gus can be in Linden and Dover on February 8.

### Mon, Jan 25, 2027

- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "A: Owner's representative from award to submission" [S8:1]
- 6:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "B: Assemble the application, no procurement"
- 6:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "C: Hourly at $150, 90 to 120 hours"

### Tue, Jan 26, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Buildings with a drawing a designer can work from" [S8:1]
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Buildings sampled for asbestos and lead"
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 5:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`

### Wed, Jan 27, 2027

- 8:40 AM Marjorie Teague: `GET /me`
- 8:52 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "Walter will ask why $14,400 on top of an architect that costs six or seven times that. What do I tell him you are doing that the architect is not?"
- 4:31 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/docs` "annex-consent-letter-draft.docx"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:letter}/done?p={project:app}`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "The architect draws and estimates. I make sure all five sites get drawn on the same dates, that the lab and the architect are not waiting on each other, and ..."

### Thu, Jan 28, 2027

- 8:05 AM Marjorie Teague: `GET /me`
- 8:22 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:own}/comments` "Letter signed on letterhead. Dale will drive it to the courthouse at lunch, since email to Hal's office disappears."
- 9:10 AM Rosalind Chu: `GET /me`
- 9:16 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "The 30 percent now, 40 on submission and 30 at handover works for me if every invoice carries the grant's PO number and lands before the second or fourth Thu..."
- 12:41 PM Dale Brannigan: `GET /me`
- 12:46 PM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:own}/comments` "Handed it to Hal's assistant at 12:40 and she stamped my copy. It's on the court's agenda for the second."
- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:14 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/proposals`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 7:40 PM Walter Pruitt: `GET /me`
- 7:58 PM Walter Pruitt: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "I have read all three. I will support A to the committee, but I want it understood that I am buying a person who answers to Marjorie and to us, not a firm. I..." [S8:4]

### Mon, Feb 1, 2027

- 12:00 PM Walter Pruitt: Executive committee by phone at noon: four of five on the line vote yes to Option A and give Marjorie authority to sign the agreement. Walter calls Marjorie from the car afterward.
- 12:42 PM Marjorie Teague: `GET /me`
- 12:44 PM Marjorie Teague: `GET /t/{org}/projects/{project:app}`
- 12:49 PM Marjorie Teague: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 1:04 PM Marjorie Teague: `POST /t/{org}/agreement/sign`
- 1:12 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:opta}/approve` [S8:4]
- 6:08 PM Pradeep Tathineni: `GET /me`
- 6:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:app}` **(gap)** not recorded: project.viewed.
- 6:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 6:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:dep}/issue`
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/parts` "Procure"
- 6:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/parts` "Design sprint"
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/parts` "Assembly week" [S8:3]

### Tue, Feb 2, 2027

- 9:05 AM Rosalind Chu: `GET /me`
- 9:12 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "The deposit invoice came without a PO number and I can't release it. Please put BCAC-27-0114 on a new one. It makes the Thursday the 11th if it is back to me..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Send the architect request to the three prequalified firms" [S8:5]
- 4:50 PM Hal Mercer: The fiscal court votes five to one to consent to the annex window and insulation work and to sign the landlord letter. The one no wants the county's own roof fixed first.
- 6:02 PM Pradeep Tathineni: `GET /me`
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "My miss, Rosalind. I issued it before asking for the PO. Voiding that one now and sending a new one with BCAC-27-0114 on it tonight."
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:dep}/void`
- 6:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices` (workaround) A voided deposit invoice cannot be reissued from the decision, so the replacement is drafted by hand with the same amount..
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:dep2}/issue`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Prequalified architects the Commission can ask"

### Wed, Feb 3, 2027

- 8:35 AM Marjorie Teague: `GET /me`
- 8:41 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:own}/comments` "Hal sent the signed consent this morning, two pages. The court wants the Commission to carry the insurance on the window work and not the county. I said fine."

### Thu, Feb 4, 2027

- 1:10 PM Gus Albrecht: Gus Albrecht signs the Commission's purchase order for $6,900 and moves Linden and Dover to Monday the 8th, with Head Start and Ninth Street on the 10th. He wants a key and a door-opener at each.
- 6:15 PM Pradeep Tathineni: `GET /me`
- 6:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/deliverables` "Hazardous materials studies, five buildings"
- 6:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/deliverables` "Conceptual design package, five buildings"
- 6:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/deliverables` "Cost estimate and budget table"
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/deliverables` "Application uploaded and confirmed" [S8:7]

### Fri, Feb 5, 2027

- 12:25 PM Nadine Corliss: Three proposals arrive before noon. Corliss Hartwell offers $94,500 and a start on the 10th. Dunning and Vance is $88,200 but starts the 22nd. Harlan Stoneworks is $102,300 and knows Head Start. [S8:5]
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Architect proposals compared" [S8:5]
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Executive committee's yes to Corliss Hartwell at $94,500" (workaround) A board vote on a vendor award is a sign-off item people close by hand, with no amount, no limit and no signature..

### Mon, Feb 8, 2027

- 8:10 AM Dale Brannigan: `GET /me`
- 8:18 AM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:own}/comments` "Hal gave me the annex mechanical room key and the roof hatch combination on a sticky note. Gus is at Linden at 9 and I moved the seniors' lunch to the fellow..."
- 9:40 AM Gus Albrecht: Gus takes fourteen floor tile and mastic samples in Linden's hall and offices and nine pipe wraps at Dover. The tile is a 9-inch square with black glue under the carpet.
- 12:05 PM Walter Pruitt: The committee votes five to nothing for Corliss Hartwell at $94,500 once the attorney reads the contract. Walter phones Marjorie and asks her to tell Pradeep.
- 5:48 PM Pradeep Tathineni: `GET /me`
- 5:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:award}` "The Commission's own contract, over the $25,000 Marjorie can sign alone. The committee voted five to nothing by phone on February 8 at noon."
- 6:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:award}/comments` "Terms I got from Nadine by phone: 10 percent held back until the application is uploaded, drawings every Tuesday and Friday by 8 am, $500 a day off her fee a..." [S8:5]
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Architect award, contract terms and the Linden sampling plan"
- 6:52 PM Walter Pruitt: `GET /me`
- 6:54 PM Walter Pruitt: `GET /t/{org}/projects/{project:app}/items/{item:award}/comments`
- 6:58 PM Walter Pruitt: `POST /t/{org}/projects/{project:app}/items/{item:award}/comments` "I am content with the hold-back and the late credit. I am not content with a clause that charges the Commission when our staff are slow, because our staff ar..." [S8:5]

### Tue, Feb 9, 2027

- 8:25 AM Marjorie Teague: `GET /me`
- 8:33 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:award}/comments` "Attorney says cap it at five days and name Dale as the one who owns access. I told Nadine and she said fine, so long as the person who owns access has a phon..." [S8:5]

### Wed, Feb 10, 2027

- 8:00 AM Gus Albrecht: Gus samples Head Start's boiler room and cubby hall, the Ninth Street office and the annex with Hal's key. He wants the lab to run Linden first and promises an answer by the 24th.
- 5:30 PM Dale Brannigan: `GET /me`
- 5:41 PM Dale Brannigan: `POST /t/{org}/docs` "dover-dock-leveler-photos.jpg"
- 5:41 PM Dale Brannigan: `POST /t/{org}/docs/{doc:dover}/done?p={project:app}`
- 5:49 PM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:paper}/comments` "Wrong folder on the phone again. That is the Dover dock, not Linden's hall. I will delete it and send the Linden floor pictures you asked for."
- 5:51 PM Dale Brannigan: `DELETE /t/{org}/docs/{doc:dover}?p={project:app}`
- 6:03 PM Dale Brannigan: `POST /t/{org}/docs` "linden-hall-floor-before-sampling.jpg"
- 6:03 PM Dale Brannigan: `POST /t/{org}/docs/{doc:linden}/done?p={project:app}`

### Thu, Feb 11, 2027

- 1:30 PM Nadine Corliss: Marjorie signs the architect contract and Nadine countersigns by scan. Her broker's liability certificate is not attached, and the contract allows no notice to proceed without it. [S8:5]

### Fri, Feb 12, 2027

- 9:05 AM Nadine Corliss: The broker emails the certificate at 9:04 am. Nadine's office forwards it to Pradeep with two lines saying her team is already measuring Ninth Street.
- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:dep2}/payments`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Notice to proceed to Corliss Hartwell and Albrecht" [S8:9]
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/labels` "Maple Street Head Start"
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/labels` "Dover Street Pantry"
- 12:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/labels` "Linden Senior Center"
- 12:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/labels` "Courthouse Annex"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/labels` "Ninth Street Family Center"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Maple Street Head Start: survey, roof and heating concept, estimate" [S8:1]
- 1:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Dover Street pantry: dock leveler, walk-in cooler and floor drain concept, estimate"
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Linden Senior Center: accessible entrance and restrooms concept, estimate"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Courthouse Annex energy office: windows, insulation and lighting concept, estimate"
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Ninth Street Family Resource Center: parking, ramp and lighting concept, estimate"
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/events` "Sprint call: architect, lab, Marjorie, Dale (Tuesday)" [S8:6]
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/events` "Sprint call: architect, lab, Marjorie, Dale (Friday)" [S8:6]
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The Commission's federal applicant registration must be active on March 12"
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/relations`
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Notice to proceed, five site tasks, labels and the two weekly calls"

### Tue, Feb 16, 2027

- 8:30 AM Nadine Corliss: First Tuesday call. Nadine shows the Ninth Street overlay. Her crew measured Maple Street's north wing Monday while Head Start was shut for the holiday. Gus says tile results come tomorrow. [S8:6]
- 9:05 AM Rosalind Chu: `GET /me`
- 9:12 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:regrisk}/comments` "Registration is active and renews in December. I looked it up on the portal and took a screenshot for the file."
- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:regrisk}/comments` "Thank you. For the file, please paste the expiry date as written under the Commission's exact legal name. I only need the date and the name on the page."
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Annex lease summary and a second walk with the county"

### Wed, Feb 17, 2027

- 8:30 AM Marjorie Teague: `GET /me`
- 8:34 AM Marjorie Teague: `GET /t/{org}/projects/{project:app}/items/{item:chg1}/comments`
- 8:38 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:chg1}/comments` "Reasonable. Hal did not read our first letter at all. I would rather pay $900 than have the annex fall out of the application on the 12th."
- 8:44 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:chg1}/approve-change`
- 3:00 PM Gus Albrecht: The lab's first read: Linden's hall floor tile is positive and the mastic needs an electron microscope, which takes weeks. Head Start, Ninth Street and the annex are clean. Dover's sealant is unclear.
- 6:25 PM Pradeep Tathineni: `GET /me`
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Linden's floor tile has asbestos and the mastic result is weeks away" [S8:4]
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:t3}/comments` "Nadine, Gus's tile result is positive, mastic pending. Draw Linden's entrance and restrooms so the hall floor is left alone as far as the code lets you, and ..."
- 6:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Sprint call one, the lease summary for Hal and the asbestos result"

### Fri, Feb 19, 2027

- 8:35 AM Nadine Corliss: Friday call. Drawings for Ninth Street and the annex are in review. Nadine needs Dale to say what happens at the east drain in a hard rain before she draws the lot. [S8:6]
- 12:20 PM Dale Brannigan: `GET /me`
- 12:24 PM Dale Brannigan: `GET /t/{org}/projects/{project:app}/items/{item:t5}/comments`
- 12:27 PM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:t5}/comments` "East drain backs up past the second parking row when it rains an inch or more. Last July the water was at the ramp. I will take pictures next time it comes d..."
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:t4}`
- 5:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:t4}`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "First week: two buildings drawn, one lab result in" [S8:6]

### Mon, Feb 22, 2027

- 8:05 AM Dale Brannigan: `GET /me`
- 8:12 AM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:t1}/comments` "Flu. The doctor says stay home until Thursday at the earliest. Hal's key and the Maple Street boiler room key are in the green box on my desk. I am sorry abo..."
- 8:40 AM Marjorie Teague: `GET /me`
- 8:46 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:t1}/comments` "I have the green box. I will let Nadine's people into Maple Street at 8 tomorrow and Ninth Street on Wednesday. Do not call Dale."
- 5:50 PM Pradeep Tathineni: `GET /me`
- 5:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}`

### Tue, Feb 23, 2027

- 8:30 AM Nadine Corliss: Tuesday call. Nadine's crew lost Monday morning at Maple Street, the boiler room being locked. Marjorie let them in at 8 today. Maple Street drawings slip to Friday. [S8:6]

### Fri, Feb 26, 2027

- 10:00 AM Gus Albrecht: Gus emails five one-page findings. Only Linden's tile and mastic carry a positive. Dover's sealant is non-friable and goes in the allowance as a note. The lab report is dated the 24th.
- 11:42 AM Pradeep Tathineni: `GET /me`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/docs` "albrecht-findings-five-sites.pdf"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:studies}/done?p={project:app}`
- 11:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:m2}`
- 12:10 PM Dale Brannigan: `GET /me`
- 12:16 PM Dale Brannigan: `POST /t/{org}/projects/{project:app}/items/{item:t5}/comments` "Back in the truck. It rained 1.3 inches Thursday night and the east drain overflowed to the ramp again. I have twelve pictures and a video, sending the best ..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Studies in. Maple Street drawings a day behind"

### Tue, Mar 2, 2027

- 8:30 AM Nadine Corliss: Tuesday call. Twenty-eight of 41 sheets are done and Maple Street is caught up. Nadine promises draft estimates for all five sites by Wednesday night. [S8:6]
- 7:20 PM Walter Pruitt: `GET /me`
- 7:27 PM Walter Pruitt: `POST /t/{org}/projects/{project:app}/items/{item:deadline}/comments` "The full board meets Thursday the 11th, the night before the deadline. I will tell them the number and the date but I cannot ask them for anything, so the ap..." [S8:2]

### Wed, Mar 3, 2027

- 4:40 PM Nadine Corliss: The draft estimates come in at $1,548,000 for construction against a $1,440,000 target. Maple Street is $541,000, Dover $251,500, Linden $351,000, the annex $171,000 and Ninth Street $233,500. [S8:4]
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:fixed}/comments` "The five estimates add to $1,548,000, which is $108,000 above the $1,440,000 that fits the total with contingency and soft costs. Nothing can be added to the..." [S8:4]

### Thu, Mar 4, 2027

- 8:15 AM Marjorie Teague: `GET /me`
- 8:22 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:fixed}/comments` "I can't raise it and I won't cut the Head Start roof or the Linden restrooms. If something has to go, it is parking lot and lighting before it is a child's c..." [S8:4]
- 2:00 PM Nadine Corliss: Two-hour call, all four. Three rooftop units not four at Maple Street, a smaller pantry cooler, Linden's hall floor left alone, fewer annex windows, retrofit lights on Ninth Street's poles. [S8:4]
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Budget back inside the total: $1,440,000 in five lines" [S8:4]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Estimate review, cuts with Nadine and the budget arithmetic"
- 6:15 PM Rosalind Chu: `GET /me`
- 6:21 PM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:fixed}/comments` "Construction $1,440,000 plus 10 percent contingency $144,000 plus soft costs $212,000 is $1,796,000. I put the soft costs together: architect $94,500, lab $6..." [S8:4]

### Fri, Mar 5, 2027

- 8:35 AM Nadine Corliss: Friday call. The sets and estimates upload tonight. Two Linden restroom sheets still wait on the structural engineer's stamp, which Nadine's office promises by noon. [S8:6]
- 9:12 PM Nadine Corliss: At 9:12 pm Nadine sends the 41-sheet set and the five estimates, on the due date by three hours. She writes that she will answer questions until midnight. [S8:3]
- 9:40 PM Pradeep Tathineni: `GET /me`
- 9:46 PM Pradeep Tathineni: `POST /t/{org}/docs` "bellmeade-design-package-v1.pdf"
- 9:46 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:design1}/done?p={project:app}`
- 9:53 PM Pradeep Tathineni: `POST /t/{org}/docs` "estimates-five-sites-rev1.xlsx"
- 9:53 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:est1}/done?p={project:app}`
- 10:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 10:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:t1}/comments` "Sheet A-201 still shows four rooftop units and the estimate prices three. The estimate is right. Please reissue the sheet Monday morning, and mark the fourth..."
- 10:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Receiving the design package, tie-out of five estimates to the budget"

### Mon, Mar 8, 2027

- 10:00 AM Ines Barrow: The portal help desk answers Pradeep's Friday email: the environmental narrative must be uploaded as five separate files, one for each building, and not as one combined document. [S8:2]
- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Five separate environmental narratives for the portal"
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Sheet review with Nadine, five narratives split, portal help desk email"

### Tue, Mar 9, 2027

- 8:20 AM Marjorie Teague: `GET /me`
- 8:26 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:chg2}/comments` "The help desk did not tell anyone this in January. I would rather pay you than read a rejection page on Friday. Approving."
- 8:31 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:chg2}/approve-change`
- 8:35 AM Nadine Corliss: Last Tuesday call. Nadine reissues the sheet index with 39 sheets and says the structural stamp for Linden is on both restroom sheets. Gus will sign his narrative pages tonight. [S8:6]
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Five narrative cover statements and the landlord letter packet"

### Wed, Mar 10, 2027

- 10:10 AM Rosalind Chu: `GET /me`
- 10:22 AM Rosalind Chu: `POST /t/{org}/docs` "budget-table-final.xlsx"
- 10:22 AM Rosalind Chu: `POST /t/{org}/docs/{doc:budget}/done?p={project:app}`
- 10:30 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:fixed}/comments` "Final budget table is up. It foots to $1,796,000 and the five site tabs match Nadine's revised estimates to the dollar. I have signed the budget certification." [S8:4]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Checklist walk against the notice, budget tie-out, first full upload dry run"

### Thu, Mar 11, 2027

- 12:00 AM 1NEON: The Commission's registration on the federal portal reaches its expiry date at midnight. The renewal reminder went to a mailbox its last finance director used and nobody has opened since 2025.
- 8:50 AM Rosalind Chu: `GET /me`
- 8:58 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:regrisk}/comments` "I made a mistake. The screenshot I posted was the Housing Corporation's registration, not the Commission's. The Commission's lapsed at midnight and the porta..."
- 9:30 AM Ines Barrow: The help desk reactivates once the certifications are re-signed and the signer's identity is checked, one to two business days. A program specialist can flag the file as waiting on reactivation. [S8:2]
- 9:41 AM Pradeep Tathineni: `GET /me`
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The Commission's federal registration expired at midnight, the day before the deadline" [S8:2]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "Marjorie, you are the registered signer and the help desk will call you. Answer at your desk line, not the cell. I am sitting on every file and I will stay o..."
- 10:20 AM Marjorie Teague: `GET /me`
- 10:26 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "Re-signed the certifications at 10:15 and the help desk checked my license and my birth date over the phone. They say the flag goes in this afternoon and act..."
- 7:15 PM Walter Pruitt: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "The board heard all of it tonight. They voted to support the application at $1,796,000 and to ask nothing of the staff before Monday. Marjorie, go home when ..."

### Fri, Mar 12, 2027

- 12:40 AM Nadine Corliss: Nadine's office fixes two sheet references the funder's checklist wants in the footers and sends Pradeep a clean set at 12:40 am. She turns her phone off and says it comes back on at seven. [S8:3]
- 1:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "1:10 am. Package is complete and named the way the checklist asks: 31 files, 188 MB. Only the portal login is missing. Rechecking the registration every hour..." [S8:3]
- 8:41 AM Ines Barrow: The program specialist confirms the Commission's registration is active as of 8:41 am. She adds a note to the file that the application may be late-validated and tells Marjorie to upload today. [S8:2]
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "Active at 8:41. I am starting the upload and Marjorie will sign the forms as each page opens. Rosalind, I need the bank details page from you in the next hour."
- 3:52 PM Marjorie Teague: Marjorie presses submit at 3:52 pm Eastern with the portal's page counter showing 31 of 31 files. The page says Received, validation to follow. [S8:7]
- 4:05 PM Marjorie Teague: `POST /t/{org}/docs` "portal-confirmation-march-12.pdf" [S8:7]
- 4:05 PM Marjorie Teague: `POST /t/{org}/docs/{doc:confirm}/done?p={project:app}`
- 4:12 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:reg}/comments` "Submitted at 3:52 with an hour and eight minutes to spare. Confirmation page saved here. I am going to sit in my car for ten minutes." [S8:7]
- 5:08 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Overnight assembly, upload and the portal registration emergency, March 11 and 12"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:prog}/issue`

### Mon, Mar 15, 2027

- 9:20 AM Rosalind Chu: `GET /me`
- 9:23 AM Rosalind Chu: `GET /t/{org}/projects/{project:app}`
- 9:28 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:opta}/comments` "The portal says Received, not Validated. My rule is that I don't pay for a submission until the funder has accepted it as complete. If it bounces we have pai..."
- 10:02 AM Marjorie Teague: `GET /me`
- 10:09 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/invoices/{invoice:prog}/dispute`

### Wed, Mar 17, 2027

- 3:30 PM Ines Barrow: The funder's validation email arrives: the application is complete and eligible for review, with no missing attachments. Marjorie forwards it to Rosalind and Pradeep within the minute. [S8:7]
- 7:20 PM Pradeep Tathineni: `GET /me`
- 7:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:prog}/dispute/resolve`
- 7:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:m1}` [S8:1]
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`

### Thu, Apr 8, 2027

- 10:05 AM Ines Barrow: The review panel sends three questions through the portal: backup for the Maple Street rooftop units, the Linden lab report in full, and a notarized landlord letter. Answers due April 16 at 5 pm. [S8:2]

### Fri, Apr 9, 2027

- 1:55 PM Marjorie Teague: `GET /me`
- 2:03 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:ask}/comments` "Three questions from the panel. I am in Tucson Monday through Wednesday for my sister's wedding but I will have my phone and I can approve anything from it."
- 6:45 PM Pradeep Tathineni: `GET /me`
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:prog}/payments`
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Answer the panel's three questions by April 16"

### Wed, Apr 14, 2027

- 10:10 AM Gus Albrecht: The electron microscope result is back. Linden's mastic is positive at six percent and Dover's dock sealant at two. Abating the hall needs containment and air monitoring the allowance did not carry.
- 6:30 PM Pradeep Tathineni: `GET /me`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items/{item:fixed}/comments` "Written notice before anything moves, as you asked. Abatement at Linden and Dover now costs $18,200 more than the allowance. I move it out of contingency: $1..." [S8:4]
- 6:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Rewrite the budget revision and answer the panel's questions"
- 7:40 PM Marjorie Teague: `GET /me`
- 7:46 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:chg3}/approve-change`

### Thu, Apr 15, 2027

- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/docs` "panel-response-and-budget-revision.pdf"
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:resp}/done?p={project:app}`

### Fri, Apr 16, 2027

- 11:40 AM Marjorie Teague: `GET /me`
- 11:56 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:clar}/comments` "Signed, notarized and uploaded at 11:50. Hal's notary caught a misspelled county on the letter and Dale drove it back for a new stamp. The portal says Received."
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/items/{item:clar}`

### Thu, May 20, 2027

- 6:15 PM Pradeep Tathineni: `GET /me`
- 6:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "Nothing from the funder since the answers went in"

### Fri, Jun 4, 2027

- 1:30 PM Ines Barrow: The award notice posts to the portal: all five sites approved at $1,796,000, with the revised allocation accepted. The grant agreement follows in two to three weeks. [S8:8]
- 1:48 PM Marjorie Teague: `GET /me`
- 1:55 PM Marjorie Teague: `POST /t/{org}/projects/{project:app}/items/{item:ask}/comments` "All five buildings are funded. I read the award page four times in my office with the door shut. Please tell Nadine and Gus before I call the board." [S8:8]

### Mon, Jun 7, 2027

- 6:05 PM Pradeep Tathineni: `GET /me`
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The application file: every submitted document, the confirmation and the panel's answers"
- 6:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "The funder's reporting dates and who owes each one"
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/handover`
- 6:49 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:app}` **(gap)** not recorded: project.viewed.
- 6:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:app}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 7:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:fin}/issue`

### Tue, Jun 8, 2027

- 9:10 AM Marjorie Teague: `GET /me`
- 9:22 AM Marjorie Teague: `POST /t/{org}/projects/{project:app}/handover/accept` [S8:8]
- 9:40 AM Rosalind Chu: `GET /me`
- 9:43 AM Rosalind Chu: `GET /t/{org}/projects/{project:app}/contract`
- 9:47 AM Rosalind Chu: `POST /t/{org}/projects/{project:app}/items/{item:h2}/comments` "The final invoice is $6,570 and every line matches an approval I saw. It goes on the June 24 run with the PO number."

### Fri, Jun 25, 2027

- 6:30 PM Pradeep Tathineni: `GET /me`
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/invoices/{invoice:fin}/payments`
- 6:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/items` "What the March 11 registration lapse taught us"
- 6:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:app}/move`

### Mon, Jun 28, 2027

- 6:30 PM Pradeep Tathineni: `GET /me`
- 6:38 PM Pradeep Tathineni: `POST /t/{org}/projects` "Five-site construction: bids, award and delivery" [S8:5]
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "A: Owner's representative through closeout"
- 7:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "B: Bids and award only"
- 7:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/proposals`

### Tue, Jun 29, 2027

- 10:00 AM Rosalind Chu: `GET /me`
- 10:07 AM Rosalind Chu: `POST /t/{org}/projects/{project:build}/items/{item:bopa}/comments` "The PO for this one is BCAC-27-0261. Please put it on the deposit bill from the start. And the funder wants quarterly reports, so I need a monthly figure fro..."
- 6:33 PM Pradeep Tathineni: `GET /me`
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items/{item:bopa}/comments` "Yes to both, Rosalind. The first of each month I post what has been paid, what is approved but unpaid, and what is left in contingency, in the same lines as ..."

### Wed, Jun 30, 2027

- 1:10 PM Marjorie Teague: `GET /me`
- 1:18 PM Marjorie Teague: The executive committee votes five to nothing for Option A at noon by phone. Walter tells Marjorie that the vote is on the minutes and she may sign. `POST /t/{org}/projects/{project:build}/items/{item:bopa}/approve`
- 7:10 PM Pradeep Tathineni: `GET /me`
- 7:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}` **(gap)** not recorded: project.viewed.
- 7:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/invoices/{invoice:bdep}` **(gap)** not recorded: invoice.updated.
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bdep}/issue`
- 7:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`

### Fri, Jul 9, 2027

- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bdep}/payments`

### Thu, Aug 5, 2027

- 2:00 PM Cal Ewing: Bids open at 2 pm, Pradeep on video. Ewing Brothers $1,318,500, Hardin Brothers $1,376,000, Pike and Sons $1,402,750, one no-bid. Ewing's price carries the revised abatement. [S8:5]
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Bids opened August 5, tabulated line by line" [S8:5]

### Mon, Aug 9, 2027

- 6:30 PM Pradeep Tathineni: `GET /me`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Executive committee's yes to Ewing Brothers at $1,318,500" (workaround) A board vote on a vendor award is a sign-off item people close by hand, with no amount, no limit and no signature..

### Wed, Aug 11, 2027

- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:47 PM Pradeep Tathineni: Walter reports the committee voted five to nothing at noon, subject to the attorney's reading of Ewing's contract and a clean bond. `PATCH /t/{org}/projects/{project:build}/items/{item:award2}` "The Commission's own contract, far above what Marjorie can sign alone. The committee voted five to nothing on August 11, subject to the attorney's reading an..."

### Thu, Aug 12, 2027

- 3:30 PM Cal Ewing: Marjorie and Cal sign the $1,318,500 contract Thursday afternoon: 5 percent retainage, $400 a day after December 10, bond and insurance in hand. Cal wanted weather days capped, and gets ten. [S8:5]

### Mon, Sep 20, 2027

- 9:25 AM Dale Brannigan: `GET /me`
- 9:32 AM Dale Brannigan: Tear-off at Maple Street shows 640 square feet of soaked roof deck over the cubby hall. Cal prices the replacement at $31,200 and tarps the opening at his own cost. `POST /t/{org}/projects/{project:build}/items/{item:bidtab}/comments` "The deck over the cubbies is mush. Cal tarped it last night. He needs a yes in three days or the roof stays open and it rains Thursday."
- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Change order 1: replace rotted roof deck over the Maple Street cubby hall" (workaround) A contractor's change order is a change item with free-text cost. There is no contract sum, running total of approved orders, or contingency left.. [S8:4]
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/waiting`

### Wed, Sep 22, 2027

- 11:10 AM Marjorie Teague: `GET /me`
- 11:18 AM Marjorie Teague: The program specialist's written approval of change order 1 arrives at 10:30 am, two business days after the request, with the budget total unchanged at $1,796,000. `POST /t/{org}/projects/{project:build}/items/{item:co1}/approve-change` [S8:4]
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/waiting/clear`

### Fri, Oct 15, 2027

- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:18 PM Pradeep Tathineni: Linden's first air clearance on October 6 failed at 0.021 fibers per cc. Cal's crew re-cleaned and Gus's retest on October 12 passed at 0.004. The seniors came back to the hall on Friday. `POST /t/{org}/projects/{project:build}/items` "Linden's first air clearance failed, retest passed six days later"
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices`
- 6:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bprog}/issue`
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "September spending: $396,400 billed by Ewing, contingency $107,160"
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Change order 2: four light poles instead of six at Ninth Street" (workaround) A credit from the contractor is a change item with a negative cost typed as text, so nothing adds it back to contingency.. [S8:4]

### Mon, Oct 18, 2027

- 9:35 AM Marjorie Teague: `GET /me`
- 9:41 AM Marjorie Teague: `POST /t/{org}/projects/{project:build}/items/{item:co2}/approve-change`

### Mon, Nov 15, 2027

- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:26 PM Pradeep Tathineni: Veterans Day fell on Rosalind's second Thursday, so the Commission's run went out on Friday the 12th instead. `POST /t/{org}/projects/{project:build}/invoices/{invoice:bprog}/payments`

### Mon, Dec 6, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Manuals, warranties, as-builts and the closed punch lists for all five sites"
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/handover`
- 5:40 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}` **(gap)** not recorded: project.viewed.
- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/issue`

### Tue, Dec 7, 2027

- 9:10 AM Marjorie Teague: `GET /me`
- 9:15 AM Marjorie Teague: `GET /t/{org}/projects/{project:build}/contract`
- 9:22 AM Marjorie Teague: `POST /t/{org}/projects/{project:build}/handover/accept` [S8:8]

### Fri, Dec 10, 2027

- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/payments`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
