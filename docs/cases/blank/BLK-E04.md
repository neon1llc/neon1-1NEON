# BLK-E04: Who told Tomás about the nursery ceiling? A three-building church gets one request desk

Tamarack Hill Fellowship (17 staff, about 60 volunteers, 3 buildings), blank, involved, core workflow, 2027-02-23 to 2027-10-29.

A rural Oregon church runs maintenance from a pastor's memory, a part-time coordinator's truck clipboard and one spreadsheet, until a ceiling tile drops in the nursery. Pradeep builds a request desk with a priority step, vendor records and printed room cards. Easter, a roof leak, a trustee's spending limit, an unpaid change order and a worn-out volunteer slow it, but by October 13 of 18 requests are closed, 11 with a vendor and a cost on them, and a furnace is voted with two quotes on the table.

Replay: 349 events, 333 calls; 322 native, 3 workaround, 10 gap, 14 outside 1NEON; 2 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Pacific-friendly weekdays on a laptop. Never works in the sanctuary on a Sunday morning. |
| Gil Ostrander, Executive pastor | admin | sponsor, decision_maker | Monday is his day off. Tuesday to Friday at the office desktop, Sundays all morning. Writes in numbered lines, an engineer before he was a pastor. Can sign up to $2,500 without the finance committee. |
| Tomás Reyes, Facilities coordinator (part time) | editor | tech_contact | 28 hours, Tuesday to Saturday 7 am to 1 pm. On a phone in the truck, lowercase, building and room first. |
| Priscilla Hahn, Office administrator and bookkeeper | editor | stakeholder | Monday to Thursday 8:30 to 3, desktop. Cuts checks on the second Thursday. Quotes dates and dollar amounts. |
| Lorna Beck, Trustee and treasurer (volunteer) | viewer | stakeholder | Reads in the evening after her day job. Chairs the finance committee, second Thursday at 7 pm. |
| Marcia Delacroix, Children's ministry director | viewer | stakeholder | Monday to Friday mornings in the Family Center, Sundays all day. Phone only, warm and specific about rooms. |
| Walt Ferreira, Building care volunteer | editor | stakeholder | Retired plumber, 74. Tuesday and Thursday mornings with a phone he types on with one finger. Phones Tomás for anything urgent. |
| Dale Kessler, Owner, Kessler Plumbing | outside 1NEON | vendor | Answers his own phone before 6 pm. Invoices on paper once a month. |
| Ines Moreau, Estimator, Bayline Roofing | outside 1NEON | vendor | Quotes in writing, two weeks out in the wet season. |
| Ray Tolliver, Service manager, Cascade Heating and Air | outside 1NEON | vendor | Calls back the same day, quotes by email the next. |

## Sources

- **S1** [Coast, customer case study](https://coastapp.com/customers/redeemers-fellowship-maintenance-needs/) (small)
  1. "It often relied on one person's memory and volunteers who did the best they could"
  2. "A lot of things were falling through the cracks"
  3. "If a door's broken, they pull up the QR code and submit a request"
  4. "Grace can assign it a priority level before handing it off to Tony"
  5. "now tracks about 40 vendors, including contractors for plumbing and cement work"
  6. "has successfully tracked and completed more than 200 work orders"
  7. "the church's three large buildings — an office building, worship center and ministry center"
  8. "handing over the Excel sheet that Grace was previously working from"
  9. "they waited at least six weeks to follow up with him"
  10. "17 employees (and lots of volunteers)"

## Log

### Tue, Feb 23, 2027

- 9:12 AM Gil Ostrander: After Sunday's service Marcia shows Gil a ceiling tile that dropped onto the nursery changing table. Gil emails Pradeep: this was reported twice and nobody can say to whom. [S1:2]
- 10:44 AM Pradeep Tathineni: Pradeep calls Gil back for 25 minutes, then opens an account for the church before he forgets the details. `GET /me`
- 10:51 AM Pradeep Tathineni: `POST /orgs` "Tamarack Hill Fellowship"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/members/invite` [S1:10]
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects` "Facilities request desk" [S1:7]
- 11:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:desk}` **(gap)** not recorded: project.viewed.

### Wed, Feb 24, 2027

- 8:38 AM Gil Ostrander: Gil opens the invitation at his office desktop with his coffee, before the Wednesday staff meeting. `GET /me`
- 8:40 AM Gil Ostrander: `GET /t/{org}/projects/{project:desk}`
- 8:47 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items` "Maintenance runs on whoever remembers it" [S1:1]
- 8:58 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "Sunday a ceiling tile fell on the changing table in the Family Center nursery. Marcia says she reported the stain in January. Nobody can find where." [S1:2]
- 11:05 AM Tomás Reyes: Tomás opens the invitation on his phone in the truck between the Office boiler and the Sanctuary parking lot. `GET /me`
- 11:12 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "i have the nursery stain on my clipboard since jan 12. never got to it, boiler in the office took two weeks. the clipboard lives on my dash and it is a mess" [S1:1]
- 1:32 PM Gil Ostrander: `POST /t/{org}/docs` "maintenance-log.xlsx" [S1:8]
- 1:33 PM Gil Ostrander: `POST /t/{org}/docs/{doc:sheet}/done?p={project:desk}`
- 1:39 PM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "That is my sheet: 212 rows since 2024. A third have no date closed and a few say 'done?'. Please don't clean it up before you look at it. We did look at a ma..." [S1:9]
- 2:41 PM Pradeep Tathineni: `GET /me`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "Thanks, Gil. Two things before I walk the buildings Friday: who besides you and Tomás ever logs a job, and who decides to spend money on one? And can Priscil..." **(gap)** no email to gil, priscilla.

### Thu, Feb 25, 2027

