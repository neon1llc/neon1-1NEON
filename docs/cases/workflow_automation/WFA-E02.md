# WFA-E02: Fourteen grantee updates move from a chair's inbox to one shared page

Larkmoor Arts Fund (Six volunteers on the committee, 14 open grants), workflow automation, simple, core workflow, 2027-03-02 to 2027-05-15.

A volunteer arts fund collects grantee updates by email and retypes them into a 2014 database nobody else can open. The chair signs up for a free account and runs the March round on one shared page with the treasurer and the designer. Three seats, ten files, no reminders to grantees, and a quiet April all push back. In May she asks neon1 to build the form and reminders the free page cannot.

Replay: 150 events, 142 calls. 127 native, 5 workaround, 12 gap, 6 outside 1NEON. 0 access events missing.

Access records: 3. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Nell Okafor, Chair | admin | sponsor, decision_maker | Teaches middle-school art, so signs in at lunch around 12:10, on weekday evenings after 7:30, or on Saturday mornings. Writes whole sentences with counts. Spring break is March 29 to April 2. |
| Tomas Brandvold, Treasurer | editor | stakeholder | Retired credit-union examiner. Home desktop on Tuesday and Thursday mornings from 8 to 10. Short blunt lines with check numbers. In Mesa, Arizona from April 12 to 26. |
| Priya Menon, Grants coordinator and web volunteer | editor | tech_contact | Freelance designer who works on her phone on Monday and Wednesday evenings after 8. Keeps the public Funded Projects page by hand. Away March 22 to 26. |
| Calvin Hale, Built the 2014 directory | outside 1NEON | records | Lives in Minneapolis, answers email on weekends and about a week late. |
| Imelda Fox, Documentary grantee | outside 1NEON | records | Edits in Duluth, writes at night, sends video only as a link. |
| Gus Lindahl, Fennimore Community Players director | outside 1NEON | records | Directs rehearsals most evenings from 7:30, writes on his lunch break or just before, prefers a phone call to a form. |
| Dorothea Pike, Board chair | outside 1NEON | decision_maker | Retired school principal. Reads a printed copy before each board meeting and answers email between lessons she still tutors. |
| Pradeep Tathineni | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. Says plainly what a limit is and what the ways around it cost. |

## Sources

