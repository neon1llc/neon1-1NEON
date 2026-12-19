# CSW-E08: A late vendor module and a dying pager network leave fourteen agencies with an interim alerting service

Tri-River Emergency Communications Authority (58 staff, 2 dispatch floors, 14 member agencies), custom software, very involved, full workflow, 2027-02-01 to 2028-01-12.

A regional 911 authority learns its prime vendor's responder alerting module is at least fifteen months late while the paging carrier's network ends December 31. Pradeep builds secondary alerting and acknowledgment beside the pagers in three phases. A Board, a county contracts officer, fourteen agencies and the vendor read the contract differently, a vendor feed change lands unannounced, and the last phase is only partly delivered, with the benefits measured.

Replay: 581 events, 566 calls; 543 native, 8 workaround, 15 gap, 15 outside 1NEON; 4 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Margo Vasquez, Executive Director | admin | sponsor, decision_maker | Reads on her phone from 6:30 before commissioners' calls. Board meets the second Thursday. Camping with no signal Aug 9 to 20; Teodor holds her authority to $5,000. |
| Teodor Abramowicz, Operations Director | editor | stakeholder, process_owner | Former dispatcher, 7 to 3:30. Blunt, floor language, distrusts anything that adds a step to a call. Sits console shifts when staff are short. |
| Imani Boyd, Radio and Systems Manager | editor | tech_contact, stakeholder | The only radio and network person for both floors. Writes numbered, exact messages after the on-call phone quiets, around 9 pm. Away Sep 27 to Oct 1. |
| Walt Hargrove, Fire Chief, Eastbrook Fire District, chair of the Fire Chiefs' Association | editor | stakeholder, end_user | Phone only, from the station at 5:30 to 7 am before his day job begins. Short, misspells, speaks for all fourteen agencies and says so. |
| Dr. Priya Nambiar, EMS Medical Director | editor | approver, stakeholder | Clinic Monday to Thursday, answers after 7 pm. Approves wording only against a named protocol. Away Jun 14 to 18 (state EMS conference). |
| Gerald Fitch, Finance Director | viewer | budget_holder | Reads once at 7 am and writes a sentence. Closed the first five business days of each month and all of the last week of June. |
| Lorraine Quill, Contracts Officer, County Shared Services | editor | stakeholder, approver | At her county desk Tuesday and Thursday 8 to 4:30, elsewhere Monday and Wednesday. Cites clause numbers. Needs a PO and a written change order for anything. |
| Anselm Dray, Board Chair | viewer | budget_holder, stakeholder | Retired sheriff. Reads the packet on Sunday evening and writes formal, complete sentences. Presides on the second Thursday. |
| Shauna Rivet, Dispatch Floor Supervisor, swing shift | editor | end_user, trainer | On the floor 2 to 10:30 pm, Wednesday to Sunday. Writes at the start of shift, practical, names the dispatcher by first name. |
| Colt Pfeiffer, Captain, Harlan Ridge Volunteer Fire Company | editor | end_user | Electrician by day. Writes from his phone at 5:45 am or after 8 pm. Home is in a dead zone for two carriers. |
| Hiroko Tanabe, Deputy County Counsel | editor | approver, stakeholder | Wednesday to Friday. Careful, writes in conditionals, owns public-records and retention questions for the Authority. |
| Dev Sandoval, Records and Quality Analyst | editor | stakeholder | Four ten-hour days, Monday to Thursday, 7 to 5:30. Counts everything twice and says how. |
| Brent Calloway, Program Manager, Northwind Public Safety Systems | outside 1NEON | vendor | Prime vendor's program manager, on the East Coast. Answers by email and on bridge calls, never in 1NEON. |
| Yusuf Haidari, Government Account Manager, Lakeshore Paging | outside 1NEON | vendor | Carrier account manager. Notices and tower dates arrive by letter or phone only. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [UK National Audit Office, audit report](https://www.nao.org.uk/wp-content/uploads/2018/10/Departmental-Overview-Home-Office-2017-18.pdf) (large)
  1. "by 2016 the programme was already five to 10 months behind schedule"
  2. "In February 2018 the Department confirmed that the delay was a minimum of 15 months."
  3. "running more than three and a half years late, and anticipated costs had increased"
  4. "a commercial strategy that allowed varying interpretations of the contract, in particular of the underlying requirements"
  5. "disputes about whether the Department or its contractor was responsible for the delays in the delivery of the project"
  6. "the Department was not tracking whether the programme was achieving its intended benefits"
  7. "The review will assess how ESN might best be delivered going forward, and examine its approach to governance and programme management."
  8. "weaknesses in its identification and management of risks and some examples of poor management of its contractors"

## Log

### Mon, Feb 1, 2027

- 9:20 AM Margo Vasquez: Northwind's letter reaches Margo: the responder alerting module is now at least fifteen months late, and the paging carrier still ends service December 31. She phones Pradeep. [S1:2]
- 10:27 AM Pradeep Tathineni: `GET /me`
- 10:34 AM Pradeep Tathineni: After a forty-minute call with Margo, Pradeep sets up the organization. `POST /orgs` "Tri-River Emergency Communications Authority"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects` "Responder alerting that does not depend on the pager network"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Margo, Pradeep at neon1. The project page is open for you, Teodor and Imani. Nothing is built or billed yet. Could each of you add what you need from aler..."

### Tue, Feb 2, 2027

- 6:38 AM Margo Vasquez: Margo opens the invitation on her phone before her 7 am call with the county commissioners. `GET /me`
- 6:41 AM Margo Vasquez: `GET /t/{org}/projects/{project:main}`
- 6:52 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items` "Get an alert to every responder's phone before the pager network ends" [S1:1]
- 9:10 PM Imani Boyd: Imani opens the invitation at her kitchen table once the on-call phone goes quiet. `GET /me`
- 9:24 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items` "Read an incident feed I can see, restart and watch, not one behind Northwind's firewall"

### Wed, Feb 3, 2027

- 7:12 AM Teodor Abramowicz: `GET /me`
- 7:21 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items` "Nothing a dispatcher has to do twice"
- 12:35 PM Pradeep Tathineni: `GET /me`
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thank you, Margo. Before I propose anything I want to hear from the chiefs, the medical director, finance and county contracts, because each of them will be ..."
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rimani}/comments` "Understood, Imani. I will treat a feed you can restart as a requirement and write down which end owns each piece, so Northwind's side is a named dependency a..."

### Thu, Feb 4, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Fri, Feb 5, 2027

- 5:44 AM Walt Hargrove: `GET /me`
- 5:52 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items` "Every volunteer gets it, not just the ones with new phones"
- 7:06 AM Gerald Fitch: `GET /me`
- 7:09 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Fiscal year ends June 30. Anything over $25,000 goes to the Board, and money not encumbered by June 30 does not roll."

### Mon, Feb 8, 2027

- 2:41 PM Shauna Rivet: `GET /me`
- 2:55 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:rteodor}/comments` "Adding to what Teodor said: on swing I have two call-takers and three dispatchers, and when a structure fire comes in nobody has a hand free. I need the answ..."
- 7:36 PM Dr. Priya Nambiar: Dr. Nambiar answers from her kitchen after clinic. `GET /me`
- 7:49 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items` "Medical alerts carry the determinant code and nothing about the patient"

### Tue, Feb 9, 2027

- 8:20 AM Dev Sandoval: `GET /me`
- 8:34 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items` "Know, in minutes, how long it takes for someone to say they are coming"
- 2:15 PM Lorraine Quill: Lorraine reads Northwind's amendment history on her county desk and recalls how that contract's requirements were later argued. `GET /me` [S1:4]
- 2:31 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items` "A contract this office can administer: stated requirements, written changes, one invoice per milestone" [S1:4]

### Wed, Feb 10, 2027