- 8:55 AM Priscilla Hahn: Priscilla joins from the front-office desktop on her Thursday, before the morning's mail. `GET /me`
- 9:08 AM Priscilla Hahn: `POST /t/{org}/docs` "vendors-paid-2025-2026.xlsx" [S1:5]
- 9:08 AM Priscilla Hahn: `POST /t/{org}/docs/{doc:vendors}/done?p={project:desk}`
- 9:14 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "Thirty-seven vendors were paid out of QuickBooks in 2025 and 2026. Kessler Plumbing appears three ways, as Kessler, Kessler Plmbg and D. Kessler. Anything un..." [S1:5]
- 6:20 PM Lorna Beck: Lorna opens the invitation after supper, from her own kitchen laptop. `GET /me`
- 6:31 PM Lorna Beck: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "The board hears about maintenance when something breaks, so I will read along. Anything over $2,500 has to go to the finance committee, which meets the secon..."

### Fri, Feb 26, 2027

- 9:10 AM Marcia Delacroix: Marcia opens the invitation on her phone in the Family Center before her volunteers arrive. `GET /me` [S1:2]
- 9:19 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items/{item:ask}/comments` "I texted Tomás about the nursery stain on January 12 and told Gil in the hallway on the 19th. Neither of them dropped it on purpose, we just never wrote it a..." [S1:2]
- 10:05 AM Pradeep Tathineni: Pradeep spends Friday morning walking the Office, the Sanctuary and the Family Center with Tomás, stopping at every mop closet and breaker panel. [S1:7]
- 1:40 PM Pradeep Tathineni: `GET /me`
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "How does a broken thing get from someone's mouth to a repaired thing?" [S1:1]
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Kessler Plumbing, Dale Kessler" [S1:5]
- 2:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Bayline Roofing, Ines Moreau" [S1:5]
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Cascade Heating and Air, Ray Tolliver" [S1:5]
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Umpqua Valley Concrete" [S1:5]
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Photos of every main water shutoff, breaker panel and boiler"

### Sat, Feb 27, 2027

- 7:50 AM Tomás Reyes: Saturday, Tomás sets up the Sanctuary for the 5 pm service and stops at each panel with his phone. `GET /me`
- 8:21 AM Tomás Reyes: `POST /t/{org}/docs` "shutoffs-and-panels.jpg"
- 8:21 AM Tomás Reyes: `POST /t/{org}/docs/{doc:shutoffs}/done?p={project:desk}`
- 8:30 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:shutoffs}/comments` "collage of the 11 i could reach today. the family center gas shutoff is behind the stack of folding tables in the mop closet so i couldnt shoot it. will move..."

### Mon, Mar 1, 2027

- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Nothing is worked on in the Sanctuary from Saturday 3 pm to Sunday 1 pm"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Anything over $2,500 goes to the finance committee, which meets the second Thursday at 7 pm"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Every request names its building and room"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Gil sets the priority before Tomás takes a job" [S1:4]
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "A finished job names the vendor, what was paid and who approved it" [S1:5]
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "A person with no email or smartphone can still ask for a repair" [S1:3]

### Tue, Mar 2, 2027

- 7:48 AM Tomás Reyes: `GET /me`
- 7:52 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:rq4}/comments` "walt wont ever do email. he phones me and i type it in for him, thats fine by me as long as i dont have to type the same thing twice. the kitchen ladies just..." [S1:3]
- 9:35 AM Gil Ostrander: `GET /me` [S1:4]
- 9:41 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:rq2}/comments` "I will set priorities, but not at my desk for forty requests a week. It has to work from my phone in the hallway in under a minute, or I will go back to the ..." [S1:4]
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "The queue goes quiet because only Gil and Tomás ever open it"

### Wed, Mar 3, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "A: the request desk, vendor record and a priority step for all three buildings"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "B: load the sheet and the vendor list, and stop"

### Thu, Mar 4, 2027

- 9:27 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Can Walt ask for something without an account? He won't ever remember a password and I am not going to make him learn one at 74."
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Not as I'd want. Every person who files directly needs an invited seat. Walt gets one so he can see the queue, and when he'd rather phone, Tomás enters it un..." [S1:3]
- 11:20 AM Pradeep Tathineni: Pradeep looks for a way to give a room card a code that opens the request form without a sign-in, the way a QR code would, and finds 1NEON has none. **(gap)** A room card can't open a request form for someone who has no account. Every person who files needs an invited seat and a sign-in.. [S1:3]

### Fri, Mar 5, 2027

- 8:40 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "five weeks and holy week is in the middle. im off thursday and friday the 25th and 26th and every room is booked. also im 28 hours, if setup eats my week i c..."

### Mon, Mar 8, 2027

- 9:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:opta}`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:optb}`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/proposals`

### Tue, Mar 9, 2027

- 7:43 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "proposal says three weeks. that is the week of the 22nd, i told you holy week. is that a typo"
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:opta}`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Tomás, it was my mistake: I changed it to three weeks while shortening the text and didn't check it against your note. It's five weeks again with the week of..."
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/proposals`
- 7:05 PM Lorna Beck: `GET /me`
- 7:14 PM Lorna Beck: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "For the committee on Thursday: what does the church own when you are finished, and what does it cost us each year to keep it? I would rather not vote a one-t..."

### Wed, Mar 10, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Lorna, the church owns the project, the job and vendor records, the room cards and the sheet, all as files and pages in its own 1NEON account. The only recur..."
- 11:44 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "I cut checks the second Thursday of the month, so if the deposit invoice reaches me after April 8 it waits until May 13. If it matters to you, send it as soo..."

### Thu, Mar 11, 2027

- 8:36 PM Lorna Beck: The finance committee meets Thursday at 7 pm in the Office conference room. Four of five vote yes on option A, with a ceiling of $4,500 for the whole engagement. `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "The committee voted four to one for option A, with an all-in limit of $4,500. Gil can sign. The one no was about the other 198 rows staying in a spreadsheet;..."

