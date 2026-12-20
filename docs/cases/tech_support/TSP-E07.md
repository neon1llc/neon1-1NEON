# TSP-E07: Three plants, two vendor desks: moving North America's IT support into the Group's service model, one site at a time

Marrow Creek Equipment, North America (421 staff, 3 sites in 3 countries), tech support, very involved, established workflow, 2027-02-16 to 2027-12-17.

A farm-equipment maker's North American arm must move support for Moline, Saskatoon and Monterrey off two incumbent vendors and into its parent Group's new operating model. Pradeep runs the site layer: baselines, options, a phased cutover, vendor exits, and the numbers. A vendor's notice clause, a mis-routed shop-floor ticket, and Spanish-language support push the plan. It ends in a handover and a monthly care plan.

Replay: 455 events, 432 calls; 429 native, 0 workaround, 10 gap, 16 outside 1NEON; 31 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Whitcombe, Director of IT, North America | admin | sponsor, decision_maker | Moline office 7 to 5, reads mail on her phone from 6:30; signs up to $25,000, anything larger goes to the regional steering committee; in Frankfurt for Group planning the week of March 29 |
| Everett Dahl, Service Desk Lead, Moline | editor | tech_contact | Moline 6:30 to 3:30 on the desk PC; supervises two analysts; keeps a paper tally of walk-ups; blunt and brief |
| Rafael Treviño, IT Lead, Monterrey plant | editor | tech_contact, stakeholder | Monterrey 8 to 5 local (Mexico has no daylight time, so one hour behind Moline in summer); writes English carefully and short, Spanish when it matters; WhatsApp is his real inbox |
| Joanne Kowalchuk, Parts Distribution Manager, Saskatoon | editor | stakeholder | Saskatoon 7 to 4, no daylight time; harvest parts rush from the second week of September; away July 12 to 23 |
| Tamsin Rourke, Service Transition Manager, Group IT (Frankfurt) | editor | stakeholder, decision_maker | Frankfurt hours, so she writes in the Moline morning; owns the Group's cutover readiness gates and the ServiceHub accounts; one of a program of 150-plus people |
| Inés Salazar, Procurement and Finance Manager, North America | editor | stakeholder | Moline 8 to 5; every invoice needs a Group purchase order number; pays vendors in a Thursday run, net 45 |
| Brent Halvorsen, Plant Manager, Moline | editor | stakeholder | On the shop floor, reads on his phone at shift changes at 6, 2:30 and 10:30; short sentences, no patience for a line that is down |
| Lorna Pettit, Group Internal Audit | viewer | stakeholder | Reads evidence only, in the Moline morning; asks about privileged access when a vendor leaves |
| Kyle Brandt, Account Manager, Prairie Desk Services | outside 1NEON | stakeholder | Incumbent desk vendor for Moline and Saskatoon; answers in two to three days and points to the contract |
| Hugo Mares, Director, SoporteMX | outside 1NEON | stakeholder | Incumbent Monterrey vendor; answers by WhatsApp and phone, not email |
| Anneliese Vogt, SAP Basis Lead, Group IT (Frankfurt) | outside 1NEON | stakeholder | Owns the Group's SAP tier-2 queue; reached through Tamsin |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Deloitte, case study, publication date not stated](https://www.deloitte.com/in/en/services/consulting/case-studies/operate-deloitte-client-stories-2.html) (large)
  1. "with its dealers serving 180+ countries and operating in 3500+ places of business."
  2. "its 9 SAP landscapes with 35000+ users, located across the globe."
  3. "Deloitte set up a team of 150+ members."
  4. "We conducted a phased transition from their existing vendors to the new operating setup."
  5. "Reduced the incidents creation by 53 percent by effective problem management and self-healing solutions."
  6. "Increased the incident closure rate by 25 percent through proactive support, automation."
  7. "reduce incident ticket aging by 90 percent over a period of 5 years."
  8. "Deployed 100+ process improvements and provided local language support in China."
  9. "consolidate, innovate and optimise its processes for flexibility and cost-effectiveness."

## Log

### Tue, Feb 16, 2027

- 8:12 AM Dana Whitcombe: Dana emails neon1 from her phone before the 7:30 staff meeting: Group IT has told North America its three sites move to a new service model this year and she needs someone to run the site end of it. [S1:9]
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: Pradeep and Dana talk for 40 minutes. The Group sells through dealers in 180 countries; North America is three sites and two vendor contracts its program wants in one way of working. [S1:1]
- 11:05 AM Pradeep Tathineni: `POST /orgs` "Marrow Creek Equipment, North America"
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects` "Three sites, one service desk: out of two vendor contracts and into the Group's service model"
- 5:48 PM Dana Whitcombe: `GET /me`
- 5:52 PM Dana Whitcombe: `GET /t/{org}/projects/{project:main}`
- 6:21 PM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items` "The Group is changing how every region gets IT support, and my three sites are in the second wave" [S1:2]
- 6:34 PM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have until the April 14 regional steering meeting to say how North America will do it and what it costs. Prairie Desk renews on June 30 and I don't know wh..."

### Wed, Feb 17, 2027

- 6:41 AM Everett Dahl: `GET /me`
- 6:44 AM Everett Dahl: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 7:02 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "People walk up to my desk about forty times a week and none of it is in Prairie Desk's system. I keep a tally on a legal pad by the door. If the new tool onl..." [S1:8]
- 9:20 AM Rafael Treviño: `GET /me`
- 9:33 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "In Monterrey nobody opens tickets. They write to the SoporteMX technician on WhatsApp, in Spanish, and he fixes it or he doesn't. The Group's tool is English..." [S1:8]
- 10:05 AM Joanne Kowalchuk: `GET /me`
- 10:19 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Saskatoon is 61 people and 30,000 parts. Whatever you plan, nothing may change between the second week of September and mid-October, because that is when dea..."
- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Everett, Rafael, Joanne: you are all right and it changes the plan. The count of walk-ups and WhatsApp messages goes in as a baseline of its own, and Saskato..."
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Desk's ticket export for Moline and Saskatoon, as far back as they will give it"
- 12:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "SoporteMX's monthly reports and a week of the Monterrey WhatsApp group, with names removed"
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Both vendor contracts, with their notice periods, and the last twelve invoices"
- 12:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A tally of the walk-ups at Moline and the parts counter in Saskatoon for two weeks"

### Thu, Feb 18, 2027