- 12:12 PM Hiroko Tanabe: `GET /me`
- 12:26 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Alert content sent to personal phones is likely a public record here, and some of it will contain addresses. I would need to know what is stored, for how lon..."
- 1:03 PM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:rwalt}/comments` "Walt is right that the flip phone people matter. About 150 of the 410 only get a text or a call, and the tones on the radio are still how most of them hear i..."

### Thu, Feb 11, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rimani}/triage`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rteodor}/triage`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rwalt}/triage`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rpriya}/triage`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rdev}/triage`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rlor}/triage` [S1:4]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northwind's letter, the signed statement of work for the alerting module, and the list of amendments"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The CAD incident export format, the pager gateway settings, and one ordinary day of incidents"
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Volunteer-district radio logs: toned, first en route, for November to January"
- 11:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The county's purchasing thresholds and its standard contract terms"
- 11:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How many responders each agency has, and what kind of phone they carry"

### Fri, Feb 12, 2027

- 9:02 PM Imani Boyd: `POST /t/{org}/docs` "northwind-delay-letter-and-sow-section-3.pdf" [S1:2]
- 9:03 PM Imani Boyd: `POST /t/{org}/docs/{doc:nwletter}/done?p={project:main}`
- 9:14 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Letter is dated January 28 and says the alerting module is 'not before the second quarter of 2028'. Section 3.2 is the one Lorraine will mention. It says Nor..." [S1:2]
- 9:41 PM Imani Boyd: `POST /t/{org}/docs` "cad-incident-export-fields-and-gateway-screens.zip"
- 9:42 PM Imani Boyd: `POST /t/{org}/docs/{doc:cadfields}/done?p={project:main}`
- 9:50 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:fr2}/comments` "CAD writes 31 fields per incident and the gateway uses 9 of them. The sample day has 212 incidents. One thing you will see: the unit list is repeated in a fi..."

### Tue, Feb 16, 2027

- 5:38 AM Walt Hargrove: Walt downloads the roster from the pager vendor's portal on his phone at the station, because it was the quickest thing to hand. `POST /t/{org}/docs` "pager-holders-all-agencies.xlsx"
- 5:40 AM Walt Hargrove: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`
- 5:46 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:fr5}/comments` "Heres the whole list straight from the pager portal. Has everybody on it."
- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:roster}/download?p={project:main}`
- 11:34 AM Pradeep Tathineni: Opening the spreadsheet, Pradeep finds 411 rows with home addresses, cell numbers and the names of volunteers' spouses used as backup contacts. `DELETE /t/{org}/docs/{doc:roster}?p={project:main}`
- 11:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fr5}/comments` "Walt, thank you for moving fast, but that file has home addresses and cell numbers for 411 people and this page is read by a dozen others. I deleted it and m..."

### Wed, Feb 17, 2027

- 5:25 AM Walt Hargrove: `GET /me`
- 5:39 AM Walt Hargrove: `POST /t/{org}/docs` "responders-by-agency-counts-only.xlsx"
- 5:40 AM Walt Hargrove: `POST /t/{org}/docs/{doc:counts}/done?p={project:main}`
- 5:47 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:fr5}/comments` "Sorry chief didnt think. Counts only now. 14 agencies, 411 pagers, 247 smartphones, 118 flip phones, 46 with no signal at home."
- 3:10 PM Lorraine Quill: `POST /t/{org}/docs` "county-purchasing-thresholds-and-standard-services-terms.pdf"
- 3:11 PM Lorraine Quill: `POST /t/{org}/docs/{doc:terms}/done?p={project:main}`
- 3:19 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:fr4}/comments` "Under $25,000 the Executive Director signs. From $25,000 to $150,000 the Board adopts a resolution and I need three quotes or a written reason there are not ..."

### Thu, Feb 18, 2027

- 8:05 AM Pradeep Tathineni: Pradeep spends the day on the Moses Lake dispatch floor, watching a swing shift from the visitor desk and then sitting with Imani in the radio room.
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:8]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How a call becomes a sound on a volunteer's pager today"

### Fri, Feb 19, 2027

- 7:40 AM Teodor Abramowicz: `GET /me`
- 7:52 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "You have the 12 seconds right but not the other half. For the three combination districts the career crew also gets toned on the radio and the volunteers get..."

### Mon, Feb 22, 2027

- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:disc1}` "A call-taker keys the incident, CAD picks the district's station and tone group, and a dispatcher presses Tone. CAD sends the incident through the 2016 seria..."
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What Northwind has delivered, what it has promised, and what each side says is late"

### Tue, Feb 23, 2027

- 9:08 AM Lorraine Quill: `GET /me` [S1:5]
- 9:21 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "I have been asked three times by Northwind to sign a 'mutual acknowledgment of schedule revision'. I have not, because it would settle who is at fault withou..." [S1:5]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "I will, Lorraine. Every dependency on Northwind or on the Authority gets a date asked, a date promised and a date delivered on the page, so that if a delay i..." [S1:5]

### Wed, Feb 24, 2027

- 11:30 AM Brent Calloway: On a bridge call with Imani and Pradeep, Brent says the CAD event interface will be documented by March 31, after Northwind's own acceptance cycle for patch 9.2. [S1:1]
- 2:05 PM Dev Sandoval: `POST /t/{org}/docs` "volunteer-district-radio-logs-nov-to-jan.csv"
- 2:06 PM Dev Sandoval: `POST /t/{org}/docs/{doc:logs}/done?p={project:main}`
- 2:17 PM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:fr3}/comments` "2,904 volunteer-district calls from November 1 to January 31. I took out caller names and numbers and rounded addresses to the block. 61 rows have no en rout..."
- 5:44 PM Imani Boyd: `GET /me`
- 6:05 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items` "The pager gateway and the serial-to-IP box between it and CAD"

### Thu, Feb 25, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "CAD 9.2 and Northwind's support contract"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore Paging service and the 411 pagers"

### Fri, Feb 26, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who can say yes, who can say no, and who pays"
- 10:49 AM Margo Vasquez: `GET /me`
- 10:55 AM Margo Vasquez: `POST /t/{org}/events` "Margo camping, no signal"
- 11:14 AM Dr. Priya Nambiar: `GET /me`
- 11:20 AM Dr. Priya Nambiar: `POST /t/{org}/events` "State EMS conference"

### Mon, Mar 1, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:24 AM Pradeep Tathineni: Margo asked on Friday's call what Northwind's contract ever measured. Nothing in it says what a better alert is worth, so Pradeep puts the baseline first. `POST /t/{org}/projects/{project:main}/move` [S1:6]
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes from tone to the first volunteer saying en route" [S1:6]
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Share of calls with nobody en route within ten minutes" [S1:6]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Seconds of radio time a dispatcher spends asking who is coming" [S1:6]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Share of toned responders whose receipt of the alert is confirmed" [S1:6]

### Wed, Mar 3, 2027

- 8:48 AM Dev Sandoval: `GET /me`
- 9:06 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Median is 6.4 minutes and the 90th percentile is 14.1 over 2,843 calls with an answer. I counted twice, once in the spreadsheet and once from the raw export,..."
- 9:19 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "212 of 2,904 calls had no en route within ten minutes, which is 7.3 percent. Sixty-one of those never got one at all. Fourteen of the 61 were at night betwee..."
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Thu, Mar 4, 2027

- 6:55 PM Shauna Rivet: `GET /me`
- 7:08 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:m3}/comments` "Forty calls timed over Wednesday, Thursday and tonight, structure fires and two rescues. Average 52 seconds of radio spent on 'who's coming', worst one 2 min..."

### Fri, Mar 5, 2027