### Fri, Mar 12, 2027

- 9:44 AM Gil Ostrander: `GET /me`
- 9:48 AM Gil Ostrander: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:02 AM Gil Ostrander: `POST /t/{org}/agreement/sign`
- 10:09 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/approve`
- 10:17 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Signed. The week of the 22nd is Holy Week and we are open every night, so please don't ask Tomás or me for anything that week. Start Monday."

### Mon, Mar 15, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:17 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}`
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/move`
- 9:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:desk}` **(gap)** not recorded: project.viewed.
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/invoices/{invoice:dep}/issue`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:opta}/comments` "Priscilla, the $1,260 deposit invoice is issued today so it makes your April 8 check run. Gil has it as the decision maker; I've left it to you to say if it ..."
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/parts` "Build the desk"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/parts` "Load and teach"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/parts` "Live with Tomás"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/labels` "Office"
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/labels` "Sanctuary"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/labels` "Family Center"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/labels` "Needs a vendor" [S1:5]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/labels` "Safety"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/deliverables` "Vendor record: every paid vendor with its history"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/deliverables` "Request desk live in all three buildings"
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/deliverables` "The care crew can run it without me"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Enter the vendor history, one vendor at a time"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Move the folding tables off the Family Center gas shutoff"
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Labels, parts and deliverables set up, people named, shutoff photos read"

### Tue, Mar 16, 2027

- 7:48 AM Tomás Reyes: `GET /me`
- 7:55 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:tables}/comments` "tables moved, both stacks. the gas shutoff is reachable now. the closet door sticks on the floor, ive put a note on the desk for that"
- 7:56 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:tables}`

### Wed, Mar 17, 2027

- 10:34 AM Pradeep Tathineni: Pradeep types the 41 vendors in by hand from Priscilla's sheet and Tomás's phone contacts, because there is nothing that takes a spreadsheet of names and makes records of them. **(gap)** Forty-one vendors and the open rows from the sheet each had to be keyed in one at a time.. [S1:5]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Rivera Electric, Sal Rivera" [S1:5]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Pacific Fire and Safety" [S1:5]
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Forty-one vendors keyed in and merged, Kessler's three names made one"

### Thu, Mar 18, 2027

- 9:05 AM Priscilla Hahn: `GET /me`
- 9:12 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:vendtask}/comments` "Do the under-$75 card purchases get recorded too, or only vendors with an invoice? Tomás's receipts for those go in a shoebox that I reconcile in June."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:vendtask}/comments` "Only a job that is worth a request gets a record. Under $75 stays on the card and in your shoebox. If a small purchase turns into a repeat problem, Tomás mak..."

### Fri, Mar 19, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Priority step tried from a phone, vendor history finished, room card wording drafted"
- 3:05 PM Pradeep Tathineni: Gil asked for nothing in Holy Week, so Pradeep puts the project on hold with the reason and the day it resumes. `POST /t/{org}/projects/{project:desk}/waiting`

### Sat, Mar 27, 2027

- 2:15 PM Tomás Reyes: Easter Saturday the Family Center boys' restroom backs up before the egg hunt. Tomás texts Gil and phones Dale Kessler, who comes Sunday after the second service. Nobody writes it down. [S1:1]

### Tue, Mar 30, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/waiting/clear`
- 12:01 PM Gil Ostrander: `GET /me` [S1:1]
- 12:09 PM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items` "Family Center boys' restroom overflowed Easter Saturday" [S1:1]
- 12:24 PM Priscilla Hahn: `GET /me`
- 12:31 PM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:toilet}/comments` "Kessler's invoice came in the mail Monday: $185, a Sunday call-out plus an hour. No job number and no date on it, but the amount matches what I think Tomás t..."

### Wed, Mar 31, 2027

- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:toilet}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Nursery ceiling tile and stain, Family Center" [S1:8]
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Sanctuary roof drips over pew row 14, northwest corner" [S1:8]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Office boiler knocks on cold starts" [S1:8]
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Family Center kitchen dishwasher leaves water on the floor" [S1:8]
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Sanctuary east exit sign is dark" [S1:8]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Pothole at the Sanctuary lot entrance" [S1:8]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "Marcia, is the nursery still in use with the stain over the next tile? The sheet calls it room 104 and I want to make sure the printed card says the same thi..."

### Thu, Apr 1, 2027

- 9:40 AM Marcia Delacroix: `GET /me`
- 9:47 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "We moved the changing table to room 106 the day it fell and put a cone on the old spot. The stain is the size of a dinner plate now, and a mom asked me about..."

### Fri, Apr 2, 2027

- 8:35 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:rq4}/comments` "the wednesday kitchen crew, rosa and carmen and yesenia, read spanish first. if the card by the kitchen door is english only they will keep telling me instea..." [S1:3]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Room cards in English and Spanish, with one large-print set for Walt" [S1:3]
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/comments` "Gil, this one is outside the $4,200 and it takes your initials before I start the print layout. Added to the $4,200 it makes $4,580, which is $80 over the co..."

### Tue, Apr 6, 2027