- 9:48 AM Inés Salazar: `GET /me`
- 9:55 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:fcontracts}/comments` "The Prairie Desk file is in the shared drive, not on my laptop. I'll scan the signed pages tomorrow; the SoporteMX agreement is in Spanish and I have only a ..."

### Fri, Feb 19, 2027

- 9:10 AM Inés Salazar: `POST /t/{org}/docs` "prairie-desk-agreement-signed-2024.pdf"
- 9:11 AM Inés Salazar: `POST /t/{org}/docs/{doc:pdagr}/done?p={project:main}`
- 9:26 AM Inés Salazar: `POST /t/{org}/docs` "soportemx-contrato-firmado.pdf"
- 9:27 AM Inés Salazar: `POST /t/{org}/docs/{doc:smxagr}/done?p={project:main}`

### Mon, Feb 22, 2027

- 10:05 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:fexport}/comments` "Kyle says the export is a billable report and wants a purchase order before he runs it. I told him it is our own data and he said to take it up with Inés."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fexport}/comments` "Inés, can you tell Kyle in writing that the ticket history is Marrow Creek's and no PO is needed to receive it? Cite the data clause in section 9 of the sign..."
- 11:30 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:fexport}/comments` "Wrote to Kyle at 11:20 quoting section 9 and copying Dana. He has two weeks to deliver, so the Moline file arrives March 5 at the earliest."

### Wed, Feb 24, 2027

- 7:42 AM Tamsin Rourke: Tamsin Rourke opens the invitation at the start of her Frankfurt afternoon, between two calls with the other regional leads. `GET /me`
- 7:50 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For context, the Group program is more than 150 people across vendors and regions, and North America is one workstream with me as its only face. The site lay..." [S1:3]
- 8:35 AM Brent Halvorsen: `GET /me`
- 8:41 AM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I only care about one thing. When a scanner or a press terminal goes down on the floor, somebody is there in ten minutes, any shift. Last year that took forty."

### Thu, Feb 25, 2027

- 10:08 AM Rafael Treviño: `POST /t/{org}/docs` "soportemx-reportes-2026-2027.xlsx"
- 10:09 AM Rafael Treviño: `POST /t/{org}/docs/{doc:smxrep}/done?p={project:main}`
- 10:21 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:frafa}/comments` "The reports are monthly totals of visits by the technician, not tickets. Hugo said the WhatsApp screenshots must stay inside the plant, so I am sending my ow..."

### Fri, Feb 26, 2027

- 9:30 AM Rafael Treviño: `POST /t/{org}/docs` "semana-whatsapp-monterrey-feb-15.pdf"
- 9:31 AM Rafael Treviño: `POST /t/{org}/docs/{doc:wapp}/done?p={project:main}`
- 10:02 AM Pradeep Tathineni: Pradeep reads Rafael's typed week: 93 messages, 71 of them requests, most for the line operators' badge readers and the label printers on the weld line. [S1:8]

### Mon, Mar 1, 2027

- 10:44 AM Joanne Kowalchuk: `POST /t/{org}/docs` "saskatoon-counter-tally-feb-15-26.jpg"
- 10:45 AM Joanne Kowalchuk: `POST /t/{org}/docs/{doc:sktally}/done?p={project:main}`
- 10:52 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:ftally}/comments` "Two weeks, 38 people at the counter who needed something that was not a part, mostly label printers and the dealer-order screen. Everett's desk might as well..."

### Tue, Mar 2, 2027

- 11:15 AM Everett Dahl: `POST /t/{org}/docs` "moline-walkup-tally-two-weeks.jpg"
- 11:16 AM Everett Dahl: `POST /t/{org}/docs/{doc:mltally}/done?p={project:main}`
- 11:31 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:ftally}/comments` "Ninety-one walk-ups in the first week and 84 in the second, so call it 88. Counted by hand at the door, so I'd say a few are missing."

### Fri, Mar 5, 2027

- 2:11 PM Everett Dahl: Prairie Desk's export arrives in Everett's inbox as a zipped CSV with 3,880 rows covering fourteen months, not the 26 he asked for.
- 2:18 PM Everett Dahl: `POST /t/{org}/docs` "prairie-desk-tickets-jan2026-feb2027.csv"
- 2:19 PM Everett Dahl: `POST /t/{org}/docs/{doc:pdexp}/done?p={project:main}`
- 2:27 PM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:fexport}/comments` "Fourteen months, not twenty-six; Kyle says the older tickets are archived under a different contract. Categories are typed free text, so I counted 212 differ..."
- 2:40 PM Pradeep Tathineni: A 3,880-row history of tickets from a vendor is an input 1NEON has no way to take in as items or measure aging from. **(gap)** The ticket export has to be read in a spreadsheet outside 1NEON and its aging computed by hand. [S1:7]

### Mon, Mar 8, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Desk Services: Moline desk 7 to 7 and Saskatoon by phone, renewing June 30"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "SoporteMX: one technician on site in Monterrey and a WhatsApp group, through December 31"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Group's ServiceHub: one ticket tool, one set of categories, English only"

### Tue, Mar 9, 2027

- 10:10 AM Dana Whitcombe: `GET /me`
- 10:19 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}/items/{item:apd}/comments`
- 10:34 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "I read section 14 as sixty days. Legal read it as ninety when I forwarded it last night, which would mean April 1 for a June 30 exit, and today is March 9. P..."

### Wed, Mar 10, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the three sites ask for, how long it takes, and what never becomes a ticket"
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tickets and requests opened per month across the three sites" [S1:5]
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Median days a ticket stays open before it is closed" [S1:7]
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Share of tickets closed within five working days" [S1:6]
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk-up, phone and WhatsApp requests that never become a ticket, per week"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Desk's notice clause could lock Moline into another twelve months"
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A shop-floor ticket routed to the wrong queue leaves a press line waiting"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A contract over $25,000 needs the regional steering committee, which meets Wednesday April 14"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No changes during the Group's quarter-end freeze, June 25 to July 6, nor at Saskatoon from September 8 to October 15"

### Thu, Mar 11, 2027

- 10:50 AM Pradeep Tathineni: 1NEON has one clock and one holiday list per organization; the three sites have three sets of working days. **(gap)** Each site's holidays and service hours are kept in a constraint item and checked by hand when dates are set.

### Fri, Mar 12, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 12: the baseline is in and it is worse than the vendors' reports say"

### Tue, Mar 16, 2027

- 9:30 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Legal's answer: ninety days, counted from the notice to the end of the term, and any notice must come from a named officer. April 1 has passed for June 30, s..."
- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Then I plan on Moline's Prairie Desk desk running until July 31 under a rolling month, and I price a parallel month into the options instead of pretending Ju..."
- 10:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk1}`