- **S1** [Claribase, case study](https://claribase.com/using-airtable-to-simplify-non-profit-grant-management/) (small)
  1. "private family foundation behind the Moving Image Fund (MIF) that supports new film and video work"
  2. "Their grants database was tied to an old directory designed by and housed on an older infrastructure"
  3. "With no integrations or workflows in place, managing the existing database while adding new contacts also posed issues."
  4. "give our applicants an opportunity to share updates to their grant information with us more easily."
  5. "Before using Airtable, LEF Foundation was mired in manual data entry and management across operations."
  6. "Claribase first worked with the LEF Foundation to understand their current processes, the bottlenecks"
  7. "design Airtable workflow automation to reduce manual processes such as email correspondence"
  8. "the team had more oversight into incoming information, changes, updates on the back-end"
  9. "Our goals were to streamline the data entry and management process for our grants database"
  10. "Overall, the team saved 5-7 hours in the workday through the solution."

## Log

### Tue, Mar 2, 2027

- 12:09 PM Nell Okafor: Larkmoor began as one family's giving and now runs on six volunteers. Nell, the chair, signs up at her classroom desk while the eighth graders are at lunch. `POST /auth/signup` "Nell Okafor" [S1:1]
- 12:17 PM Nell Okafor: `GET /me`
- 12:26 PM Nell Okafor: She spent last weekend retyping eleven emailed updates into a database she can't open from home. The project's whole point is that she won't again. `POST /t/{org}/projects` "Grantee updates, spring 2027" [S1:9]
- 7:12 PM Pradeep Tathineni: Pradeep reads the sign-up notice after dinner and answers in chat. `POST /t/{org}/chat` "Welcome, Nell. Fourteen grants and a March 31 date is a good first project for this. The account holds three people, ten files, and fifty open items. When on..."
- 7:46 PM Nell Okafor: Home after dinner and a stack of sketchbooks to grade, Nell reopens the page she started at lunch. `GET /me`
- 7:49 PM Nell Okafor: `GET /t/{org}/projects/{project:main}`
- 7:58 PM Nell Okafor: The template left a list of questions. She ignores them and types how the round will run, so the other two read it before they read anything else. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Grantee updates, spring 2027: read me first Fourteen grants from the spring and fall 2026 rounds owe us a mid-grant update by Wednesday, March 31. Until now ..." **(gap)** not recorded: page.updated.
- 8:22 PM Nell Okafor: Tomas and Priya are the two who touch the money and the website. She confirms the invitation with an emailed code, since she hasn't set up a passkey. `POST /t/{org}/members/invite`
- 8:37 PM Nell Okafor: `POST /t/{org}/docs` "open-grants-2026.xlsx"
- 8:37 PM Nell Okafor: `POST /t/{org}/docs/{doc:list}/done?p={project:main}`
- 8:46 PM Nell Okafor: `POST /t/{org}/docs` "update-form-2026.docx"
- 8:46 PM Nell Okafor: `POST /t/{org}/docs/{doc:form}/done?p={project:main}`
- 8:53 PM Nell Okafor: The last export of the 2014 directory is a CSV Calvin emailed Priya in February. It goes up beside the form so nobody asks for it twice. `POST /t/{org}/docs` "directory-export-feb.csv" [S1:2]
- 8:53 PM Nell Okafor: `POST /t/{org}/docs/{doc:dir}/done?p={project:main}`
- 9:05 PM Nell Okafor: She timed herself last weekend: 35 minutes to turn one emailed update into a directory record. That becomes the number the page has to beat. `PATCH /t/{org}/projects/{project:main}/items/{item:mins}` [S1:5]

### Thu, Mar 4, 2027

- 8:11 AM Tomas Brandvold: Tomas opens the invitation at his desk with the Thursday coffee group still an hour off. `GET /me`
- 8:26 AM Tomas Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:mins}/comments` "Count mine too. Matching each update to a check in my sheet runs me about 40 minutes a month, and nobody sees it."
- 8:44 AM Tomas Brandvold: He adds the one piece of the process only he knows, how a grant is paid, and keeps it to what a board member could read in a minute. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Grantee updates, spring 2027: read me first Fourteen grants from the spring and fall 2026 rounds owe us a mid-grant update by Wednesday, March 31. Until now ..." **(gap)** not recorded: page.updated.

### Sat, Mar 6, 2027

- 9:02 AM Nell Okafor: Saturday is her quiet morning: coffee, the list of fourteen grants, and nobody asking for anything. `GET /me`
- 9:14 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Lindahl: Our Town outdoors, Fennimore Players ($2,400, spring)" [S1:5]
- 9:17 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Eide: woodturning Saturdays in the hardware loft ($1,800, spring)"
- 9:21 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Aubert: youth fiddle camp scholarships ($2,000, spring)"
- 9:26 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Olsen: six replacement horns, Kickapoo Valley Brass ($3,000, spring)"
- 9:28 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Spend statement for Olsen"
- 9:32 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Haddad: Kitchens of the Ridge portraits and library show ($2,200, spring)"
- 9:36 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Moreno: after-school mariachi instruments ($1,600, spring)"
- 9:44 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Fox: Driftless Hours documentary ($2,900, fall)"
- 9:51 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Zhao: grain elevator mural, Elevator Street ($3,500, fall)"
- 9:59 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Keene: Salt Creek Letters chapbook ($900, fall)"
- 10:03 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Whitcomb: community letterpress studio ($2,750, fall)"
- 10:07 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Mokoena: Valley Moves seated dance for seniors ($1,500, fall)"
- 10:12 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Hallberg: welded trailhead sculpture ($2,600, fall)"
- 10:16 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Abernathy: picture-book workshops at the library ($1,250, fall)"
- 10:20 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Villanueva: low-power radio studio build ($2,100, fall)"
- 10:29 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Mid-grant updates due"
- 10:32 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Board reads the updates"
- 10:41 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Who can still log into the 2014 directory?" [S1:2]
- 10:46 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Gus's auditorium may not be free in June"
- 10:58 AM Nell Okafor: The first lane waits for an option to approve. She is buying nothing, so she moves the page to Execute and types why. `POST /t/{org}/projects/{project:main}/move` (workaround) Core's first lane waits on an approved option, which a fund running its own work never has, so she types a reason to leave it..

### Sun, Mar 7, 2027

- 10:40 PM Imelda Fox: Imelda sends her update at 10:40 on Sunday night as five emails: the form, two stills, the budget page, a correction, and a Vimeo link for the rough cut. [S1:4]

### Mon, Mar 8, 2027

- 12:08 PM Nell Okafor: Monday lunch at her desk, with Imelda's five emails from the night before. `GET /me`
- 12:19 PM Nell Okafor: The rough cut is an 88 MB .mov clip. She tries to attach it anyway, since the grant exists to make that film. `POST /t/{org}/docs` "fox-roughcut-v3.mov" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 12:24 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:fox}/comments` "Rough cut stays on Vimeo. This account won't take video, so I'm pasting her link into the item and leaving the file where it is." (workaround) The link to the film lives in a comment and the item body, not in a field a report could list..
- 12:31 PM Nell Okafor: `POST /t/{org}/docs` "fox-update-form.pdf"
- 12:31 PM Nell Okafor: `POST /t/{org}/docs/{doc:fox}/done?p={project:main}`
- 12:44 PM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:fox}` "Update came Sunday night as five emails. The sound mix finished in February, and two of four festival entries are sent, one fee waived. $1,140 of the $2,900 ..." [S1:5]
- 8:12 PM Priya Menon: Priya opens the invitation on her phone Monday night after her last client call. `GET /me`
- 8:27 PM Priya Menon: `POST /t/{org}/projects/{project:main}/items/{item:login}/comments` "Calvin's login is the only way in, and all I have is the CSV he sent in February. Nothing talks to anything: the form goes to Nell's email, payments are Toma..." [S1:3]

### Wed, Mar 10, 2027

- 12:14 PM Nell Okafor: Wen texted six photos of the south wall Tuesday night. Nell has them on her phone and opens the page at lunch. `GET /me`
- 12:19 PM Nell Okafor: `POST /t/{org}/docs` "zhao-elevator-wall-progress.heic"
- 12:19 PM Nell Okafor: `POST /t/{org}/docs/{doc:zhao}/done?p={project:main}`
- 12:27 PM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:zhao}` "Update and six progress photos came Tuesday night. The south wall is painted to the top row and the north half starts in April. One photo is in Files; the ot..."
- 12:31 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:zhao}/comments` "Photos are in. Wen says the lift invoice and the paint receipts are in a shoebox, so her statement waits for the weekend."

### Sat, Mar 13, 2027

- 9:11 AM Nell Okafor: Saturday morning, four emailed updates since Wednesday and a mug going cold. `GET /me`
- 9:18 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:keene}` "Update by email Friday: 200 copies printed, 40 sold at the library reading, and the archive copy is in the mail to the fund." [S1:5]
- 9:26 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:mokoena}` "Fourteen regulars, 11 on an average Tuesday. The class moved to the senior center's bigger room in January. No money questions."
- 9:31 AM Nell Okafor: `POST /t/{org}/docs` "whitcomb-creamery-room.jpg"
- 9:31 AM Nell Okafor: `POST /t/{org}/docs/{doc:whit}/done?p={project:main}`
- 9:38 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:whitcomb}` "Two Vandercook presses are in and level. The type cabinets arrive in April. The photo of the room is in Files."
- 9:47 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:haddad}` "The show hangs May 3 at the Lanesboro library. Ten kitchens are shot and six are printed. Noor needs two more weekends for the last four."

### Sun, Mar 14, 2027

- 4:30 PM Calvin Hale: Calvin answers Priya's email from the week before: he'll re-export over Easter but won't give out the login, because that old server also hosts a client's store. [S1:2]

### Tue, Mar 16, 2027

- 8:20 AM Tomas Brandvold: Tuesday morning at the desktop. Nell's note said four updates went in on Saturday. `GET /me`
- 8:22 AM Tomas Brandvold: `GET /t/{org}/activity` [S1:8]
- 8:25 AM Tomas Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:due}/comments` "The activity list shows who changed what and when. I saw Saturday's four updates go in without asking Nell. The old sheet never gave me that." [S1:8]