- 8:50 AM Gil Ostrander: `GET /me`
- 8:53 AM Gil Ostrander: Before signing anything else Gil names himself decision maker, Tomás the contact and Lorna a stakeholder, because Pradeep can't name the church's decision maker for it. `PATCH /t/{org}/projects/{project:desk}`
- 9:04 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/approve-change`
- 9:07 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/comments` "Approved. Rosa is right, we would have lost the whole Wednesday crew. I will tell Lorna on Thursday that we are $80 over and that I would rather ask for more..."
- 9:20 AM Gil Ostrander: Gil sits at the Office desktop with the loaded jobs open next to his phone, setting priorities for the first time. `PATCH /t/{org}/projects/{project:desk}/items/{item:tile}` [S1:4]
- 9:21 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:roof}` [S1:4]
- 9:21 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:exit}` [S1:4]
- 9:22 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:boiler}` [S1:4]
- 9:23 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:toilet}`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Thu, Apr 8, 2027

- 10:12 PM Lorna Beck: Thursday night the finance committee hears Gil's $80 overage. They raise the ceiling to $5,200 so the cards and the next change fit. `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/comments` "The committee raised the ceiling for this engagement to $5,200, so there is $620 left after the cards. Gil, please bring anything past that back to us rather..."

### Mon, Apr 12, 2027

- 10:13 AM Pradeep Tathineni: Priscilla's April 8 check run arrives in Monday's mail, made out for the deposit. `POST /t/{org}/projects/{project:desk}/invoices/{invoice:dep}/payments`
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Room cards laid out in two languages and a large-print set, 26 rooms, proof sent to Rosa"

### Tue, Apr 13, 2027

- 11:05 AM Pradeep Tathineni: Tuesday, Pradeep sits with Tomás in the Office workroom for 90 minutes while he enters a Sanctuary job and a vendor call from his truck. [S1:6]
- 12:41 PM Tomás Reyes: `GET /me`
- 12:46 PM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:exit}/comments` "sat with pradeep. exit sign: bulb is fine, the battery pack is dead, 9 years old. rivera has the part, $64 plus the $95 trip. is that over what i can do with..."
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Sitting with Tomás: a job from his phone, the part and the trip, how to find a vendor's last job"

### Wed, Apr 14, 2027

- 9:17 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:exit}/comments` "$159 is under my limit and it is a fire-marshal item. Tomás, order it and tell Sal at Rivera I'd like it before June. Use the card."

### Thu, Apr 15, 2027

- 9:50 AM Walt Ferreira: Thursday morning in the Family Center kitchen, Pradeep sits with Walt and Marcia over Walt's phone and a pot of coffee. Walt has never signed in to anything. `GET /me` [S1:1]
- 10:09 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items` "Drain in the janitors closet gurgles when the dishwasher runs"
- 10:21 AM Marcia Delacroix: `GET /me`
- 10:25 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items` "Door closer on room 106 slams and the toddlers jump"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:drain}/comments` "Thanks Walt, that is exactly right. Two lines and where it is. Tomás will see it in the list under Family Center, and you can write 'I looked' in here when y..."
- 12:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Sitting with Walt and Marcia in the Family Center kitchen: signing in, one request each, reading a job"

### Fri, Apr 16, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "room-cards-en-es-large-print.pdf"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cards}/done?p={project:desk}`
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:vendtask}`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:chg1}`
- 9:52 AM Pradeep Tathineni: The print shop in Roseburg runs 26 room cards twice and six in large print. Pradeep picks them up Monday and leaves them with Tomás.

### Tue, Apr 20, 2027

- 7:52 AM Tomás Reyes: `GET /me`
- 7:58 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/comments` "taped all 26 up before 8. family center west hall has three wrong: the card on 104 says nursery but 104 is toddlers, 106 is the nursery. the 2019 floor plan ..."
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:chg1}/comments` "I drew them from the 2019 plan Priscilla found and didn't walk that hall. Three cards reprinted tomorrow, not billed. Please check the other twenty-three aga..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Three Family Center cards redrawn from the doors and reprinted"
- 10:44 AM Gil Ostrander: `GET /me` [S1:3]
- 10:52 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/stream` "The desk is live. From today, if something is broken, write it here with the building and the room, or phone Tomás and he will write it. No more hallway requ..." [S1:3]
- 12:20 PM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items` "Room 108 fluorescent light flickers and buzzes"
- 3:35 PM Priscilla Hahn: `GET /me`
- 3:42 PM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items` "Outlet in the copier room is warm to the touch and smells of hot plastic"

### Wed, Apr 21, 2027

- 7:48 AM Tomás Reyes: `GET /t/{org}/projects/{project:desk}`
- 7:55 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:outlet}/comments` "saw it at 7:50. breaker for that wall is off, unplugged copier is on a cord from the hall. calling rivera now, i dont think this can wait for gil to rate it"
- 9:30 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:outlet}`
- 9:41 AM Gil Ostrander: Wednesday after the staff meeting Gil goes through the open list on his phone, in the hallway outside the Office, and marks what he'd have shouted about in the old days. `PATCH /t/{org}/projects/{project:desk}/items/{item:flick}` [S1:4]
- 9:42 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:closer}` [S1:4]
- 9:43 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:drain}` [S1:4]
- 9:44 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:dish}` [S1:4]
- 9:45 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:lot}` [S1:4]
- 10:02 AM Gil Ostrander: Gil taps accept on the nursery request the way Pradeep did when he loaded it. As the pastor who reviews every new request, he expects to be the one who accepts or turns one down. `POST /t/{org}/projects/{project:desk}/items/{item:tile}/triage` **(gap)** expected 201, got 403: Triage decisions are neon1's.. [S1:4]
- 10:21 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:outlet}/comments` "Rivera, go ahead. Up to $500 on my say, and Tomás, don't wait for me to call it. If it's more than that when Sal opens the wall, stop and write here."

### Thu, Apr 22, 2027

- 8:48 AM Walt Ferreira: `GET /me`
- 8:59 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items/{item:drain}/comments` "I looked. Went up on the Family Center roof this morning with Tomás's ladder. Bird nest in the vent cap on the stack. Pulled it out, ran the dishwasher twice..."
- 9:20 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items` "West hall restroom sink drips all day"