### Wed, Mar 17, 2027

- 2:05 PM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Sent to Kyle this morning under my own name. His reply will take a couple of days, so don't wait on it for the options."

### Thu, Mar 18, 2027

- 3:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: keep both vendors and add one report that counts their work the same way" [S1:9]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: move one site at a time into the Group's ServiceHub, exit each vendor as its site goes live, and report the numbers monthly" [S1:4]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: hand every request at all three sites to the Group's global desk at once, with no site layer"

### Mon, Mar 22, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 10:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 10:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Regional steering committee's yes to option B, a $64,800 fixed price over Dana's $25,000 limit"

### Tue, Mar 23, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 11:02 AM Dana Whitcombe: `GET /me`
- 11:09 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}`
- 11:21 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:30 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I can take B to the committee, but its first question will be why Moline waits until June 15 when the Group wants regions live in the second quarter. What is..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Because the Moline analysts need ServiceHub logins, a trained week and a floor routing test first, and the Group's freeze starts June 25. June 15 leaves ten ..."

### Wed, Mar 24, 2027

- 7:15 AM Tamsin Rourke: `GET /me`
- 7:19 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 7:26 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is how we ran Europe and it is the one I can defend: a phased transition with a readiness gate per site. My condition is that the gate is mine, and a site ..." [S1:4]
- 7:48 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I would not choose C for North America and I'll say so at the steering meeting. The global desk is staffed for English and for German; it has nobody who read..."

### Thu, Mar 25, 2027

- 10:44 AM Rafael Treviño: `GET /me`
- 10:48 AM Rafael Treviño: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:59 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Does 'Spanish forms' mean the operator can write in Spanish and the ticket reaches Frankfurt in English? If a translation is wrong my line is down and nobody..." [S1:8]
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Rafael, the operator writes in Spanish and the ticket keeps both texts side by side with a short English summary I check for the first month. Anything about ..."

### Fri, Mar 26, 2027

- 11:11 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "To raise a Group purchase order I need the exact price, the invoice schedule and whether anything is billed in Canadian dollars. Saskatoon's share would have..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Everything is in U.S. dollars at one fixed price, in five invoices tied to the three go-lives, the model and handover. I'll mark which part belongs to Saskat..."

### Mon, Mar 29, 2027

- 8:20 AM Dana Whitcombe: Dana is in Frankfurt for the Group's planning week and sends nothing for four days; her question about the committee deck waits.

### Fri, Apr 2, 2027

- 9:04 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Back at my desk. The committee asked in Frankfurt for the price over three years, with the vendors' fees beside it, and I would like it on one page by April 9."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Done by April 8. Today's two vendors cost $186,000 a year. Option B costs $64,800 once plus $2,400 a month after handover; over two years North America pays ..."

### Thu, Apr 8, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "steering-committee-one-page-april-14.pdf"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:onepage}/done?p={project:main}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Fri, Apr 9, 2027

- 11:40 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "I've read the page twice and sent it to the chair. He wants the line about who holds the vendor exits in plain words, so I wrote one: Dana signs the notices,..."

### Thu, Apr 15, 2027

- 8:25 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "The committee voted 6 to 1 for B with a $75,000 ceiling for fees and changes. The one no wanted Option C. Conditions: Tamsin signs every readiness gate, and ..."
- 10:02 AM Dana Whitcombe: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:14 AM Dana Whitcombe: `POST /t/{org}/agreement/sign`
- 10:21 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 10:33 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed from the plant before the 11:30 maintenance review. Start with the categories; Tamsin has been asking for them since January."
- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 12:21 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote1}`

### Fri, Apr 16, 2027

- 9:58 AM Inés Salazar: `GET /me`
- 10:01 AM Inés Salazar: `GET /t/{org}/projects/{project:main}/items/{item:vote1}/comments`
- 10:04 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Group procurement will not release a purchase order until the vote minutes are filed, which they say is Tuesday. I can't promise the number before then."

### Tue, Apr 20, 2027

- 9:48 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "PO 4500-218834 is released for $64,800, with the Saskatoon portion split to cost center 3120. Please put the PO number on every invoice or Accounts Payable b..."
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Mon, Apr 26, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Service model with the Group" [S1:4]
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 1, Moline" [S1:4]
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 2, Saskatoon" [S1:4]
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 3, Monterrey" [S1:4]
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Reports, runbooks and handover"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Moline"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Saskatoon"
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Monterrey"
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Vendor exit"
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Routing"
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "One set of categories, priorities and service levels the Group has signed"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Moline is live and Prairie Desk's Moline desk is gone"
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Saskatoon is live and Prairie Desk's service there has ended"
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Monterrey is live in Spanish and English, and SoporteMX does field work only" [S1:8]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The numbers, the runbooks and a desk Dana can run without neon1"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Agree one set of categories, priorities and routing with the Group"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cut Prairie Desk's 212 typed categories down to 31"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Map the 31 categories to ServiceHub queues with Tamsin's team"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Get ServiceHub agent logins for the three leads and six analysts"

### Tue, Apr 27, 2027

- 10:06 AM Everett Dahl: `GET /me`
- 10:09 AM Everett Dahl: `GET /t/{org}/projects/{project:main}`
- 10:14 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:tcut}/comments` "Merged the spellings: 'pasword', 'password reset', 'pw reset' and 'locked out' are one now. My two analysts want 'label printer' separate from 'printer' beca..."

### Thu, Apr 29, 2027

- 11:20 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Kyle's answer: a one-month extension for Moline to July 31 costs $11,900, not the $9,400 base, because the August 31 Saskatoon end is a separate schedule. He..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "A $2,500 premium for the month is cheaper than a Moline desk with nobody on it. Dana, take it, and ask Kyle to confirm in writing that analysts, logins and t..."

### Mon, May 3, 2027

- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcut}`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walked the 3,880 tickets into 31 categories, and a two-hour read of Prairie Desk's section 14 with Dana"

### Thu, May 6, 2027