- 10:01 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`
- 10:12 AM Margo Vasquez: `GET /me` [S1:6]
- 10:20 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "This is the first time anyone has put a number on how fast we get people out the door. Northwind's contract has a go-live date and a list of screens, and not..." [S1:6]

### Mon, Mar 8, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The radio tones stay and nothing here asks a dispatcher to stop them"
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An alert on a personal phone carries the determinant code and a location, never a patient"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everything is hosted in an account the Authority owns, inside the United States"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Anything over $25,000 needs a Board resolution before a PO can exist"

### Tue, Mar 9, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R1. A responder is a person on a member agency's roster on the first of the month" [S1:4]
- 11:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R2. Every responder of a member agency is alerted, including when called under mutual aid" [S1:4]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R3. The dispatcher sees who has answered on the screen they tone from, with no extra click"
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R4. A flip phone gets a text and then a voice call if no answer comes"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R5. A broken feed is noticed by Imani within one minute and by the dispatcher within two"
- 12:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R6. A monthly page for the Board shows the four measures against their baseline"
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R7. Ambulance units can show a status without touching the console"

### Wed, Mar 10, 2027

- 7:20 AM Lorraine Quill: `GET /me` [S1:4]
- 7:33 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "Thank you for saying the quiet part. I cannot sign off R2 until the glossary names which readings are in or out, with the people who hold each reading presen..." [S1:4]
- 8:10 AM Walt Hargrove: `GET /me`
- 8:21 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "Mutual aid IS how this works out here. When Eastbrook has a barn fire Adams County Fire 3 comes and they need the page same as we do. If it only goes to the ..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "Walt, you and Lorraine are both right about what you need. I do not want to settle it by quietly choosing one in the build. Teodor, Imani and Lorraine, can w..." [S1:4]

### Thu, Mar 11, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northwind's description of the CAD event interface arrives after the build needs it" [S1:8]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Text messages from a new sender can be blocked by the carriers for weeks" [S1:8]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A phone on silent or do-not-disturb never rings for an alert" [S1:8]
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two honest readers can read a requirement differently and both claim it was promised" [S1:8]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One engineer builds this, and a week of illness is a week of delay" [S1:8]
- 11:31 AM Imani Boyd: `GET /me`
- 8:48 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "I asked Brent for the date in writing yesterday and he answered 'target March 31, subject to 9.2 acceptance'. I do not read 'subject to' as a promise, and I ..." [S1:8]

### Mon, Mar 15, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wait for Northwind's responder alerting module and bridge with paid pager support" [S1:3]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An interim alerting and answer service, built beside the pagers in three phases"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A commercial alerting service for all 14 agencies, on a three-year subscription"

### Tue, Mar 16, 2027

- 7:02 AM Teodor Abramowicz: `GET /me`
- 7:15 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "C puts a second console on my floor, and I already have four screens per position. If the answers are not on the CAD screen I tone from, my people will not l..."
- 2:40 PM Gerald Fitch: `GET /me`

### Wed, Mar 17, 2027

- 7:06 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Payments need to follow accepted work, and not a calendar. I can encumber $186,000 against this year's capital if the first invoice is before June 30 and the..."
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Gerald, that works. The deposit is 20 percent at signature, and then the invoices follow accepted phases: $37,200 at the end of phase one, $65,100 at the end..."

### Thu, Mar 18, 2027

- 5:40 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Agencies can live with B if the flip phone folks get a call and mutual aid crews are in. Ive told the chiefs at the Tuesday meeting its not a replacement for..."
- 3:20 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Three questions on B. 1. Who is on the hook if CAD's output changes under you? 2. Is hosting in our account or yours until handover? 3. What happens at 2 am ..."

### Fri, Mar 19, 2027

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Imani: 1. If Northwind changes CAD's output without notice, the rework is a written change order, and the page will show the notice date, so the argument is ..." [S1:5]

### Mon, Mar 22, 2027

- 8:30 AM Pradeep Tathineni: `GET /me`
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Glossary: responder, alerted, answered, and mutual aid, as this agreement uses them" [S1:4]
- 2:50 PM Lorraine Quill: `GET /me` [S1:4]

### Tue, Mar 23, 2027

- 9:25 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:gloss}/comments` "This is the definition I can administer. If the mutual aid reading is later widened, it is a change order and I will treat it as one. Walt, I need your reply..." [S1:4]

### Wed, Mar 24, 2027

- 5:35 AM Walt Hargrove: `GET /me`
- 5:48 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:gloss}/comments` "I read it. Mutual aid crews are not in unless somebody adds them before the fire, which is not how a fire works, but I will not hold up the Board over it. I ..." [S1:4]
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gloss}/comments` "Recorded, Walt. I also think the reading you asked for is the better one in the field, and it is a modest piece of work. If the Board or Margo wants it in th..." [S1:4]

### Thu, Mar 25, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 26, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Board adopts a resolution to contract with neon1, not to exceed the price"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "County Counsel clears the agreement's data, records and retention terms"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchasing file complete: three quotes, or a written reason there are not three"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:4]

### Sun, Mar 28, 2027

- 6:14 PM Anselm Dray: Anselm reads the Board packet on Sunday evening and follows a colleague's link to an audit office's overview of a government modernisation. `GET /me` [S1:3]
- 6:32 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I have read the National Audit Office's overview of the British Home Office, which describes a programme 'running more than three and a half years late, and ..." [S1:3]

### Mon, Mar 29, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Mr. Dray, the page now carries an asked, promised and delivered date for every dependency on Northwind or on the Authority, and each risk has a named person...." [S1:5]

### Tue, Mar 30, 2027

- 2:05 PM Lorraine Quill: `GET /me`
- 2:22 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:so3}/comments` "A and C count as comparison quotes. For the file I need one more sentence: why neon1 and not a third bidder. Say that the CAD feed work is already scoped her..."
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:so3}/comments` "Written for the file: discovery, the baseline measures and the glossary were done on this page with the Authority's own staff, and a new bidder would have to..."

### Wed, Mar 31, 2027

- 4:50 PM Imani Boyd: March 31 passes with no interface document from Northwind. Imani writes to Brent that evening and gets an out-of-office reply until April 5. `GET /me` [S1:1]
- 5:10 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "No interface document today. Asked Feb 24, promised Mar 31 'subject to 9.2 acceptance', delivered nothing. Brent is out until April 5. I have moved my own ex..." [S1:1]

### Thu, Apr 1, 2027

- 8:30 AM Hiroko Tanabe: `GET /me`
- 8:52 AM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "I would clear it if the agreement says alert text and delivery receipts are kept 90 days and then deleted, the answer log is kept two years, and nothing is e..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "Agreed on all three, Hiroko. I will write them as acceptance tests: the deletion job runs on day 91 and I will show Imani the log, and the account is configu..."

### Fri, Apr 2, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 2"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Apr 8, 2027

- 3:40 PM Brent Calloway: Brent emails Imani an eleven-page interface description, with the event list marked 'draft, subject to change in 9.2.1'. It is nine days later than he first said. [S1:1]
- 8:55 PM Anselm Dray: The Board met for three hours on a packet that also included a levy and a radio tower lease. `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "The Board adopted Resolution 2027-14 this evening by a vote of four to one. It authorizes the Executive Director to contract with neon1 for not more than $18..."

### Fri, Apr 9, 2027

- 7:20 AM Gerald Fitch: `GET /me`
- 7:26 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Encumbered $186,000. Any single change over $5,000 comes to me before Margo agrees it, so I can say where it is paid from."
- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:so1}`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:so3}`
- 1:15 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "The agreement text has the 90-day, two-year and no-export terms in section 7. I have nothing further, and I am marking this for Margo's signature."
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:so2}`

### Mon, Apr 12, 2027

- 6:40 AM Margo Vasquez: `GET /me`
- 6:46 AM Margo Vasquez: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 7:12 AM Margo Vasquez: `POST /t/{org}/agreement/sign`
- 7:31 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` **(gap)** no email to op.
- 2:05 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "PO 27-0415 is open for $186,000. It prints on every invoice or Accounts Payable returns it, and county warrants run on Tuesdays after the claims are signed o..."
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:48 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` (workaround) The drafted invoice has no field for the buyer's PO number, so it goes in the note and Lorraine's check is by eye..
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Tue, Apr 13, 2027