### Fri, Apr 23, 2027

- 7:41 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:drain}/comments` "walt was already on the roof when i got there thursday. i held the ladder after that. gil we need a rule, he is 74 and he did it by himself"
- 9:02 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:drain}/comments` "Walt, thank you, and no more ladders over six feet unless Tomás or I am standing there. That is a church rule from today, and I'm saying it because I like ha..."
- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:rq2}/comments` "Gil, after three days, 9 of the 14 open jobs are marked urgent, and Tomás says he's picking by who is loudest again. Can we agree that urgent means someone c..."
- 10:44 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:rq2}/comments` "Fair. I marked what annoyed me and not what could hurt somebody. Urgent is hurt or closed, high is this week, medium is this month, low is when Tomás is near..." [S1:4]
- 10:50 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:flick}`
- 10:50 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:closer}`
- 10:51 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:dish}`
- 10:52 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:lot}`

### Sat, Apr 24, 2027

- 8:33 AM Tomás Reyes: Saturday morning Rosa tells Tomás about the dripping sink in the west hall restroom. He types it in for her from the truck before he remembers Marcia already did. `POST /t/{org}/projects/{project:desk}/items` "Rosa says the sink in the west hall restroom drips" [S1:3]

### Mon, Apr 26, 2027

- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:sink2}/triage`

### Tue, Apr 27, 2027

- 8:40 AM Tomás Reyes: `GET /me`
- 8:48 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:outlet}`
- 8:53 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Rivera Electric: two outlets, a 20 amp breaker and the trip" [S1:5]

### Thu, Apr 29, 2027

- 8:38 AM Priscilla Hahn: `GET /me`
- 8:45 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:outletbuy}/comments` "Rivera invoice 3318 is $412.00 and matches the card slip from April 26. Approved by Gil in the comment on April 21, under his $500. Coded to Office repairs."
- 9:30 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Dishwasher door gasket from Roseburg Appliance Parts"

### Fri, Apr 30, 2027

- 8:55 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:dish}`

### Mon, May 3, 2027

- 10:04 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "Priscilla, the nursery stain sits under the flat section Bayline did in 2023. Before anyone books a roofer, could you find the paper for that job and see whe..."

### Tue, May 4, 2027

- 8:21 AM Priscilla Hahn: `GET /me`
- 8:34 AM Priscilla Hahn: `POST /t/{org}/docs` "bayline-2023-invoice-2291.pdf" [S1:5]
- 8:35 AM Priscilla Hahn: `POST /t/{org}/docs/{doc:bay23}/done?p={project:desk}`
- 8:41 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "Found it in the 2023 file: Bayline invoice 2291, $8,400 for the Family Center flat section, and the last page says five-year workmanship warranty. It runs to..."

### Wed, May 5, 2027

- 9:12 AM Ines Moreau: Ines Moreau climbs onto the Family Center flat roof with Tomás and finds the seam by the drain has split. She tells him the 2023 warranty covers it and she can come June 2.
- 9:44 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "ines found the split seam by the drain, right above the nursery. she says warranty so no charge, june 2 if it stays dry. i can replace the tile and prime the..."

### Thu, May 6, 2027

- 9:08 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:pacific}/comments` "While I had the 2023 file out I looked at the extinguisher tags in the Office. They say March 2025, so they have lapsed for over a year. The Fire Marshal's w..."
- 9:31 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:pacific}/comments` "I want this to remind us every year instead of me remembering in March. Extinguishers, the alarm test, furnace filters, gutters, the boiler service in Septem..."

### Fri, May 7, 2027

- 8:47 AM Tomás Reyes: `POST /t/{org}/docs` "bayline-quote-sanctuary-flashing.pdf"
- 8:47 AM Tomás Reyes: `POST /t/{org}/docs/{doc:roofquote}/done?p={project:desk}`
- 8:55 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:roof}/comments` "ines emailed the written quote, uploaded it. $2,950 to re-flash and seal the northwest valley over pew 14, two days, needs dry weather. she is booked june 3 ..."

### Mon, May 10, 2027

- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Finance committee's yes to Bayline's $2,950 flashing on the Sanctuary roof" (workaround) A church's own approval of a vendor job over its limit is recorded as a sign-off item that people close by hand, with no amount, no limit, and no signature..
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Yearly and monthly checks, entered with their dates for Tomás" (workaround) 1NEON has no repeating tasks, so a yearly check is a dated task entered again each year and a monthly one rides on the calendar.. [S1:4]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:chg2}/comments` "Gil, this is the answer to the question on the extinguishers. It's $600 and it brings the total to $5,180, which is $20 under the committee's $5,200. Anythin..."

### Tue, May 11, 2027

- 9:12 AM Gil Ostrander: `GET /me`
- 9:19 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:chg2}/approve-change`
- 9:23 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:chg2}/comments` "Approved. $4,200, plus $380, plus $600, is $5,180 and I'm done adding things. Next one that costs Pradeep a day, I will ask first."
- 8:05 PM Lorna Beck: `POST /t/{org}/projects/{project:desk}/items/{item:roofsign}/comments` "We normally want two bids above $2,500. Tomás, is there a second roofer who would come out for a patch, or is Ines the only quote we can get before the rains?"

### Wed, May 12, 2027

- 8:40 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:roofsign}/comments` "called the other roofer in town. he doesnt do patches under 5k and cant come before july. ines did the 2019 job and the nursery warranty so shes the one with..."

### Thu, May 13, 2027

- 9:20 PM Lorna Beck: Thursday's finance committee waives the second bid for Bayline, given the 2019 job, the 2023 warranty and the roofer who won't come before July. `POST /t/{org}/projects/{project:desk}/items/{item:roofsign}/comments` "Committee voted yes on $2,950 with Bayline as the single bid, noting the 2019 and 2023 jobs and the other roofer's July date. Gil, you can tell Ines."

### Fri, May 14, 2027

- 9:10 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:roofsign}`