- 8:30 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Thirty-one is too many for the queue design. The Group tool supports 24 categories per region, so seven have to fold into others, and I would fold the two pr..."
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Folding label printers into printers puts a weld-line label jam in the same bucket as a copier jam, and Brent would call that a bug. I would rather fold the ..."

### Fri, May 7, 2027

- 7:44 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Fine, but then I want a rule that every floor category is line-down by default and the operator can lower it. I'd rather over-call than lose one."

### Mon, May 10, 2027

- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmap}`

### Fri, May 14, 2027

- 9:00 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:tlogin}/comments` "The login requests are filed but the identity team has a queue of 400 for the other regions, and North America sits behind them. Their estimate is June 4."
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlogin}`
- 10:36 AM Pradeep Tathineni: A named person on the Group side holds the gate, and 1NEON cannot make a status wait for her. **(gap)** Tamsin's sign-off before a site's old desk is switched off is a comment and a check item, and nothing stops a status moving without it. [S1:3]

### Mon, May 17, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Fri, May 21, 2027

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmap}`
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcat}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Category map with Tamsin over four calls, the 24-category fold, and the line-down default for floor tickets"

### Mon, May 24, 2027

- 9:35 AM 1NEON: `JOB overdue`

### Wed, May 26, 2027

- 9:30 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "The deposit sat in the Group's approval queue for nine days before it went into the Thursday run, and clears on the 27th. Next time I'll chase it from day five."

### Thu, May 27, 2027

- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, May 28, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 28: the model is agreed and the logins are two weeks late"
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:model}`

### Tue, Jun 1, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moline cutover: every request at the desk, the counter and the phone becomes a ServiceHub ticket"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Train Everett and his two analysts on ServiceHub, with a week of practice tickets"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the floor categories end to end: a scanner, a press terminal and a label printer, on all three shifts"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A tablet and a sign at the Moline desk so each walk-up is typed in while the person is standing there" [S1:8]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each vendor exit hands back the ticket history, removes every login and badge, and says so in writing"

### Wed, Jun 2, 2027

- 9:24 AM Hugo Mares: Hugo Mares calls Rafael instead of replying to the written notice, and says SoporteMX will keep its technician on site until December 31 but wants a new contract for field work.

### Fri, Jun 4, 2027

- 10:15 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:tlogin}/comments` "Seven of the nine logins exist and Everett has them in his mail. Rafael's and Joanne's wait on a security review because they are outside the U.S. and Canada..."

### Mon, Jun 7, 2027

- 6:50 AM Everett Dahl: `GET /me`
- 6:53 AM Everett Dahl: `GET /t/{org}/projects/{project:main}`
- 6:56 AM Everett Dahl: `PATCH /t/{org}/projects/{project:main}/items/{item:ttrain}`
- 4:10 PM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:ttrain}/comments` "Day one done. Mia thought a ticket has to be closed by the person who opened it, which is how Prairie Desk's tool worked, so I'm handing her the paragraph on..."

### Wed, Jun 9, 2027

- 2:42 PM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:troute}/comments` "First shift: scanner 7 minutes, label printer 9. The press terminal I tested on second shift yesterday took 31 because the ticket went to the Frankfurt queue..."

### Thu, Jun 10, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:troute}/comments` "That was my mapping error: press terminal was grouped under 'SAP front end' since the terminal runs an SAP screen. I'm moving it to the Moline queue with lin..."
- 9:42 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:troute}/comments` "Changed in the ServiceHub category table this morning, effective now. The freeze doesn't start until June 25, so there is room for a second test."

### Fri, Jun 11, 2027

- 1:28 PM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:troute}/comments` "Retest this morning of the press terminal and two scanners: 6, 8 and 8 minutes. Second shift runs it tonight with Terrell and third shift tomorrow night; Bre..."
- 3:05 PM Everett Dahl: `PATCH /t/{org}/projects/{project:main}/items/{item:ttrain}`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training week with Everett's analysts, the press terminal mapping fix and the floor test on two shifts"

### Mon, Jun 14, 2027

- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmol}`
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, Moline: a week of tickets lands in the right queues and none is open more than two days"

### Tue, Jun 15, 2027

- 9:20 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "Live at 6:30. Eleven walk-ups typed in before 9, which is more than Prairie Desk ever logged for the whole day."
- 3:55 PM Brent Halvorsen: `GET /me`
- 3:58 PM Brent Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:tmol}/comments`
- 4:05 PM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "Weld cell 2 scanner dead at 1:30. Ticket went in, the screen said Frankfurt SAP, and nobody came until Mia saw it on her queue at 3:40. Two hours on a line t..."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A weld cell scanner ticket sat in Frankfurt's queue for two hours on the first afternoon"
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Brent, this is my miss and the fix goes in tonight: every category that names a physical device on the floor goes to the Moline queue first, and Frankfurt ge..."
- 4:58 PM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I don't need an apology, I need the ten minutes. If it happens a second time this month I'm putting Dana on a phone call with the plant director."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Jun 16, 2027

- 8:30 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I changed 14 device categories this morning so they route to the site first. It counts as a standard change under the freeze rules, so it needs no approval, ..."
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Thu, Jun 17, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover day at Moline from 6 am, the weld cell incident, and the category fix with Tamsin"
- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmol}`

### Tue, Jun 22, 2027

- 10:20 AM Kyle Brandt: Kyle Brandt writes to Dana that Prairie Desk's analysts will 'follow the contract' on after-hours cover and that any second-shift phone calls after the cutover are billed as extra.
- 10:38 AM Dana Whitcombe: `GET /me`
- 10:44 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Kyle's note says second-shift phone cover is billed by the call after June 15. I have said we will not pay for a desk we have replaced, but the contract does..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A month of Moline running alongside Prairie Desk because the contract cannot end before July 31"

### Wed, Jun 23, 2027

- 9:40 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Thu, Jun 24, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, June 24: Moline is live, one ugly afternoon, and the freeze starts tomorrow" [S1:6]
- 9:40 AM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Nine days and nothing on the floor has waited more than eleven minutes. I'll take it." [S1:5]

### Tue, Jun 29, 2027

- 8:38 AM Tamsin Rourke: `GET /me`
- 8:41 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}/items/{item:chkmol}/comments`
- 8:45 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chkmol}/comments` "I read the first fourteen working days, not five, because of the scanner. 412 tickets, all in the right queues, two over two days and both waiting on parts. ..." [S1:4]
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkmol}`

### Wed, Jun 30, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:4]
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Thu, Jul 8, 2027