- 8:35 AM Pradeep Tathineni: `GET /me`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase one: alerts and answers"
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase two: the dispatch screen and rosters"
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase three: measures and the pager decision"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Every responder alerted on a phone, with answers recorded"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Answers on the dispatch screen, rosters and mutual aid"
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The Board's measures page and the pager retirement decision" [S1:6]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Handover pack and training for both floors and the agencies"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs Dr. Nambiar"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Waiting on Northwind"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Volunteer pilot"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Swing shift"
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Records and retention"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the cloud, messaging and repository accounts in the Authority's name"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Register the Authority as a text and voice sender with the carriers"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alert wording for fire, rescue, wildland and medical calls, approved one by one"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A feed reader that takes CAD incidents and survives a restart"
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rosters and the first-of-month import"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The alerting engine: push, then text, then a voice call if no answer"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Responder app: an alert screen that can be answered with one thumb"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A banner and a page to Imani when the feed goes quiet"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dispatch screen panel on the CAD workstation"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Board's monthly measures page" [S1:6]
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot crews alerted from live incidents, answers visible to Teodor and Shauna"
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All 14 agencies alerted and measured, phase one accepted"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phase two shown on the floor to Teodor and Shauna"
- 12:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Written decision: which agencies leave the pagers, and when"
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 13"

### Wed, Apr 14, 2027

- 5:42 AM Colt Pfeiffer: Colt reads the invitation at the kitchen table before his shift at the electrical shop. `GET /me`
- 5:55 AM Colt Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "My phone does not ring on silent unless I go into settings and allow it. Four of my eleven guys are on night shifts at the cannery and sleep through everythi..."
- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk3}`
- 2:15 PM Imani Boyd: `GET /me`
- 9:20 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Cloud and repository are open under Margo as owner. The message provider wants a verification code sent to the Authority's main line, which rings at the fron..."

### Thu, Apr 15, 2027

- 10:20 AM Margo Vasquez: `GET /me`
- 10:34 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}`
- 6:30 PM Imani Boyd: `POST /t/{org}/events` "Imani away"

### Mon, Apr 19, 2027

- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:12 AM Pradeep Tathineni: Phase one starts. Pradeep moves the project into the build lane before touching the repository, which he had not done on April 13. `POST /t/{org}/projects/{project:main}/move`
- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Repository, build pipeline, the queue and the first parser against the 212-incident sample"

### Wed, Apr 21, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Parser for the 31 fields and the unit list that is sometimes 40 characters and sometimes 400"

### Fri, Apr 23, 2027

- 10:40 AM Imani Boyd: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`

### Tue, Apr 27, 2027

- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Heartbeat design and the restart command, written as the first page of Imani's card"

### Fri, Apr 30, 2027

- 8:25 AM Dr. Priya Nambiar: `GET /me`
- 8:40 AM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "First draft of the medical template came back from Pradeep. It says 'chest pain, 62 year old male'. That is the complaint and the age, and I will not approve..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "You are right, and that was my mistake. I took the wording from Imani's sample incidents instead of the constraint on this page. The template is rewritten to..."

### Mon, May 3, 2027

- 8:05 AM Pradeep Tathineni: `GET /me`
- 8:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}`

### Tue, May 4, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roster form, responder records and the phone-type rules for push, text and voice"

### Wed, May 5, 2027

- 8:35 PM Imani Boyd: `GET /me`
- 8:52 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Registration filed this afternoon with the carrier aggregator, in the Authority's legal name. They quote 10 to 15 business days. I attached the template fami..."

### Mon, May 10, 2027

- 10:25 AM Brent Calloway: Northwind announces patch 9.2.1 by email to Imani: the unit list field moves from position 19 to 22 in the CAD event interface, 'effective immediately on the test floor'. [S1:1]
- 3:30 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "9.2.1 moved the unit list from field 19 to 22 and renumbered everything after it. The interface document Brent sent on April 8 is wrong by three fields from ..." [S1:5]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "Thank you, Imani. The parser reads fields by name from the header row and not by position, so this costs me about five hours and not a week. I am logging the..." [S1:5]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Parser reads fields by header name after Northwind moved the unit list in patch 9.2.1"

### Thu, May 13, 2027

- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`

### Fri, May 14, 2027

- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Queue and replay: unplug the feed reader, restart it, and prove no incident is lost or sent twice"

### Mon, May 17, 2027

- 7:45 AM Dr. Priya Nambiar: Dr. Nambiar reviews the templates at lunch between clinic sessions, a day earlier than she promised. `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Fire, rescue and wildland families are approved as written. Medical is approved with one change: say 'medical response' and the determinant, not 'ambulance r..."

### Tue, May 18, 2027

- 1:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`
- 1:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`

### Thu, May 20, 2027

- 9:00 AM Pradeep Tathineni: Pradeep sits in the radio room with Imani while the feed reader runs on a live copy of the gateway's feed for four hours. It reads 53 incidents and nothing reaches a phone.
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four hours beside Imani on the live copy of the feed, and the nine incidents that did not parse"
- 9:15 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "I watched it for the four hours. Nine incidents parsed with an empty unit list and I found why: when a call has more than 15 units CAD wraps the field onto a..."

### Mon, May 24, 2027

- 7:05 PM Shauna Rivet: `GET /me`
- 7:20 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items` "A way to say disregard when an alert goes out by mistake"

### Tue, May 25, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rshauna}/triage`
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R8. A dispatcher can cancel an alert with one key, and the same people hear it was cancelled"

### Wed, May 26, 2027

- 8:12 AM Teodor Abramowicz: `GET /me`
- 8:28 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:rshauna}/comments` "Shift supervisors and the two senior dispatchers press cancel. A call-taker can't. I do not want a new hire cancelling a structure fire because the cat walke..."

### Thu, May 27, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roster import with the first four agencies' forms, and the duplicate phone numbers it found"

### Fri, May 28, 2027

- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}`

### Tue, Jun 1, 2027

- 8:30 AM Imani Boyd: The carrier aggregator rejects the Authority's text registration: a sample template contained a shortened link. `GET /me` [S1:8]
- 8:44 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk2}/comments` "Registration rejected this morning. The reason code says a sample message contained a shortened link, and that was the 'open the alert' link the app uses. A ..." [S1:8]
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk2}` [S1:8]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, June 1"
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alerting engine: escalation by phone type and the first voice call that read a real template aloud"

### Wed, Jun 2, 2027

- 9:50 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Resubmitted at 9:40 with the full address in every sample. New reference number is in the secure note I gave Margo."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Apple's critical alerts request, with the paragraph on why a volunteer's alert is a life-safety message"

### Mon, Jun 7, 2027

- 8:20 AM Lorraine Quill: Lorraine reads the status update on her phone between a vendor meeting and the county commissioners' agenda review. `GET /me`
- 8:31 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:u3}/comments` "Thank you for writing that the delay is yours and the reason. I will note it in the contract file as a vendor-caused delay of about four weeks on text only, ..."

### Tue, Jun 8, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Answer log, delivered and answered receipts, and the first dispatch panel mock beside CAD's incident window"

### Wed, Jun 9, 2027

- 6:20 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "The cancel templates for fire and rescue are approved. The medical cancel I will not approve as drafted, because 'disregard' on a medical page can be read as..."

### Thu, Jun 10, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Changed to 'stand down, call cancelled by dispatch' on all four families and sent back to you before the conference, as you asked. The older wording stays in..."

### Fri, Jun 11, 2027

- 3:10 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Approved, all eight. I leave for the conference at five and will not look at this again until June 21."

### Mon, Jun 14, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`

### Tue, Jun 15, 2027

- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cancel key, the stand down templates, and a test that sends nothing unless the template list says it may"

### Wed, Jun 16, 2027

- 2:30 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "I shut the feed reader off at 3:05 pm on purpose. My phone buzzed at 3:06 and 3:07 and the banner was on Teodor's test screen at 3:07. That is inside R5, and..."

### Thu, Jun 17, 2027