### Mon, May 17, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/events` "Replace furnace filters in all three buildings" (workaround) The monthly filter change lives on the calendar, not on a job someone can close, so nothing shows who did it or what it cost..
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Extinguisher tags and alarm panel test, all three buildings"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Boiler and furnace service, Cascade, all three buildings"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Gutters and downspouts cleared, all three buildings"
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Yearly and monthly checks entered with dates, calendar repeat set, vendor cards updated with their last jobs"

### Tue, May 18, 2027

- 8:26 AM Tomás Reyes: `GET /me`
- 8:33 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Rivera Electric: exit sign battery pack and the trip" [S1:5]
- 8:35 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:exit}`
- 9:02 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Kessler Plumbing: Easter Sunday call-out, snaked the west line" [S1:5]
- 9:03 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:toilet}`

### Wed, May 19, 2027

- 8:44 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:lot}/comments` "umpqua valley concrete patched the lot entrance this morning, cold-mix asphalt, two guys for an hour. their guy says it wont last more than two winters. quot..."
- 8:47 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Umpqua Valley Concrete: cold-mix patch at the Sanctuary lot entrance"
- 8:48 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:lot}`

### Thu, May 20, 2027

- 9:20 AM Ray Tolliver: Ray Tolliver looks at the Office boiler on Thursday morning. He bleeds the system, hears the circulator pump bearing, and tells Tomás it will go within a year. The visit is $240.
- 9:48 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Cascade Heating and Air: service call on the Office boiler" [S1:5]
- 9:55 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "The Office circulator pump will fail before winter"

### Mon, May 24, 2027

- 8:52 AM Priscilla Hahn: `GET /me`
- 8:58 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:toiletbuy}/comments` "A second Kessler invoice came today for $185, billed to 'D. Kessler', same Easter Sunday call-out. The job record shows one visit on March 28 and the first i..."

### Tue, May 25, 2027

- 10:05 AM Dale Kessler: Dale Kessler phones Priscilla: since his daughter-in-law took over his billing in April, anything she finds in his truck gets invoiced a second time. He voids the second one.
- 10:30 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:toiletbuy}/comments` "Dale called and voided the second invoice. I'd have paid it in June without the job record showing one visit. That's the first time the vendor history has ca..."

### Wed, May 26, 2027

- 9:44 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:rq3}/comments` "At the pastors' lunch yesterday a church our size said they closed more than 200 jobs in seven months. We have logged 13 in five weeks. Either their building..." [S1:6]

### Thu, May 27, 2027

- 7:48 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:rq3}/comments` "most of the small stuff i just fix, bulbs, the lock on the nursery gate, a toilet seat. if you want those in the list i'll never get to the real jobs. where ..."
- 9:12 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:rq3}/comments` "Anything that takes more than fifteen minutes, needs a part over $10, or involves a vendor goes in. A bulb doesn't. If Tomás fixes it twice in a month, it ge..."

### Fri, May 28, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "May 28: five weeks live, 5 jobs closed with a vendor and a cost on them"

### Tue, Jun 1, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/move`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Requests open more than 14 days"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Gil sets a priority within one working day on 9 of 10 new requests"

### Wed, Jun 2, 2027

- 11:50 AM Ines Moreau: Wednesday afternoon Ines and a helper re-seal the split seam over the nursery in 40 minutes under the 2023 warranty, and bill nothing.

### Thu, Jun 3, 2027

- 8:30 AM Tomás Reyes: `GET /me`
- 8:36 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:roof}/comments` "it rained all night and ines pushed the sanctuary roof to tuesday and wednesday the 8th and 9th. the fire marshal walks at 10 on the 9th so the scaffold will..."
- 9:20 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:roof}/comments` "The 8th and 9th work for me, the Sanctuary is empty Monday and Tuesday. I'll tell the marshal about the scaffold when I confirm his time. Keep it off the eas..."
- 10:15 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Bayline Roofing: split seam over the nursery, repaired under the 2023 warranty"
- 10:22 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Ceiling tile and stain-blocking primer, hardware store"
- 10:23 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:tile}`
- 10:31 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items/{item:tile}/comments` "I went in at lunch and the ceiling is white again. I moved the changing table back and took the cone away. Thank you, Tomás, and thank you, Priscilla, for fi..."

### Tue, Jun 8, 2027

- 11:40 AM Ines Moreau: Tuesday and Wednesday Bayline's crew re-flashes and seals the northwest valley over pew row 14, with a scaffold on the north side only. The fire marshal walks the Sanctuary at 10:15 on the 9th.

### Wed, Jun 9, 2027

- 2:12 PM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:firetags}/comments` "Marshal walked all three buildings this morning and passed us. Pacific's new tags were on every extinguisher. His one note was chairs stacked against the Fam..."
- 2:20 PM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items` "Folding chairs stacked within three feet of the Family Center furnace closet"

### Thu, Jun 10, 2027