- 9:58 AM Inés Salazar: `GET /me`
- 10:05 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Accounts Payable rejected the June 30 invoice: no purchase order number printed on it. I sent them the PO email but their system only reads the printed one."
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/void`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/issue`

### Fri, Jul 9, 2027

- 9:05 AM Joanne Kowalchuk: `GET /me`
- 9:08 AM Joanne Kowalchuk: `GET /t/{org}/projects/{project:main}`
- 9:12 AM Joanne Kowalchuk: `POST /t/{org}/events` "Joanne away: lake week and a family wedding"

### Mon, Jul 12, 2027

- 9:50 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Kyle now says our June 1 notice for Saskatoon only counts from the day his office signed for it, June 7. Ninety days from then is September 5, not August 31,..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "The contract says the notice period runs from the date sent. I'd send Kyle the courier receipt and offer five days at the daily rate, about $1,570, as a comp..."

### Tue, Jul 13, 2027

- 10:12 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:apd}/comments` "Agreed. I'll pay $1,570 against the September 5 date and ask for a letter saying the contract ends then and not later."

### Wed, Jul 14, 2027

- 11:05 AM Everett Dahl: `POST /t/{org}/docs` "moline-closed-tickets-june-with-callers.xlsx"
- 11:06 AM Everett Dahl: `POST /t/{org}/docs/{doc:wrongup}/done?p={project:main}`
- 11:44 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:wrongup}?p={project:main}`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "Everett, I took the June sheet down because it carries every caller's name and phone number, and this page is also read in Frankfurt. Please send me the same..."
- 12:30 PM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "Sorry, wrong file. Sending the one with employee numbers tomorrow when I'm back at my own PC."

### Thu, Jul 15, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:5]
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:7]
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:6]
- 9:55 AM Pradeep Tathineni: A monthly report of aging, closure and untracked requests per site is something Pradeep builds by hand from a ServiceHub export each month. **(gap)** The four numbers are computed in a spreadsheet from a ServiceHub export and typed into the metric items as readings.

### Mon, Jul 19, 2027

- 7:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "I'm out with a fever until Thursday. Everett, the morning queue read is yours until then; message Tamsin directly for anything that touches routing."

### Tue, Jul 20, 2027

- 10:10 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:tmol}/comments` "Read the queue both days. One printer ticket sat at 29 hours because the toner shipped to the wrong dock; I called the vendor and closed it."

### Thu, Jul 22, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moline watching, the invoice reissue with its PO, Prairie Desk's notice letters, and two sick days that are not billed"

### Mon, Jul 26, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saskatoon cutover: the counter, the phone and the dealer-order questions become ServiceHub tickets" [S1:4]
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Train Manny and the two counter staff, in thirty-minute pieces between orders"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the Saskatoon phone line from Prairie Desk's queue to a ServiceHub callback number"
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, Saskatoon: a week of tickets lands in the right queues, and the dealer-order screen questions go to the right team"
- 10:05 AM Joanne Kowalchuk: `GET /me`
- 10:07 AM Joanne Kowalchuk: `GET /t/{org}/projects/{project:main}`
- 10:12 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:chksk}/comments` "A due date of September 10 is in my harvest window. Nothing can be checked, changed or switched at Saskatoon that week, and I thought we had written that down."
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chksk}`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chksk}/comments` "My typing slip, Joanne. It is August 20 now, and the September 8 to October 15 window is in the constraints item where Tamsin and Dana have both read it."

### Wed, Jul 28, 2027

- 10:40 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:tsktrain}/comments` "First session went well but Dwayne asked what a 'P2' is. Could the priority names be the words people already use, like 'down' and 'slow'?"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsktrain}/comments` "The Group names them P1 to P4 and I can't rename them inside ServiceHub, but I can put 'Down' and 'Slow' on the counter form in front of them. I'll have the ..."

### Fri, Jul 30, 2027

- 3:15 PM Joanne Kowalchuk: `PATCH /t/{org}/projects/{project:main}/items/{item:tsktrain}`
- 4:02 PM Kyle Brandt: Kyle Brandt returns the pre-2026 Moline tickets as one CSV, 11,400 rows, and writes that the analysts' badges were handed to security that afternoon.

### Mon, Aug 2, 2027

- 9:20 AM Everett Dahl: `GET /me`
- 9:28 AM Everett Dahl: `POST /t/{org}/docs` "prairie-desk-moline-tickets-before-2026.csv"
- 9:29 AM Everett Dahl: `POST /t/{org}/docs/{doc:oldtix}/done?p={project:main}`
- 9:41 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:reqexit}/comments` "Domain accounts for Prairie Desk's three analysts are disabled as of Saturday and I checked the badge list myself. Their desk phone still rolls to Kyle's num..."

### Tue, Aug 3, 2027

- 8:10 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:reqexit}/comments` "Lorna in Internal Audit asked me yesterday for the removal evidence, with dates and who did it. She wants to read it herself and will not accept a screenshot..."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/docs` "moline-vendor-exit-evidence-aug-3.pdf"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:evid1}/done?p={project:main}`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:50 AM Lorna Pettit: Lorna Pettit asks for her own sign-in before reading anything about privileged access, and receives it from Tamsin the same afternoon. `GET /me`
- 10:58 AM Lorna Pettit: `GET /t/{org}/projects/{project:main}/items/{item:reqexit}/comments`
- 11:05 AM Lorna Pettit: `GET /t/{org}/docs/{doc:evid1}/download?p={project:main}`
- 11:40 AM Pradeep Tathineni: Lorna wants the evidence as an export of who opened what and when, by label, to attach to her audit file. 1NEON shows it on screen but cannot export it. **(gap)** Audit evidence for the vendor exits is read on screen and copied into a PDF by hand.

### Wed, Aug 4, 2027

- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:reqexit}`
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:moline}`

### Fri, Aug 6, 2027

- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tskphone}`

### Tue, Aug 10, 2027

- 7:12 AM Joanne Kowalchuk: `GET /me`
- 7:15 AM Joanne Kowalchuk: `GET /t/{org}/projects/{project:main}`
- 7:20 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:tsk}/comments` "Live at 7. Manny opened fourteen tickets before the first truck backed in, mostly label printer and dealer-screen questions, and he said it was less typing t..."
- 12:30 PM 1NEON: `JOB overdue`