- 3:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t8}`

### Mon, Jun 21, 2027

- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t7}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Responder app screens: alert, coming, cannot come, on scene, and the stored answer when there is no signal"

### Wed, Jun 23, 2027

- 3:15 PM Gerald Fitch: Gerald's close is over, and he reads the project status at 7 am Pacific on the way in. `GET /me`

### Thu, Jun 24, 2027

- 7:05 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:u3}/comments` "The deposit was paid in this fiscal year, so the other $148,800 is a commitment in FY28. I have it in the preliminary budget under Radio and Systems."

### Fri, Jun 25, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hosting alarms to Imani's phone, and the first night run of the engine against replayed incidents"

### Mon, Jun 28, 2027

- 7:35 AM Imani Boyd: `GET /me`
- 7:48 AM Imani Boyd: The carrier aggregator approves the text registration twelve business days after the resubmission. `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Approved this morning, twelve business days. Text is available to us from today and the first test message reached my own phone in six seconds."
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Tue, Jun 29, 2027

- 9:10 AM Colt Pfeiffer: `GET /me`
- 9:22 AM Colt Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "Installed the test build on six phones at the station Saturday. Three of them showed the alert on a locked screen, two buzzed once and stopped, and one never..."
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "Thank you, Colt. That is the risk showing up in a small test, which is what the pilot is for. Apple has not answered the critical alerts request, so for now ..."

### Thu, Jul 1, 2027

- 8:30 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "I am moving the pilot from July 2 to July 9. The text registration only cleared Monday and I will not put a crew on a build where I have seen three of six ph..."
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cancel key and stand-down messages (R8)"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Fri, Jul 2, 2027

- 6:25 AM Margo Vasquez: `GET /me`
- 6:41 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 6:48 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved. It is under the $5,000 line so Gerald does not need to see it first, but Lorraine will want it written up as change order one before you bill it."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Understood, Margo. I will hold the bill for change one until Lorraine sends an amendment number, and the work does not wait for it."
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cancel key, the pilot phone list for Colt's six and the settings page for each model"

### Mon, Jul 5, 2027

- 5:10 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "Printed the restart card and put it in a sleeve on the radio room wall under the gateway diagram. Step one is to look for the amber banner, step two is to re..."

### Wed, Jul 7, 2027

- 6:05 AM Walt Hargrove: `GET /me`
- 6:18 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Eastbrook has the app on 31 of 38 phones. the other 7 are flip phones and they get the text. dont send anything real until i tell my guys at the 6 pm drill t..."
- 6:50 PM Shauna Rivet: `GET /me`
- 7:10 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "First live one tonight, a vehicle fire on Route 17 at 7:18. Panel showed 9 alerted and 4 answered within two minutes, and Marcus did not have to key the radi..."
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Thank you, Shauna. Four of nine in two minutes is the number I will check against Dev's baseline, and the five who did not answer are listed on the answer lo..."

### Thu, Jul 8, 2027

- 8:20 AM Dev Sandoval: `GET /me`
- 8:41 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "First pilot incident counted by hand and from the answer log, and they agree: tone to first answer was 71 seconds against the 6.4 minute baseline. One incide..."
- 7:15 PM Anselm Dray: `GET /me` [S1:7]
- 7:34 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:u3}/comments` "At last night's meeting the Board asked Mr. Hargrove, Ms. Quill and Mr. Fitch to review how this Authority manages its contractors going forward, not only ho..." [S1:7]

### Fri, Jul 9, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 9:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t7}`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:u3}/comments` "Mr. Dray, I will add a Northwind dependency table to the next status update: each item with the date asked, the date promised and the date delivered, and the..."

### Tue, Jul 13, 2027

- 7:00 PM Dr. Priya Nambiar: `GET /me`
- 7:12 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items` "A medical alert put the patient's age and complaint on a locked screen"

### Wed, Jul 14, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Dr. Nambiar, you are right and the fault is mine. The engine builds the alert from the CAD incident's problem text when no template matches, and for medical ..."
- 1:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Medical alerts cut to determinant code and address, free text removed from every path, and the replay of last night's call to prove it"
- 7:50 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Seen the replay and the lock screen reads the code and the street. I want the free text gone for every call type, not only medical, and a written list of whi..."

### Thu, Jul 15, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A written list of the fields that may reach a personal phone, and a test that fails if one is added"
- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Margo, the allowlist is posted as change two at $3,600. It is the cost of a mistake I made, and I would rather you decide whether I bill it than have me abso..."

### Fri, Jul 16, 2027

- 6:30 AM Margo Vasquez: `GET /me`
- 6:44 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I talked to Teodor and Dr. Nambiar this morning. The fields list is what we should have asked for in February, so I am approving it, and I would like it to c..."
- 6:46 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Sun, Jul 18, 2027

- 6:40 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Signed the field list against protocol 4.2 as written, and I want it reviewed again in January or before any new call type is added. You may widen the pilot."

### Mon, Jul 19, 2027

- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Tue, Jul 20, 2027

- 9:10 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, July 20: four companies alerted, one incident closed, Northwind dependencies in a table" [S1:7]

### Wed, Jul 21, 2027

- 8:35 AM Lorraine Quill: `GET /me`
- 8:52 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Change orders one and two total $8,400 and are each under the delegated line, but section 9.3 of the services terms requires one written change order per cha..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Understood. Change one is the cancel key at $4,800 and change two is the allowlist at $3,600, and each will be its own line quoting A1."

### Thu, Jul 22, 2027

- 6:20 AM Walt Hargrove: `GET /me`
- 6:34 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "Chiefs met last night. 9 of the 14 have turned in their roster forms, Harlan Ridge and Pine Flat are the slow ones and I am driving to Pine Flat saturday wit..."

### Fri, Jul 23, 2027

- 7:15 AM Imani Boyd: `POST /t/{org}/docs` "gateway-envelope-before-patch-9-3.png"
- 7:16 AM Imani Boyd: `POST /t/{org}/docs/{doc:envbefore}/done?p={project:main}`
- 7:22 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "Screenshot of the gateway's event envelope as it is today, so we have the before when Northwind changes it again. I asked Brent twice for the release calenda..."

### Mon, Jul 26, 2027

- 6:12 AM Colt Pfeiffer: `GET /me`
- 6:27 AM Colt Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "Our company is live and 17 of 22 have answered a real one now. The five that never do are the ones whose phones sit in the truck at home where there is no si..."

### Wed, Jul 28, 2027

- 9:20 AM Dev Sandoval: `GET /me`
- 9:38 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "Twenty-three incidents since July 7 with a pilot company toned. Four of them had nobody en route within ten minutes, which is 17 percent against a baseline o..."

### Thu, Jul 29, 2027

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rosters for seven more agencies, the phone-type check on 212 numbers and the duplicates that came back"

### Tue, Aug 3, 2027

- 3:30 PM Brent Calloway: Brent emails Margo and Imani a revised module plan: no delivery before June 2028, and 'subject to interface dependencies on the Authority's side'. [S1:1]

### Wed, Aug 4, 2027

- 7:40 AM Imani Boyd: `GET /me` [S1:1]
- 7:55 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Brent's revised plan says June 2028 at the earliest and blames our side's interface dependencies. We have not owed Northwind a single dependency since Januar..." [S1:1]
- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk4}`

### Thu, Aug 5, 2027

- 8:00 AM Margo Vasquez: `GET /me`
- 8:12 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}` (workaround) A delegation up to $5,000 for ten days is a limit Margo carries in her head, so the whole decision-maker role is handed to Teodor and the dollar ceiling lives only in the calendar note..

### Mon, Aug 9, 2027

- 7:30 AM Gerald Fitch: `GET /me`

### Tue, Aug 10, 2027

- 12:41 AM 1NEON: Northwind installs patch 9.3 on the gateway at 11 pm. After 40 quiet minutes the amber banner shows on the dispatch screens and Imani's on-call phone goes off.
- 7:05 AM Imani Boyd: `GET /me`
- 7:12 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items` "Patch 9.3 changed the gateway feed overnight and phone alerts stopped for 3 hours 40 minutes"
- 8:00 AM Teodor Abramowicz: `GET /me`
- 8:12 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Floor log shows eleven incidents with no phone alert and every one of them was toned and answered by radio inside the usual time. That is the system doing wh..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Imani and I fixed the envelope at 2:50 am and nothing is lost going forward, but eleven phone alerts were not sent and I cannot replay them honestly after th..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A feed reader that accepts both the old and the new gateway envelope"