### Wed, Mar 17, 2027

- 6:47 PM Gus Lindahl: Gus emails from the school parking lot before rehearsal: the auditorium will be repainted all June, but he has found a field and a $600 tent for August 12 to 14. [S1:4]
- 8:02 PM Nell Okafor: Wednesday night, a little after her own dinner. Gus's email is the first change anyone has asked for on a grant. `GET /me`
- 8:09 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Lindahl: Our Town moves to August 12 to 14, with a $600 tent"
- 8:21 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:gus}/comments` "Tomas, this is our first change on a grant. It adds no money, but it moves the date by two months. Can you read it before Thursday lunch?"

### Thu, Mar 18, 2027

- 8:19 AM Tomas Brandvold: `GET /me`
- 8:31 AM Tomas Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:gus}/comments` "Money stays inside the award, so fine by me. Dorothea chairs and should say yes before we do."
- 12:12 PM Nell Okafor: Thursday lunch. Both answers are in, and the change has to be signed off by someone before it counts. `GET /me`
- 12:19 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:gus}/approve-change` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 12:27 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:gus}/comments` "I can't put initials on this one, so here it is in words. Tomas said yes this morning, and Dorothea said yes by email at 11:30. Priya wasn't asked." (workaround) The approval lives in a comment, not on the change..
- 12:36 PM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:venue}`

### Sat, Mar 20, 2027

- 9:05 AM Nell Okafor: A Saturday with four late-week emails and Olsen's spend statement. `GET /me`
- 9:12 AM Nell Okafor: `POST /t/{org}/docs` "olsen-spend-statement.pdf"
- 9:12 AM Nell Okafor: `POST /t/{org}/docs/{doc:olsen}/done?p={project:main}`
- 9:20 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:olsen}` "Update by email Thursday. Six used horns from the district sale: three trumpets, two trombones, and a baritone, all played at the February concert. Statement..."
- 9:23 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:olsenst}` "Receipts total $2,967.40 against the $3,000 grant. $32.60 is left in the line."
- 9:31 AM Nell Okafor: `POST /t/{org}/docs` "hallberg-test-panels.jpg"
- 9:31 AM Nell Okafor: `POST /t/{org}/docs/{doc:hall}/done?p={project:main}`
- 9:36 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:hallberg}` "Four test panels have been welded and left outside since January. Pete wants the rust finish on all four and sent photos. Install is planned for the first we..."
- 9:44 AM Nell Okafor: `POST /t/{org}/docs` "aubert-camp-roster.xlsx"
- 9:44 AM Nell Okafor: `POST /t/{org}/docs/{doc:aubert}/done?p={project:main}`
- 9:50 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:aubert}` "Twelve scholarships, ages 9 to 16. The roster in Files has first names and ages only. Three thank-you lines came pasted into the email. Camp is June 21 to 25."
- 9:58 AM Nell Okafor: `POST /t/{org}/docs` "abernathy-signin-counts.pdf"
- 9:58 AM Nell Okafor: `POST /t/{org}/docs/{doc:aber}/done?p={project:main}`
- 10:04 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:abernathy}` "Four Saturdays, 31 children in all, eight on an average day. Joy wants two more in the fall and says so in her update."