- 8:36 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:firetags}`
- 8:44 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Bayline Roofing: re-flash and seal the Sanctuary northwest valley"
- 8:45 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:roof}`
- 8:58 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:chairs}`

### Mon, Jun 14, 2027

- 10:25 AM Marcia Delacroix: `GET /me`
- 10:33 AM Marcia Delacroix: Vacation Bible School opens Monday morning with 84 children in the Family Center. By the first break the fountain and the lawn sprinkler are both wrong. `POST /t/{org}/projects/{project:desk}/items` "Water fountain in the Family Center hall gives only warm water"
- 10:51 AM Marcia Delacroix: `POST /t/{org}/projects/{project:desk}/items` "A lawn sprinkler head is broken off and spraying across the kids' path"

### Tue, Jun 15, 2027

- 8:42 AM Walt Ferreira: `GET /me`
- 8:50 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items/{item:sprinkler}/comments` "Fixed it. Head was sheared off by the mower. New head from the Ace was $4.80, I paid for it myself, dont reimburse me. Shut the zone off at the box till I go..."
- 8:52 AM Walt Ferreira: `PATCH /t/{org}/projects/{project:desk}/items/{item:sprinkler}`
- 9:30 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:sprinkler}/comments` "Walt, I'm reimbursing the $4.80 from petty cash anyway, it goes in the book as the Family Center grounds line. Please keep the Ace receipt in the shoebox and..."

### Thu, Jun 17, 2027

- 8:55 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:fountain}/comments` "walt and i swapped the cooler's thermostat this morning. around 10 he lifted the access panel wrong and his back went. he sat on the bench, wouldnt let me dr..."
- 10:08 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:fountain}/comments` "Walt, stay home until your doctor says otherwise. Nothing on this list is worth your back. I'll bring a casserole Saturday, and you're not on the list again ..."

### Fri, Jun 18, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Looking after the building care volunteers"
- 9:44 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Replacement thermostat for the hall water cooler"
- 9:46 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:fountain}`

### Mon, Jun 21, 2027

- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:old}`
- 9:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:chk1}` "Counted from the request history, not from memory: 4 of the 7 requests filed since April 20 had a priority inside one working day, short of the 9 in 10 we wa..."

### Tue, Jun 22, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/move`
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Gil owns the priority step and the Wednesday list" [S1:4]
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Tomás closes every job with the vendor, the cost and who approved it" [S1:5]
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Priscilla matches each vendor invoice to its job before she pays it"

### Wed, Jun 23, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/handover`
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Monthly look at the desk through October, then a count"

### Thu, Jun 24, 2027

- 8:48 AM Priscilla Hahn: `GET /me`
- 8:57 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{item:h3}/comments` "I tried matching June's bills to jobs. Four jobs that Walt and Tomás wrote up as fixed have no cost on them: the drain, room 106's door closer, the room 108 ..."
- 10:20 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:h3}/comments` "Then the rule is that zero gets written down. Tomás, put a $0 or the real amount and the name of whoever did it on those four, then close them, and it stays ..."

### Fri, Jun 25, 2027

- 8:36 AM Gil Ostrander: `GET /me`
- 8:44 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:h1}/accept`
- 8:52 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:h2}/accept`
- 8:58 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:h3}/accept` [S1:5]

### Mon, Jun 28, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:37 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:desk}` **(gap)** not recorded: project.viewed.
- 9:52 AM Pradeep Tathineni: The suggested final invoice only knows the balance on the $4,200. Pradeep writes the two approved changes in as lines so the total is the $5,180 Gil and Lorna's committee signed off. `PATCH /t/{org}/projects/{project:desk}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/invoices/{invoice:fin}/issue`

### Tue, Jun 29, 2027

- 8:42 AM Priscilla Hahn: `GET /me`
- 8:47 AM Priscilla Hahn: `GET /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` **(gap)** not recorded: invoice.opened.
- 8:55 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "Invoice is $3,920 with the two changes on it. It will go in the July 8 run, because June's run was the 10th and I had already closed it. I'll mail the check ..."
- 9:30 AM Tomás Reyes: `POST /t/{org}/events` "Tomás out: daughter's wedding in Boise"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "When Tomás is away"

### Thu, Jul 1, 2027

- 9:40 AM Gil Ostrander: `POST /t/{org}/events` "Thank-you lunch for the building care volunteers"

### Mon, Jul 12, 2027

- 9:28 AM Pradeep Tathineni: Priscilla's July 8 check comes in Monday's mail. `POST /t/{org}/projects/{project:desk}/invoices/{invoice:fin}/payments`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "Priscilla, thank you. The check is $3,540 and the invoice is $3,920, so $380 is still open. I think the April 6 room cards change was left off. There is no h..."

### Tue, Jul 13, 2027

- 8:50 AM Walt Ferreira: `GET /me`
- 8:58 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items/{item:away}/comments` "Back on Tuesdays, doctor says no lifting over 15 lbs. I can do two jobs a morning and I'll phone Gil for anything that involves water. Does the Family Center..."
- 10:10 AM Pradeep Tathineni: Reconciling his notes against the calendar for the care plan, Pradeep finds the first weeks of hours never made it into the log, and enters them with their real dates. `POST /t/{org}/projects/{project:desk}/items` "Walk of the three buildings with Tomás and the first notes on how a request moves"
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Requirements, two options and the proposal written, then reissued after the timeline mistake"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Priorities with Gil at his desk, the loaded jobs checked against the sheet's rows"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items` "Metric, check, three handover steps and the handover note, with the final invoice drafted"

### Thu, Jul 15, 2027

- 8:36 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items` "Men's room toilet in the Family Center runs all night and the floor is wet"
- 9:02 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:toilet2}`

### Fri, Jul 16, 2027

- 9:15 AM Dale Kessler: Dale Kessler replaces the fill valve in 20 minutes on Friday morning and hands Walt the bill: $128, trip included. Walt shows him where the supply shutoff is, behind the old tables.

### Tue, Jul 20, 2027