### Thu, Aug 12, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/payments`
- 10:20 AM Dana Whitcombe: `POST /t/{org}/events` "Dana away: two weeks, family trip"

### Tue, Aug 17, 2027

- 9:30 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chksk}/comments` "Five working days read: 118 tickets, 9 sent to Frankfurt and all of them SAP access. The dealer-order screen questions went to the right team. Saskatoon's ga..." [S1:4]
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chksk}`
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsk}`

### Tue, Aug 24, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Tue, Aug 31, 2027

- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, August 31: Moline and Saskatoon are on ServiceHub, Prairie Desk is nearly out, Monterrey is next" [S1:4]

### Wed, Sep 1, 2027

- 9:20 AM Dana Whitcombe: `GET /me`
- 9:26 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}`
- 9:49 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Back from two weeks off and I read all of it on the plane home. Inés signed off on the Moline month while I was away, so the $4,000 is already in the invoice..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monterrey cutover: operators raise tickets in Spanish, from a kiosk or one monitored WhatsApp number"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spanish forms, a Spanish runbook and a monitored WhatsApp number for Monterrey's 148 people" [S1:8]
- 10:40 AM Pradeep Tathineni: The Group's service tool has no Spanish screens, emails or categories; Monterrey's operators would see English-only notices. **(gap)** Spanish forms and notices for Monterrey are a paper form, a short card and a bilingual runbook kept as files. [S1:8]

### Thu, Sep 2, 2027

- 10:15 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I support a Spanish front end but the Group's standard is one working language in tickets. Frankfurt will not read Spanish summaries and I can't promise Anne..."
- 11:30 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "My operators are good people but most do not read English beyond the words on the machines. If the form is English they will not use it, and then the ticket ..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Tamsin, here is a way through. The operator writes in Spanish, my forms keep that text, and the site analyst types a one-line English summary that goes to Fr..."

### Fri, Sep 3, 2027

- 8:50 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I can live with an English summary written by the site. Please keep it to one line and never let the Spanish text replace it."
- 9:30 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An operator can raise a line-down ticket in Spanish in under a minute, and the site team sends Frankfurt a one-line English summary" [S1:8]
- 10:02 AM Kyle Brandt: Kyle Brandt confirms Prairie Desk's Saskatoon service ended September 5 as agreed, and sends the letter Inés asked for; the phone line is closed to Joanne's counter.

### Tue, Sep 7, 2027

- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six thin clients and four barcode scanners for the Monterrey kiosks"
- 9:36 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:pkiosk}/agree`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Install the thin clients and scanners on the weld, paint and stamping kiosks"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the Spanish forms and the English category buttons on the kiosk page" [S1:8]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One analyst reads the WhatsApp number in shifts and types each request in as a ticket" [S1:8]
- 10:50 AM Pradeep Tathineni: An operator's WhatsApp message cannot open an item in 1NEON, though the same words arrive as a ticket in the Group's tool through a monitored number. **(gap)** The WhatsApp requests stay in the phone and are typed into ServiceHub by an analyst; they never become 1NEON requests.

### Wed, Sep 8, 2027

- 1:25 PM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "The harvest rush has started: 430 dealer calls on the first day. Please keep every Saskatoon change off the table until October 15, even a small one."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Understood, Joanne. I'm only reading Saskatoon's tickets on the ServiceHub side until October 15, with no changes on yours."

### Thu, Sep 9, 2027

- 11:10 AM Rafael Treviño: `GET /me`
- 11:14 AM Rafael Treviño: `GET /t/{org}/projects/{project:main}`
- 11:22 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:tspa}/comments` "First draft of the forms is done. 'Impresora de etiquetas' and 'terminal de prensa' are what my operators say, but the paint line says 'cabina' for the booth..."
- 12:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tspa}/comments` "Then keep 'cabina' on the paint kiosk only, and it maps to the booth-terminal category. I'd rather have one word per line than a form that tries to be right ..."

### Mon, Sep 13, 2027

- 11:45 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:tspa}/comments` "Both line leads read the forms aloud to their crews on Friday and changed four words. They said the red 'Linea parada' button should be the biggest thing on ..."

### Tue, Sep 14, 2027

- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tspa}`

### Wed, Sep 15, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spanish forms with Rafael and two line leads, the kiosk list, and the thin-client order"

### Thu, Sep 16, 2027

- 9:15 AM Rafael Treviño: Rafael is out for Mexico's Independence Day and the plant runs one shift; the kiosk install he planned for the weekend moves a week.

### Mon, Sep 20, 2027

- 11:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tkiosk}`

### Tue, Sep 21, 2027

- 9:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pkiosk}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/docs` "thin-client-order-receipt-sept-20.pdf"
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:thinrec}/done?p={project:main}`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/issue`

### Wed, Sep 22, 2027

- 9:52 AM Inés Salazar: `GET /me`
- 9:56 AM Inés Salazar: `GET /t/{org}/projects/{project:main}/items/{item:pkiosk}/comments`
- 10:00 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:pkiosk}/comments` "Actual $4,204 against an estimate of $3,900 is a 7.8 percent overrun. Group procurement tolerates 10, so I can pay it, but please say in advance next time."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pkiosk}/comments` "Yes. The reseller added two scanners' worth of cables after I had confirmed the quote, and I should have written to Dana the same day instead of on the invoice."

### Thu, Sep 23, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Mon, Sep 27, 2027

- 9:00 AM Pradeep Tathineni: Pradeep flies to Monterrey for the week: three days on the kiosk lines with Rafael's crew and two with the analysts, working from the plant's guest office.

### Tue, Sep 28, 2027

- 10:20 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:tkiosk}/comments` "Weld line kiosks 1 and 2 are on the thin clients and both scanners read. Paint is tonight, after the second shift, and stamping tomorrow."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monterrey on site day two: weld kiosks, the analysts' ServiceHub logins finally working, and a test ticket in Spanish"

### Thu, Sep 30, 2027

- 10:35 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:twa}/comments` "Two analysts, Luis on mornings and Daniela on afternoons, can type forty tickets an hour between them. At the 6 am shift change the line leads send most of t..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:twa}/comments` "Then on October 5 each line lead sends one list instead of ten messages, and I'll sit with Luis for the first shift change. We'll see on the day whether twen..."

### Fri, Oct 1, 2027