### Sat, Mar 27, 2027

- 9:08 AM Nell Okafor: Easter weekend. She sits down Saturday morning with Gus's voicemail from Friday and a cup of coffee. `GET /me`
- 9:15 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:lindahl}` "Gus called Friday and I typed it Saturday. Rehearsals since January, 22 in the cast, royalties paid in full. The June dates are gone and the August move is i..." [S1:5]
- 9:24 AM Nell Okafor: Cesar's photos arrive as one PDF. The account already holds ten files. `POST /t/{org}/docs` "villanueva-studio-rack.pdf" **(gap)** expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tech, and we'll make room once we're working together..
- 9:31 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:villanueva}/comments` "Files is full at ten. Cesar's photos stay in my email and I'm pasting his build notes here instead. I won't delete anyone's budget to make room." (workaround) Proof lives in the chair's email, outside the page the board reads..
- 9:38 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:villanueva}` "Update by email Thursday. Console, mixer, and a four-input rack are wired and tested. The first test broadcast aired March 6. Photos of the rack are in Nell'..."

### Mon, Mar 29, 2027

- 8:10 PM Priya Menon: Monday night, after Priya's last client call and the day before the March 31 deadline stops being theoretical. `GET /me`
- 8:22 PM Priya Menon: She adds what the public page needs from this one, so the cards stop depending on a login she doesn't have. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Grantee updates, spring 2027: read me first Fourteen grants from the spring and fall 2026 rounds owe us a mid-grant update by Wednesday, March 31. Until now ..." **(gap)** not recorded: page.updated.
- 8:30 PM Priya Menon: `POST /t/{org}/projects/{project:main}/items` "Rebuild the cards on the Funded Projects page"
- 8:34 PM Priya Menon: `POST /t/{org}/projects/{project:main}/items/{item:public}/comments` "Cards for all fourteen fit one page if each stays near sixty words. I'll start from whatever is marked done on April 8."

### Wed, Mar 31, 2027

- 9:44 AM Nell Okafor: Wednesday of spring break, due date for every grant. She opens the page at breakfast. `GET /me`
- 9:52 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:eide}`
- 10:03 AM Nell Okafor: Three are still missing. She emails Dale for the weekend, texts Elias's sister, and leaves a message at the hardware loft. Nothing in the account can send a reminder to someone outside it. **(gap)** Send a reminder from an item's due date to the person it names, even outside the account, and show who was reminded and when..