- 8:41 AM Walt Ferreira: `GET /me`
- 8:49 AM Walt Ferreira: `POST /t/{org}/projects/{project:desk}/items` "Kessler Plumbing: new fill valve in the men's room, Family Center"
- 8:51 AM Walt Ferreira: `PATCH /t/{org}/projects/{project:desk}/items/{item:toilet2}`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:care}/comments` "July look at the desk: 4 requests since the handover, none open past two weeks, and Walt's toilet job is the first one written by a volunteer with Tomás away..."

### Mon, Jul 26, 2027

- 9:08 AM Gil Ostrander: The Sunday volunteers' lunch fills the Family Center kitchen. Walt's wife Marlene brings the casserole dish back, empty. `GET /me`
- 9:14 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:away}/comments` "Walt covered the two weeks with two jobs a morning, no ladders, and phoned me twice. Priscilla's hours list has 11 volunteers at 212 hours since April. I'd l..."

### Mon, Aug 2, 2027

- 7:00 AM 1NEON: `JOB overdue`

### Tue, Aug 3, 2027

- 9:22 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "1NEON sent me a reminder that $380 on Pradeep's invoice is past due. Priscilla, I thought we paid it all in July. Can you check your book against the invoice?"

### Thu, Aug 5, 2027

- 8:47 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "The book says $3,540 against the final. I'll put the difference on the August 12 run once I find which approval it belonged to."

### Thu, Aug 12, 2027

- 2:05 PM Priscilla Hahn: Thursday's run goes out with 14 checks. The note about Pradeep's $380 has slid under the printer tray, and nobody sees it until September.

### Thu, Sep 9, 2027

- 9:34 PM Lorna Beck: Thursday night, preparing the quarterly report for the finance committee, Lorna adds up everything paid against the $5,180 and gets $4,800. `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "Going through the books for tonight's committee: we approved $5,180 for this and have paid $1,260 and $3,540, which is $4,800. $380 is still owed for the roo..."

### Mon, Sep 13, 2027

- 9:08 AM Priscilla Hahn: `GET /me`
- 9:15 AM Priscilla Hahn: `POST /t/{org}/projects/{project:desk}/items/{invoice:fin}/comments` "Found the note under the printer tray. I took the room cards for part of the original $4,200 and never added them on top. Check 22788 for $380 goes out today..."

### Thu, Sep 16, 2027

- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/invoices/{invoice:fin}/payments`
- 10:10 AM Ray Tolliver: Cascade's yearly service slips to Thursday. Ray swaps the Office pump, then finds a cracked heat exchanger in the Family Center rooftop furnace, red-tags it and tells Tomás not to run it.
- 11:02 AM Tomás Reyes: `GET /me`
- 11:09 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Family Center rooftop furnace red-tagged: cracked heat exchanger"
- 11:21 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Cascade Heating and Air: new circulator pump for the Office boiler" [S1:5]
- 11:23 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:boiler}`
- 11:23 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:pumprisk}`
- 11:24 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:service}`

### Fri, Sep 17, 2027

- 9:12 AM Gil Ostrander: `GET /me`
- 9:19 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:furnace}/comments` "Ray's quote for a new unit is $5,900. That is past my limit and past anything in the budget, so it goes to the committee on October 14. Tomás, get me a secon..."

### Thu, Sep 23, 2027

- 8:44 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Sutherlin Comfort Systems, Mike Dunphy"
- 8:52 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items/{item:furnace}/comments` "two quotes now. cascade $5,900 with five years labor, sutherlin $4,350 with one year labor. mike says he can install the 20th or 21st if the committee says y..."

### Tue, Oct 5, 2027

- 8:30 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:gutters}`

### Thu, Oct 7, 2027

- 10:05 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items` "Finance committee's yes to Sutherlin Comfort Systems' $4,350 for the Family Center furnace"

### Thu, Oct 14, 2027

- 9:41 PM Lorna Beck: On the fourteenth the finance committee votes five to zero for the lower furnace quote, with the extra labor years bought as a one-time $180 add-on from Sutherlin. `POST /t/{org}/projects/{project:desk}/items/{item:furnacesign}/comments` "Committee voted five to zero for Sutherlin at $4,350, and Gil asked Mike to price four years of added labor, which came to $180. Total $4,530, approved. This..."

### Fri, Oct 15, 2027

- 9:20 AM Gil Ostrander: `PATCH /t/{org}/projects/{project:desk}/items/{item:furnacesign}`

### Wed, Oct 20, 2027

- 3:40 PM Tomás Reyes: Mike Dunphy's crew sets the new furnace on the Family Center roof with a crane on Wednesday and finishes the gas and the thermostat Thursday morning. The space heaters go back to the closet.

### Thu, Oct 21, 2027

- 10:48 AM Tomás Reyes: `POST /t/{org}/projects/{project:desk}/items` "Sutherlin Comfort Systems: new rooftop furnace for the Family Center, with four added years of labor"
- 10:49 AM Tomás Reyes: `PATCH /t/{org}/projects/{project:desk}/items/{item:furnace}`

### Tue, Oct 26, 2027

- 9:14 AM Pradeep Tathineni: `GET /me`
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:old}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/items/{item:care}/comments` "The count from the desk since the sheet was loaded: 18 requests, 13 closed, one duplicate, four open and low. Eleven of the closed ones have a vendor or a pa..." [S1:6]

### Wed, Oct 27, 2027

- 10:12 AM Gil Ostrander: `POST /t/{org}/projects/{project:desk}/items/{item:care}/comments` "I'm fine with 18. The point was never a big number, it was that the nursery stain would not be reported twice and not fixed. No paid care plan for now, and I..." [S1:6]
- 8:20 PM Lorna Beck: `POST /t/{org}/projects/{project:desk}/items/{item:care}/comments` "I brought the $10,248 and the vendor list to the committee tonight. First time they've asked what a repair cost and gotten a number before the vote. Priscill..."

### Fri, Oct 29, 2027

- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:desk}/items/{item:care}`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:desk}/move`