- 2:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tkiosk}`
- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, Monterrey: a week of Spanish tickets arrives with its English line, in the right queue, and the kiosks work on every shift"
- 3:00 PM Anneliese Vogt: Anneliese Vogt tells Tamsin that two Monterrey test tickets reached her SAP queue with Spanish summaries she could not read, and asks that no ticket leave the site without an English line.

### Mon, Oct 4, 2027

- 9:10 AM Tamsin Rourke: `GET /me`
- 9:13 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}`
- 9:16 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}/items/{item:tmty}/comments`
- 9:20 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:tmty}/comments` "Anneliese's team will bounce any ticket without the English line, as a courtesy for the first month and then by the rule. Please tell the analysts that tonight."
- 4:30 PM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:tmty}/comments` "All three shifts told today. The line leads have the card in their pockets and Hugo agreed his technician will not answer new WhatsApp messages after 6 am to..."

### Tue, Oct 5, 2027

- 8:10 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:tmty}/comments` "Live at 6. Sixty-one messages in the first forty minutes and Luis was behind by 15 before Pradeep started helping, but nothing was lost."
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sixty-one WhatsApp requests in forty minutes left fifteen unanswered at the first shift change"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Rafael, tomorrow Daniela starts at 5:30 so there are two analysts for the shift change, and the WhatsApp reply tells people to use the red 'Linea parada' but..."
- 10:30 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Daniela agreed to 5:30 for the first two weeks. Pay is a question for me and Dana, not for you."

### Wed, Oct 6, 2027

- 8:00 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Second day with two analysts: 48 messages in the first forty minutes, none left over, and 31 operators opened the kiosk. The paint booth ticket took six minu..."
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Thu, Oct 7, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monterrey cutover day, the WhatsApp backlog, the second analyst's shift, and reading the first two days of tickets"

### Fri, Oct 8, 2027

- 9:15 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chkmty}/comments` "Four days read so far: 118 Monterrey tickets, 6 without the English line and 2 in the wrong queue. I'll read Friday and Monday too before I decide, as I did ..." [S1:4]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chkmty}/comments` "Both wrong-queue tickets were 'impresora' sent to the network team because the kiosk page maps the plain word to the office printer. I'm changing the paint a..."

### Mon, Oct 11, 2027

- 9:00 AM Joanne Kowalchuk: Joanne is off for Canadian Thanksgiving, and the harvest rush at the Saskatoon counter carries on without her until Tuesday.

### Tue, Oct 12, 2027

- 9:38 AM Tamsin Rourke: `GET /me`
- 9:41 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}/items/{item:chkmty}/comments`
- 9:45 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chkmty}/comments` "Seven working days: 241 tickets, 4 without the English line and none in the wrong queue since Friday. The one thing I can't sign is that 41 are marked closed..." [S1:5]
- 10:40 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:chkmty}/comments` "My analysts close the ticket when the operator says it works, and the note is the WhatsApp message. They will write one line from tomorrow."

### Thu, Oct 14, 2027

- 9:05 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chkmty}/comments` "Resolution notes are on every closed ticket since Wednesday. Monterrey's gate is signed from my side, and SoporteMX can move to field work only." [S1:6]
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkmty}`

### Fri, Oct 15, 2027

- 10:12 AM Joanne Kowalchuk: `GET /me`
- 10:20 AM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Harvest orders are slowing down and the counter has been fine on ServiceHub. My window is over as of tonight and I do have a list of small things to fix now."

### Mon, Oct 18, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Improvement log: the small changes found by reading the queues each morning" [S1:5]
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Self-service password reset for SAP and Windows through the Group's tool" [S1:8]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A 'waiting for parts' status so tickets stop aging while the shipment is on a truck" [S1:8]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stock the weld-line label printer ribbons and the scanner batteries at the cell, with a card for reordering"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A one-page dealer-order screen card for the Saskatoon counter"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Close a ticket automatically five working days after the last reply asking for something"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:5]

### Tue, Oct 19, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every request at the three sites is a ServiceHub ticket, and no vendor login, badge or phone queue still works"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The four numbers come from a ServiceHub export read on the same day, not from memory or a vendor's report" [S1:5]

### Wed, Oct 20, 2027

- 10:05 AM Hugo Mares: Hugo Mares phones Rafael to say SoporteMX will keep the resident technician for field work after January only under a new rate, and offers to send a draft that week.
- 11:08 AM Rafael Treviño: `GET /me`
- 11:11 AM Rafael Treviño: `GET /t/{org}/projects/{project:main}/items/{item:asmx}/comments`
- 11:15 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:asmx}/comments` "Hugo wants $4,900 a month for field work only, down from $6,100. I would pay it. The technician knows every machine and the replacement would take months to ..."
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:asmx}/comments` "Agreed, and I'd ask for a year at $4,900 with thirty days' notice and the Spanish agreement as the master. That is a purchase for Inés and Dana to sign, not ..."

### Fri, Oct 22, 2027

- 9:40 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:asmx}/comments` "I'll take the field-work contract to Group procurement as a new vendor, which they say is four weeks. The old agreement ends on December 31 and nothing renew..."

### Mon, Oct 25, 2027

- 10:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:imp3}`
- 10:20 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:imp3}/comments` "Cabinet is bolted next to cell 2 with ribbons, twelve batteries and the card. Ribbon tickets are the first thing I will watch on the queue next month."

### Tue, Oct 26, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Improvement log opened, the Monterrey gate, SoporteMX's field-work scope and the exit evidence for Lorna"

### Thu, Oct 28, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/payments`

### Fri, Oct 29, 2027

- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:imp2}`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmty}`
- 9:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:mty}`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Mon, Nov 1, 2027

- 9:15 AM Dana Whitcombe: `GET /me`
- 9:22 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}/deliverables`
- 9:40 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chknum}/comments` "I told the committee last week the desk was faster and they asked for the numbers in a table by site. Can you have it for November 18?"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chknum}/comments` "Yes. Tamsin's export for October lands on the 5th, and I'll write the table with three sites side by side, the baseline beside each, and the days where Monte..."

### Wed, Nov 3, 2027