### Wed, Aug 11, 2027

- 8:02 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Margo gave me up to $5,000 while she is in the mountains and this is $4,200, so I am approving it. Lorraine, I know this is the one you will have questions a..."
- 8:03 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`
- 3:10 PM Brent Calloway: Brent emails Imani and Margo: the 9.3 change was in the July release notes under section 3.4 of the statement of work, and Northwind owes nothing for the outage. [S1:5]

### Thu, Aug 12, 2027

- 8:25 AM Lorraine Quill: `GET /me` [S1:5]
- 8:41 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Section 3.4 of the statement of work says interface revisions need thirty days' written notice to the Authority's designated contact, not release notes on a ..." [S1:5]
- 12:50 PM Hiroko Tanabe: `GET /me` [S1:5]
- 1:12 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I would suggest we send a short letter that reserves the Authority's rights under 3.4 and does not claim damages yet, because if the facts show the contact w..." [S1:5]
- 1:40 PM Anselm Dray: `GET /me`
- 7:35 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:u4}/comments` "The Board received the status as written and noted the overnight outage. Members asked that no one be told the module is coming until Northwind puts a date i..."

### Fri, Aug 13, 2027

- 7:05 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Sent Lorraine the designated-contact form from the contract file. It names Tomas Reyes, who retired in April, and the only message that ever reached his mail..."
- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 9:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p2}`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p1}`

### Tue, Aug 17, 2027

- 6:20 AM Walt Hargrove: `GET /me`
- 6:31 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "12 of 14 agencies have been alerted on a live call now. pine flat and harlan ridge are the last two and harlan ridge has a captian who wont stop saying his p..."

### Fri, Aug 20, 2027

- 8:00 AM Yusuf Haidari: Lakeshore Paging's letter reaches Imani by certified mail: six of the nine towers serving the Authority's area will be decommissioned October 31, and the other three on December 31.

### Mon, Aug 23, 2027

- 7:10 AM Margo Vasquez: `GET /me`
- 7:25 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}`
- 7:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore Paging's letter on which towers go dark and when"
- 7:50 AM Imani Boyd: `POST /t/{org}/docs` "lakeshore-tower-decommission-notice.pdf"
- 7:51 AM Imani Boyd: `POST /t/{org}/docs/{doc:towers}/done?p={project:main}`

### Tue, Aug 24, 2027

- 8:30 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:40 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Six weeks, 71 incidents counted by hand and from the answer log with the two sheets agreeing on 69. Median from tone to first en route is 3 minutes 40 second..."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo accepts phase one in writing" (workaround) A phase acceptance is a sign-off item closed by hand, with no typed signature and no link to the invoice it releases..

### Wed, Aug 25, 2027

- 6:35 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:so4}/comments` "I read Dev's sheet before I read your note, which is how I wanted to do it. Phase one is accepted, and I want the August 10 outage and the lock-screen incide..."
- 6:40 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}/items/{item:so4}`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`

### Thu, Aug 26, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:22 AM Pradeep Tathineni: Reading the agreement's schedule again, Pradeep sees that phase one is 30 percent and the draft says 25, which would shortchange the invoice by $9,300. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:p1}` (workaround) The invoice has no field for the buyer's PO number or the milestone it bills, so both go in the note and Lorraine matches them by eye..
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:coa}/issue`
- 3:05 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The letter reserving the Authority's rights under 3.4 went to Northwind's contracts office by overnight courier at noon, copying Brent and the Authority's fi..." [S1:5]

### Mon, Aug 30, 2027

- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t9}`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dispatch panel inside CAD's incident window: unit column, answer chips and the sort that keeps the unit still"

### Thu, Sep 2, 2027

- 3:40 PM Brent Calloway: Northwind answers the courier letter: it will re-issue the 9.3 notice 'as a courtesy' and says no cost arises, because the SOW lets it change interfaces for security reasons. [S1:5]

### Tue, Sep 7, 2027

- 8:10 AM Teodor Abramowicz: `GET /me`
- 8:30 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "I sat the panel next to the incident window on position 3 this morning. Marcus said it covers the unit list at the bottom when there are more than eleven uni..."
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "Understood, Teodor. I will put the panel in a strip on the right edge that never overlaps the unit list, and I will bring it to position 3 again on Thursday ..."

### Wed, Sep 8, 2027

- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Panel moved to the right-edge strip, tested with a 31-unit structure fire from the sample"

### Thu, Sep 9, 2027

- 7:30 AM Gerald Fitch: `GET /me`
- 7:36 AM Gerald Fitch: `GET /t/{org}/projects/{project:main}/contract`
- 7:45 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:u4}/comments` "Paid to date $37,200. Invoiced and open: $55,800 and $8,400, both with PO references. Changes so far are $12,600 against a ten percent limit of $18,600."
- 7:40 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:fr6}/comments` "The Board instructs that the six agencies served by the towers closing on October 31 be moved to the new alerting service before that date, and that Mr. Tath..."

### Fri, Sep 10, 2027

- 6:30 AM Walt Hargrove: `GET /me`
- 6:41 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:fr6}/comments` "Board meeting tonight and I told them what the Lakeshore letter means for the six agencies up the valley. They go dark Oct 31 and my chiefs want to know what..."
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the six tower-area agencies ahead of October 31, with voice calls and a second text route"
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Authority has no authority to pay for changes past $18,600 without the Board hearing them"

### Mon, Sep 13, 2027

- 7:20 AM Gerald Fitch: `GET /me`
- 7:31 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Change four is $11,400 and takes the contract from $186,000 to $210,000 with changes one to three, which is $24,000 over. There is $27,300 left in the interi..."

### Wed, Sep 15, 2027

- 12:40 PM Hiroko Tanabe: `GET /me`
- 1:05 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "The Board may amend its resolution at a special meeting on 24 hours' notice, and a not-to-exceed figure can rise if the minutes say why. I would suggest the ..."
- 1:30 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:r6}/comments` "On the monthly page: the counts are public records and the phone numbers behind them probably are not, so I would show the Board only counts. The answer log ..."
- 2:10 PM Shauna Rivet: `GET /me`
- 2:25 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:r3}/comments` "Swing shift had the panel on positions 1 to 3 for a week. Marcus and Dee like it and Joel does not, because the answer chips jump when two people answer at o..."

### Thu, Sep 16, 2027

- 9:05 AM Dev Sandoval: `GET /me`
- 9:22 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:r6}/comments` "Ninety days is enough for me. I review by call number, and anything I still need after that I can pull from CAD, which keeps its own copy for six years."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r3}/comments` "Thanks, Shauna. I will keep a person's chip in place once it appears and only add new ones at the end, and I will ask Joel to sit with it again Wednesday bef..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Answer log retention: numbers masked after 90 days, counts kept six years, and the page that shows the Board counts only"

### Tue, Sep 21, 2027

- 7:10 PM Dr. Priya Nambiar: `GET /me`
- 7:25 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:r8}/comments` "I read the stand-down text this afternoon. 'Disregard, alert sent in error' is acceptable for fire, but for a medical call it must not say whether the patien..."

### Wed, Sep 22, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r8}/comments` "Struck. The medical stand-down now reads 'Disregard the previous alert, return to normal duty' and nothing else, and I will stop there unless you tell me oth..."
- 2:10 PM Pradeep Tathineni: The county's warrant for change orders one and two comes in the mail to the Authority and Gerald forwards a scan. `POST /t/{org}/projects/{project:main}/invoices/{invoice:coa}/payments`
- 4:30 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items` "Swing shift walk-through of the panel, the cancel key and the stand-down wording"

### Thu, Sep 23, 2027

- 7:40 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk2}/comments` "Second carrier text route is registered in the Authority's name, 9 business days this time. I put both on the sender list so one block does not silence us."