### Fri, Apr 2, 2027

- 9:50 AM Nell Okafor: Friday of spring break. Wen's statement finally arrives, a phone scan of the shoebox. `GET /me`
- 10:04 AM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:zhao}` "Wen's statement arrived April 2 as a phone scan of the shoebox. Paint and primer $1,486.20, lift rental $1,290.00, brushes and tape $214.35: $2,990.55 of the..."

### Sat, Apr 3, 2027

- 9:20 AM Nell Okafor: `GET /me`
- 9:31 AM Nell Okafor: Carmen forwarded Elias's voicemail Friday night. Nell types what he said, the way she used to type everything. `PATCH /t/{org}/projects/{project:main}/items/{item:moreno}` "22 students, two guitarrón players added in February, stipends paid for February and March. He'd like a second grant for strings." [S1:5]

### Wed, Apr 7, 2027

- 7:40 PM Nell Okafor: The night before the board meets. She wants one page she can print for six people. `GET /me`
- 7:47 PM Nell Okafor: She writes the board a summary at the bottom of the page, with the two decisions she needs from them and the typing numbers. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Grantee updates, spring 2027: read me first Fourteen grants from the spring and fall 2026 rounds owe us a mid-grant update by Wednesday, March 31. Until now ..." **(gap)** not recorded: page.updated.
- 7:58 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items` "Thirteen of fourteen updates are in, one is missing"
- 8:11 PM Nell Okafor: Dorothea chairs the board and would read the page from home, but the account holds three people and all three seats are in use. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..
- 8:19 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:boardm}/comments` "Dorothea can't have a seat because we're at three. I'm printing the page tonight for all six of you, and the activity list stays with me." (workaround) The board reads a printout, so what it reads is already out of date when someone edits the page..

### Thu, Apr 8, 2027

- 8:36 AM Tomas Brandvold: `GET /me`
- 8:41 AM Tomas Brandvold: He and his wife leave for Mesa on Monday and he'd rather the calendar said so than Nell finding out when she needs a signature. `POST /t/{org}/events` "Tomas away in Mesa"
- 8:48 AM Tomas Brandvold: He wants each grant's checks listed beside its update: amount, check number, and the day it cleared. His own sheet does that and nothing here does. **(gap)** Let a free account list money paid out against an item, with amount, check number, and date cleared: POST /t/{org}/projects/{pid}/invoices.
- 6:34 PM Dorothea Pike: Six members read the printed page in the library annex. Gus's move passes 5 to 0, Dale's check waits 30 days, and Dorothea asks for an easier way to hear from grantees.

### Fri, Apr 9, 2027

- 12:10 PM Nell Okafor: Friday lunch, the morning after the meeting. `GET /me`
- 12:12 PM Nell Okafor: `GET /t/{org}/projects/{project:main}`
- 12:18 PM Nell Okafor: The template's handoff step is the closest thing to what the board did Thursday night, so she renames it to say so. `PATCH /t/{org}/projects/{project:main}/items/{item:docs}` "Board shown the page and how to find a grant"
- 12:24 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:docs}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 12:33 PM Nell Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:mins}`
- 12:41 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mins}/comments` "March used to eat two weekends. This round was three Saturday mornings and a few lunches, which I'd call five to seven hours a week back for the six weeks it..." [S1:10]
- 12:47 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 16, 2027

- 2:05 PM 1NEON: Seven days with no changes on the account. Tomas is in Arizona, Priya's cards went up outside 1NEON, and Nell is in concert week. `JOB quiet`

### Sun, Apr 25, 2027

- 8:28 PM Nell Okafor: The spring concert weekend is over. The account's check-in email sat under 200 others. `GET /me`
- 8:31 PM Nell Okafor: `GET /t/{org}/projects/{project:main}`
- 8:46 PM Nell Okafor: Dorothea's ask at the board meeting is still on her mind: grantees should be able to tell the fund things themselves. `POST /t/{org}/projects/{project:main}/items` "A form grantees fill in themselves, and reminders nobody has to remember" [S1:4]
- 9:03 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "March worked because I had spring break and a free Saturday. In the fall round I'll have neither, and I can't ask Tomas to carry the late list in his head."

### Wed, Apr 28, 2027

- 8:18 PM Priya Menon: `GET /me`
- 8:27 PM Priya Menon: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Two fields would save me most: photo permission yes or no, and a sixty word line for the public card. They only matter if they land where I can see them."

### Sat, May 1, 2027

- 9:36 AM Nell Okafor: Saturday morning she asks neon1 for an assessment, in her own words, before she can talk herself out of spending the fund's money. `PUT /t/{org}/requests/assessment` [S1:7]
- 10:22 AM 1NEON: Thirty minutes of quiet pass and the request goes to neon1 by email. `JOB requests`

### Mon, May 3, 2027

- 7:05 PM Pradeep Tathineni: Monday evening Pradeep reads the request and opens the page before he writes back. `GET /me`
- 7:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I read the whole page. Before we talk I'd like to map what happens today, so three questions: how many emails did March take, who sees the late list, and whi..." [S1:6]

### Tue, May 4, 2027

- 12:09 PM Nell Okafor: `GET /me`
- 12:18 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Sixty-two emails for fourteen updates, nine of them me asking for something already in an earlier email. The late list goes to me and Tomas only, and Dale Ei..."
- 7:40 PM Pradeep Tathineni: `POST /t/{org}/chat` "Thanks, that's clear. What you describe is a form each grantee fills in from a link, a reminder tied to the due date, and the answers landing on the page, an..."

### Wed, May 5, 2027

- 7:42 PM Nell Okafor: `GET /me`
- 7:48 PM Nell Okafor: Wednesday evening she answers Pradeep's chat and asks for the call so it's on his list, as the page says to. `POST /t/{org}/requests`

### Thu, May 6, 2027

- 7:30 PM Pradeep Tathineni: Pradeep and Nell talk for forty minutes: the 62 emails, the three late grantees, who should see the late list, and what a board of retired teachers will pay for.

### Fri, May 7, 2027

- 8:38 AM Pradeep Tathineni: `GET /me`
- 8:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Grantee update form and reminders on your page" [S1:7]
- 8:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A form only, reminders by hand"
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Sat, May 8, 2027

- 9:12 AM Nell Okafor: Saturday morning, the proposal email open beside the page. `GET /me`
- 9:22 AM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "The board votes Thursday. Tomas, does $1,400 fit under the admin line, or does it have to come out of the grants budget?"

### Tue, May 11, 2027

- 8:10 AM Tomas Brandvold: Home from Mesa two weeks now, and his first look at the page since. `GET /me`
- 8:18 AM Tomas Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Admin line has $2,100 left this year, so $1,400 fits. Anything over $2,000 would have gone to the full board."

### Thu, May 13, 2027

- 8:20 PM Dorothea Pike: The board votes 5 to 1 for the first option, up to $1,400. Dorothea texts Nell the result from the library parking lot.
- 9:34 PM Nell Okafor: `GET /me`
- 9:38 PM Nell Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 9:45 PM Nell Okafor: `POST /t/{org}/chat` "The board voted yes on the first option, up to $1,400, five to one. The Approve button says that opens once we're working together. What do we do next?"

### Fri, May 14, 2027

- 7:24 PM Pradeep Tathineni: Friday evening, after the school week, Pradeep answers. `POST /t/{org}/chat` "Good. I'll move your account to a client one Monday morning and send the service agreement with it. You sign, and then I start the form. Your page, items, an..."