- 10:10 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:imp1}/comments` "Self-service reset is on for Moline and Saskatoon. Monterrey needs a second step because phones there are shared on the lines, so it follows on November 15 w..." [S1:5]

### Fri, Nov 5, 2027

- 10:24 AM Tamsin Rourke: `GET /me`
- 10:30 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chknum}/comments` "October's export is in the shared folder. Moline 238, Saskatoon 71 and Monterrey 189 tickets, and 8 reopened that were counted twice by the old rule."
- 11:12 AM Everett Dahl: `GET /me`
- 11:20 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:chkall}/comments` "Checked Moline's domain, badge reader, phone queue and the shared mailbox: nothing of Prairie Desk's is left. I also found their old printer driver service a..."
- 12:05 PM Joanne Kowalchuk: `POST /t/{org}/projects/{project:main}/items/{item:chkall}/comments` "Saskatoon is clear. The old phone line is cancelled with the carrier and Manny deleted the sticky note with Kyle's number."
- 12:40 PM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:chkall}/comments` "Monterrey is clear for tickets. Hugo's technician still has the old WhatsApp group with the line leads, and I told him in writing that it is for field coordi..."

### Mon, Nov 8, 2027

- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:5]
- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:7]
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:6]
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}`

### Tue, Nov 9, 2027

- 9:04 AM Brent Halvorsen: `GET /me`
- 9:10 AM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items` "Paint line handheld scanner won't pair after the firmware update and two painters are scanning by hand"
- 9:22 AM Everett Dahl: `POST /t/{org}/projects/{project:main}/items/{item:paint}/comments` "I saw it come in as a P1 at 9:08 and I was standing at booth 3 at 9:16. The firmware wipes the pairing, so I'm re-pairing all six on that line with the vendo..."
- 11:50 AM Brent Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:paint}/comments` "Eight minutes, then forty to fix them all. That's the ten minutes I asked for in February."
- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:paint}`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moline: the morning queue read, floor categories, and who to call when ServiceHub is down"
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saskatoon: the counter card, the callback number, and what to do during harvest"
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monterrey, en español y en inglés: kioscos, WhatsApp, la línea parada y el resumen en inglés" [S1:8]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly reading: four numbers, vendor calendar, improvement log"

### Wed, Nov 10, 2027

- 9:45 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items/{item:rbmty}/comments` "I read the Spanish half to Luis and Daniela and changed 'linea parada' to match what the plant uses on the walls. The English half is clear."

### Fri, Nov 12, 2027

- 8:20 AM Lorna Pettit: `GET /t/{org}/projects/{project:main}/items/{item:chkall}/comments`
- 8:50 AM Tamsin Rourke: `GET /t/{org}/projects/{project:main}/items/{item:chkall}/comments`
- 8:55 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:chkall}/comments` "Lorna has read all three sites' evidence and has no questions. She asks only that Pradeep's own guest access to ServiceHub be dropped on the handover date."
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkall}`

### Mon, Nov 15, 2027

- 9:00 AM Rafael Treviño: Rafael is off for Mexico's Revolution Day holiday and the plant runs on one shift, so the Monterrey password reset change waits a day.

### Tue, Nov 16, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everett, Joanne and Rafael read their own queue and the four numbers, 90 minutes with a live export"
- 11:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:train1}`
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lead training on a live export, four runbooks, and the paint scanner request"

### Wed, Nov 17, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Steering committee's yes to a month-to-month care plan at $2,400 a month, over Dana's $25,000 a year"

### Thu, Nov 18, 2027

- 9:25 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:vote2}/comments` "The committee read the table and approved the care plan from December 1 without a debate. The chair asked whether Prairie Desk's old rate was the number to b..." [S1:9]
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote2}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/docs` "four-numbers-by-site-october-2027.pdf" [S1:5]
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:numbers}/done?p={project:main}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "improvement-log-24-changes-oct-nov-2027.xlsx" [S1:8]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:implog}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "marrow-creek-it-support-runbook-nov-2027.pdf"
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everett owns the Moline queue and the floor routing; Tamsin owns the category table"
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rafael owns Monterrey's queue, Spanish forms and the one-line English rule"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dana owns the monthly four numbers, and Inés owns the vendor contract calendar"

### Fri, Nov 19, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes free through December 17, then a month-to-month plan from December 1"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Mon, Nov 22, 2027

- 9:05 AM Everett Dahl: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:40 AM Rafael Treviño: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:10 AM Dana Whitcombe: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 10:25 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:steps}` "The four runbooks, the category table, the improvement log and the October table are in Files and on this page. Everett, Rafael and Dana have each signed for..."

### Tue, Nov 23, 2027

- 9:00 AM Dana Whitcombe: `GET /me`
- 9:08 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}`
- 9:30 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:6]
- 11:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Wed, Nov 24, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Nov 30, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chknum}`

### Wed, Dec 1, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dec}/issue`
- 10:00 AM 1NEON: `JOB overdue`

### Thu, Dec 2, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`
- 10:10 AM Inés Salazar: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Wire for October's invoice went out this morning, and I'll pay the final one before our year end on the 17th so it is off my books. The care plan invoice car..."

### Tue, Dec 7, 2027

- 9:18 AM Rafael Treviño: `GET /me`
- 9:25 AM Rafael Treviño: `POST /t/{org}/projects/{project:main}/items` "Hugo's technician still gets WhatsApp messages from operators about tickets that are already open"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wa2}/comments` "Rafael, ask Hugo to close the old group and add the new number to the pinned message. If he won't, I'll write the one-line notice in Spanish for your line le..."

### Wed, Dec 8, 2027

- 10:30 AM Rafael Treviño: `PATCH /t/{org}/projects/{project:main}/items/{item:wa2}`

### Thu, Dec 9, 2027

- 9:20 AM Tamsin Rourke: Tamsin tells Dana that the Group's program closes North America's workstream on December 15 and that the next region in the transition, Brazil, starts in January with 40 of its own people. [S1:4]

### Fri, Dec 10, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/events` "First monthly four-numbers read with Dana and Tamsin"

### Tue, Dec 14, 2027

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:5]
- 10:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:6]
- 11:02 AM Dana Whitcombe: `GET /me`
- 11:06 AM Dana Whitcombe: `GET /t/{org}/projects/{project:main}/items/{item:care}/comments`
- 11:10 AM Dana Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Good first read. Tamsin wants Monterrey's median down from 2.0 to under 1.8 by March, and I said that is the next improvement log's job, not a new project." [S1:7]
- 11:40 AM Tamsin Rourke: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "For the record, Brazil's team asked how North America did it with one engineer and three site leads. I sent them the runbooks and the table and told them to ..."

### Wed, Dec 15, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dec}/payments`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What I'd keep and what I'd change next time" [S1:4]

### Thu, Dec 16, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Fri, Dec 17, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