### Fri, Sep 24, 2027

- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roster forms and phone-type checks for the six tower-area agencies, 142 responders, and two voice routes"

### Mon, Sep 27, 2027

- 6:00 AM 1NEON: `JOB overdue`

### Wed, Sep 29, 2027

- 2:10 AM 1NEON: At 2:10 am Wednesday the feed reader dies on a malformed event. Colt, on the restart list while Imani is in Tucson, runs the card in the radio room's sleeve, which has the replay flag on it.
- 5:45 AM Colt Pfeiffer: `GET /me`
- 5:55 AM Colt Pfeiffer: `POST /t/{org}/projects/{project:main}/items` "Restarting the alert service sent the last six hours of alerts again to everyone"
- 6:10 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "my whole district got 11 alerts at 2 am for calls that were over hours ago. 3 guys thought it was a real tone out and drove to the station. this cant happen ..."
- 8:30 AM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "The card was written by Pradeep and Imani and the sleeve says replay with no warning of what it does. Colt did what it said and I will not have a volunteer b..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Colt, you did exactly what the card said and the card was wrong. Teodor is right: the replay flag is mine and I wrote it for my own testing. I am removing it..."
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replay flag removed, restart command rewritten to resume from the last sent receipt, new card, and the 41-phone duplicate run replayed in test"
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk5}`

### Thu, Sep 30, 2027

- 3:15 PM Anselm Dray: `GET /me`
- 7:35 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "At this evening's special meeting the Board adopted Resolution 27-19, raising the not-to-exceed figure to $210,000 and naming changes one through four, with ..."

### Fri, Oct 1, 2027

- 6:25 AM Margo Vasquez: `GET /me`
- 6:38 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/approve-change`
- 6:45 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Approved under Resolution 27-19. Gerald, please tell Lorraine it is amendment A2, and Pradeep, please give me the rehearsal dates for each chief by Monday."
- 7:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}`

### Mon, Oct 4, 2027

- 7:30 AM Imani Boyd: `GET /me`
- 9:05 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Back from Tucson. 1. I read the new card with Colt on the phone and it does one thing, restart, and says so. 2. I took the old card out of the sleeve and the..."

### Tue, Oct 5, 2027

- 8:35 AM Lorraine Quill: `GET /me`
- 8:58 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "PO amendment 27-0415-A2 is issued for $15,600, covering change order 3 at $4,200 and change order 4 at $11,400, with Resolution 27-19 attached. The A2 text s..."

### Wed, Oct 6, 2027

- 6:30 AM Walt Hargrove: `GET /me`
- 6:41 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Chiefs agreed the rehearsals: Pine Flat Tuesday, Harlan Ridge Wednesday at 7 pm at the station, the rest by Friday. I told them every responder has to answer..."

### Thu, Oct 7, 2027

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second text carrier, voice retry on a different route, and the cutover checklist for each of the six agencies"

### Fri, Oct 8, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, October 8: resolution passed, six agencies being moved first, towers close October 31"

### Tue, Oct 12, 2027

- 5:45 AM Colt Pfeiffer: `GET /me`
- 5:55 AM Colt Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Rehearsal last night. 21 of 22 answered the test call. The one who did not is Gil, whose phone is a flip phone he leaves in a work truck, so we put him on th..."

### Wed, Oct 13, 2027

- 2:20 PM Teodor Abramowicz: `GET /me`
- 2:34 PM Teodor Abramowicz: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "Watched the panel on live calls for four hours with Shauna. It does what the requirement said and it did not slow a call by a second. I do not love that it t..."
- 2:50 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "Joel ran it all evening and the chips stayed put. Dee's bigger unit number is in. One thing: if two people answer on the same second the second chip sometime..."
- 5:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms3}`

### Thu, Oct 14, 2027

- 6:30 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:m4}/comments` "The Board received the first monthly measures page last evening. Members were pleased to see a figure for time to first responder, but asked what share of al..." [S1:6]

### Mon, Oct 18, 2027

- 8:10 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m4}/comments` "Confirmed receipt is 91 percent for the 14 agencies as a whole, counting delivered on push and read on text, and 74 percent for the six tower-area agencies, ..."

### Tue, Oct 19, 2027

- 6:45 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Pine Flat, Harlan Ridge and Eastbrook are cut over on the new service as primary. the other three are done tomorrow and then my guys can sleep."

### Fri, Oct 22, 2027

- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo accepts phase two in writing" (workaround) A phase acceptance is a sign-off item closed by hand, with no typed signature and no link to the invoice it releases..

### Mon, Oct 25, 2027

- 6:30 AM Margo Vasquez: `GET /me`
- 6:44 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:so5}/comments` "Teodor and Shauna both told me on Friday that the floor is better, which is rare. Accepted, and the panel's late chip can wait for phase three."
- 6:46 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}/items/{item:so5}`
- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t9}`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cob}/issue`

### Tue, Oct 26, 2027

- 8:15 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Oct 29, 2027

- 7:35 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rk2}/comments` "Both carrier routes are green and I sent a test to all 142 tower-area numbers at lunch. Three bounced and I have called the three owners. I will be on call S..."

### Mon, Nov 1, 2027

- 6:20 AM Walt Hargrove: `GET /me`
- 6:33 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "towers went dark at midnight. 3 calls in the valley overnight, a chimney fire and two medicals, and 41 of 44 answered on the new alert. nobody had a pager th..."

### Wed, Nov 3, 2027

- 11:10 AM Yusuf Haidari: Yusuf phones Imani, then mails a letter: Lakeshore will keep the other three towers on air through March 31, 2028 at $3,400 a month if the Authority signs by November 30.

### Thu, Nov 4, 2027

- 8:40 AM Lorraine Quill: `GET /me`
- 9:02 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:fr6}/comments` "Three months at $3,400 is $10,200, below the $25,000 line in the county's thresholds, so this is the Authority's own purchase from Lakeshore and does not com..."

### Mon, Nov 8, 2027

- 7:05 AM Gerald Fitch: `GET /me`
- 7:12 AM Gerald Fitch: `POST /t/{org}/projects/{project:main}/items/{item:u5}/comments` "Paid on the contract: $101,400. Open: $46,500 and $15,600, both inside terms. Changes total $24,000 and the final fixed-price payment is $46,500, so the ceil..."

### Tue, Nov 9, 2027

- 2:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "October counts for the Board packet, counts only and no phone numbers"
- 2:30 PM Brent Calloway: Northwind sends the Authority its change request 14: $1.4 million and nine more months for the alerting module, citing 'clarified requirements', with no list of which requirements. [S1:3]

### Wed, Nov 10, 2027

- 7:50 AM Dev Sandoval: `POST /t/{org}/docs` "october-answer-log-full-export.csv"
- 7:51 AM Dev Sandoval: `POST /t/{org}/docs/{doc:octwrong}/done?p={project:main}`
- 12:00 PM Hiroko Tanabe: `GET /me` [S1:3]
- 12:22 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Change request 14 asks the Authority to pay more for a module that is already more than a year late, and it does not identify a single requirement that chang..." [S1:3]
- 1:00 PM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:fr7}/comments` "The file Dev uploaded this morning appears to be the full answer log, and I believe it carries responders' personal phone numbers. Could it come down today, ..."
- 1:20 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:octwrong}/download?p={project:main}`
- 1:31 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:octwrong}?p={project:main}`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fr7}/comments` "Deleted at 1:31. It had 1,894 rows with 142 tower-area numbers in the unmasked column, and I opened it once, to check, which the audit log shows. Dev, please..."
- 4:15 PM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:fr7}/comments` "My mistake, the two files sit next to each other in my folder and I took the wrong one. The counts file is the one ending in counts-only and I have checked i..."
- 4:20 PM Dev Sandoval: `POST /t/{org}/docs` "october-counts-only-by-agency.csv"
- 4:21 PM Dev Sandoval: `POST /t/{org}/docs/{doc:octcounts}/done?p={project:main}`

### Sun, Nov 14, 2027

- 5:50 PM Anselm Dray: `GET /me` [S1:3]
- 6:12 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "The Board will consider Northwind's change request 14 on November 18. I observe that the Authority has now committed more than $200,000 of its own money to d..." [S1:3]

### Mon, Nov 15, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 9:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}`
- 6:10 PM Dr. Priya Nambiar: `GET /me`
- 6:25 PM Dr. Priya Nambiar: `POST /t/{org}/projects/{project:main}/items/{item:r7}/comments` "The unit status I asked for lives on the ambulance tablets, and the county's tablet management will not let them reach any service outside the county. I am n..."

### Tue, Nov 16, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ambulance tablets cannot reach the alerting service under the county's device rules"

### Thu, Nov 18, 2027

- 7:05 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:ms4}/comments` "At last evening's meeting the Board directed that eleven agencies retire their pagers on December 31, that the three agencies in the valley's dead zone keep ..."

### Fri, Nov 19, 2027

- 6:30 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:ms4}/comments` "Harlan Ridge, Pine Flat and Cold Spring keep the pagers to March. i told the board i wont sign off on an agency going to phone only if even one of its guys h..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo signs the pager retirement decision in writing" (workaround) The decision about which agencies retire which service is a sign-off item closed by hand, with no typed signature and no per-agency list..

### Mon, Nov 22, 2027

- 6:00 AM Margo Vasquez: `GET /me`
- 6:12 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:so6}/comments` "I am signing the Board's decision as written, with Walt's condition that nothing retires for an agency until its chief confirms every responder has answered ..."
- 6:14 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}/items/{item:so6}`
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Remove the ambulance unit status (R7) from phase three and credit its share of the price"

### Tue, Nov 23, 2027

- 6:22 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:chg5}/approve-change`
- 8:05 AM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:chg5}/comments` "I have issued PO amendment 27-0415-A3 reducing the order by $9,000 so the final invoice and the PO agree. Please quote A3 on the credit line."

### Mon, Nov 29, 2027

- 8:00 AM 1NEON: `JOB overdue`

### Tue, Nov 30, 2027

- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Thu, Dec 2, 2027

- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cob}/payments`

### Fri, Dec 3, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t10}`

### Mon, Dec 6, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:30 AM Dev Sandoval: `GET /me`
- 9:48 AM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "November is in. Nobody en route inside ten minutes was 4.6 percent over 98 incidents, down from 7.3 in March, short of the 3 percent target. Eight of the nin..."
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Wed, Dec 8, 2027

- 2:00 PM Shauna Rivet: `GET /me`
- 2:14 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items/{item:m3}/comments` "Did the stopwatch again on 30 calls this week. 17 seconds on average with Marcus on position 2, 21 with Joel who still reads the panel last. Better than 52, ..."

### Thu, Dec 9, 2027

- 7:00 PM Anselm Dray: `GET /me` [S1:6]
- 7:20 PM Anselm Dray: `POST /t/{org}/projects/{project:main}/items/{item:u5}/comments` "The Board has now seen the four measures against their baselines, two of them short of target, and finds that is how the matter should be reported. I ask tha..." [S1:6]

### Fri, Dec 10, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo accepts phase three as delivered, and says what was not" (workaround) A phase acceptance is a sign-off item closed by hand, with no typed signature and no list of what was not delivered..

### Mon, Dec 13, 2027

- 7:10 AM Margo Vasquez: `GET /me`
- 7:26 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/items/{item:so7}/comments` "I have read what was not delivered twice and I accept it with the two measures that missed. I would rather sign a page that says 17 seconds than one that rou..."
- 7:28 AM Margo Vasquez: `PATCH /t/{org}/projects/{project:main}/items/{item:so7}`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier sender registrations, the Apple developer account and the hosting renewal dates are on one page and Imani holds each owner login"
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Imani restarts, replays a missed incident and reads the heartbeat alone, without me on the phone"
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eleven chiefs have signed that every responder in their agency answered a test alert"
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The retention rule, the masking job and the open-items list are read and agreed by Hiroko and Dev"

### Tue, Dec 14, 2027

- 8:10 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What to do when the banner is amber, a carrier blocks a text, a roster is late or a new call type is added"
- 3:30 PM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "Ran the card myself with Pradeep silent on the line. 1. I restarted once. 2. I replayed Sunday's 2:14 incident to the test list from the timestamp. 3. I read..."

### Wed, Dec 15, 2027

- 2:50 PM Shauna Rivet: `POST /t/{org}/projects/{project:main}/items` "Both floors run the cancel key and a missed-answer follow-up with no one from neon1 in the room"

### Thu, Dec 16, 2027

- 6:45 AM Walt Hargrove: `GET /me`
- 6:58 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "all 11 chiefs have signed the sheet saying every guy answered a test. harlan ridge pine flat and cold spring did not sign and wont till march and thats fine."
- 11:20 AM Hiroko Tanabe: `GET /me`
- 11:40 AM Hiroko Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "I have read the retention rule and the open-items list and I think both are accurate. I would add one line to the list saying that Northwind's module, if it ..."
- 12:30 PM Dev Sandoval: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "Masking runs at 2 am and I checked the first batch: 1,610 numbers masked, and the counts behind the Board's page did not change by one."

### Fri, Dec 17, 2027

- 8:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 8:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 8:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 8:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 9:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd1}`
- 9:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd2}`
- 9:48 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd3}`
- 9:52 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:54 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd4}`
- 9:56 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd5}`
- 10:00 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd6}`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:hd5}/comments` "Cancelled, not done: the pagers are not retired. Eleven agencies leave on December 31 and Harlan Ridge, Pine Flat and Cold Spring keep theirs to March 31, so..."
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:hd6}/comments` "Cancelled for now: my access stays through the free fix period and the March decision, and Margo can remove it from Members any day she chooses."

### Mon, Dec 20, 2027

- 7:20 AM Margo Vasquez: `GET /me`
- 7:41 AM Margo Vasquez: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:6]
- 9:00 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` (workaround) The suggested final invoice only knows the fixed price and the approved decision, so the changes already billed and the credit have to be reconciled by hand in the lines and the note..
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Tue, Dec 21, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Dec 22, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes through January 31, then hourly; the March 31 pager decision comes back here"

### Fri, Dec 31, 2027

- 12:00 AM Yusuf Haidari: Lakeshore's pager network for eleven agencies ends at midnight, as the letter of February said it would. The three dead-zone towers stay on air under the extension.

### Mon, Jan 3, 2028

- 6:25 AM Walt Hargrove: `GET /me`
- 6:40 AM Walt Hargrove: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "first working week with no pagers for 11 agencies and 9 calls. but eastbrook form came in late for january and 6 of my guys didnt get the sat night call. one..."
- 9:10 AM Imani Boyd: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "1. The roster page imported at midnight on the 1st with Eastbrook's old form because the new one was not in until the 2nd. 2. I added the six by hand Sunday ..."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "That one is mine to fix and free, Walt. The roster page will list every agency without a form on the 28th, in red, to Imani and to the chief by name, and I w..."

### Tue, Jan 4, 2028

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roster page lists agencies with no form on the 28th, mails Imani and the chief, and the Eastbrook January import replayed"

### Fri, Jan 7, 2028

- 12:20 PM Lorraine Quill: `GET /me`
- 12:40 PM Lorraine Quill: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The county's year-end warrant run released the $37,500 on the final invoice, number 120511, and Gerald will confirm it hit the Authority's ledger on Monday."

### Mon, Jan 10, 2028

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Jan 11, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked and what I would do differently"

### Wed, Jan 12, 2028

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
