# TSP-E05: A career-pathways nonprofit's director stops resetting passwords and moves Google to Microsoft 365

Bridgeway Career Pathways (14 staff, about 30 volunteers, 1 office and 6 school sites), tech support, involved, established workflow, 2027-02-09 to 2027-10-28.

A Chicago nonprofit that places high-school students in STEM and healthcare pathways runs on Google Workspace, a closet file server and no IT owner; the managing director resets passwords herself. Pradeep maps it, proposes three options, and the executive committee picks a Microsoft 365 migration with managed devices. Priya's grants folder fights SharePoint, the website's contact form goes quiet for two days, and a volunteer-laptop change is added. The project closes into a monthly managed plan.

Replay: 339 events, 329 calls; 324 native, 0 workaround, 5 gap, 10 outside 1NEON; 2 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dolores Whitfield, Managing Director | admin | sponsor, decision_maker | Phone-first and on the road to school districts Tuesday to Thursday; reads at night from hotels; signs anything under $10,000 herself |
| Kevin Adeyemi, Operations Manager | admin | tech_contact | In the Bronzeville office Monday to Friday, 8 to 5; the person staff ask when something breaks; fast and brief |
| Priya Raman, Finance and Grants Manager | editor | stakeholder | Part-time, Monday to Thursday 9 to 3; owns the grants folder, QuickBooks and every subscription invoice; careful and literal |
| Tomasz Wilk, Program Manager, School Partnerships | editor | stakeholder | In schools Monday to Thursday mornings with a laptop and an iPad; answers from the car or the lobby; writes in fragments |
| Gus Fenner, Board Treasurer (volunteer) | editor | stakeholder, decision_maker | Evenings only, from home; chairs the executive committee vote on contracts over $10,000 |
| Shaundra Boyd, Development Associate | editor | stakeholder | Starts July 12; first hire onboarded onto the new setup; on the office floor Monday to Friday |
| Lenny Okoro, Website contractor | outside 1NEON | stakeholder | Freelancer who runs the website and its DNS; answers email within a day, works evenings |
| Marisol Vega, Account Manager, Google Workspace reseller | outside 1NEON | stakeholder | Reseller's phone and email; business hours Central; renewals bind on the date, not the day she answers |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Reintivity Technology Solutions, case study, published July 30, 2025](https://reintivity.com/by-content-type/case-study/stable-secure-predictable-how-managed-it-empowered-a-growing-nonprofit/) (mid)
  1. "The first major step was moving from Google to Microsoft 365."
  2. "Reintivity planned and executed a structured migration that minimized disruption for staff."
  3. "This move provided a more scalable, secure, and reliable foundation for systems and data."
  4. "Reintivity implemented centralized device monitoring, management, and security."
  5. "Reintivity’s role extended beyond individual projects."
  6. "The migration to Microsoft 365 provided a more cohesive and secure collaboration environment."
  7. "By partnering with Reintivity, the nonprofit transformed its technology from a source of stress into a strategic asset."
  8. "New staff and volunteers are onboarded more quickly, with standardized accounts and devices ready on day one."
  9. "Reintivity keeps our cloud productivity environment stable, secure, and most importantly predictable."

## Log

### Tue, Feb 9, 2027

- 7:42 AM Dolores Whitfield: Dolores emails neon1 from Union Station before a 9 a.m. train: she reset a coordinator's password from her phone on Sunday night and cannot keep running a help desk on the side.
- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: After a short reply to Dolores and a call with Kevin, Pradeep sets up the organization. `POST /orgs` "Bridgeway Career Pathways"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects` "One Microsoft 365 and one help desk for Bridgeway" [S1:5]
- 12:08 PM Kevin Adeyemi: `GET /me`
- 12:11 PM Kevin Adeyemi: `GET /t/{org}/projects/{project:main}`
- 12:34 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items` "Dolores and I are the help desk and neither of us is supposed to be"
- 12:46 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Last month I reset eleven passwords and three of them were for people who had already left. I also don't know what we pay Google each year, Priya would, but ..."
- 7:12 PM Dolores Whitfield: `GET /me`
- 7:22 PM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I'm in a hotel in Springfield. Honestly I'd like the computers to stop being something I think about; I'm a program person and I've turned into the person wh..." [S1:7]

### Wed, Feb 10, 2027

- 8:51 AM Pradeep Tathineni: `GET /me`
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Dolores, I'll answer both questions in writing before the committee, once I've seen what's actually there. Kevin, can you export the user list from the Googl..."
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Google Workspace user list, exported, with each person's last sign-in" [S1:1]
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A list of every laptop and tablet: who has it, make, age, and what's on the sticker"
- 12:20 PM Kevin Adeyemi: `GET /me`
- 12:36 PM Kevin Adeyemi: `POST /t/{org}/docs` "google-users-feb-10.csv"
- 12:36 PM Kevin Adeyemi: `POST /t/{org}/docs/{doc:users}/done?p={project:main}`
- 12:41 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:userlist}/comments` "Done. It says 31 users. We have 14 staff, so I'm guessing the rest are old staff and volunteers, but I don't know which."
- 2:44 PM Priya Raman: `GET /me`

### Thu, Feb 11, 2027

- 9:07 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I pay Google $4,464 a year through a reseller called Marisol at the renewal on April 30, and QuickBooks and the website host monthly. I will make you a list ..."
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every subscription Bridgeway pays for, who pays it, and when it renews"
- 8:10 PM Gus Fenner: `GET /me`
- 8:19 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Anything over $10,000 goes to the executive committee, and our next meeting is Wednesday March 24 at 6:30. I'd like one page with the options and a recommend..."

### Fri, Feb 12, 2027

- 8:34 AM Tomasz Wilk: `GET /me`
- 8:52 AM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Sat in the lobby at Hyde Park Academy typing this. My laptop fights the school wifi half the time and I keep my visit schedule in a Google calendar plus a pa..."
- 9:40 AM Priya Raman: `POST /t/{org}/docs` "subscriptions-and-renewals.xlsx"
- 9:40 AM Priya Raman: `POST /t/{org}/docs/{doc:subs}/done?p={project:main}`
- 9:47 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:subs}/comments` "Eleven rows. Google renews April 30 for 31 seats and I know that's more than we use, but I never knew which ones to drop. The domain says it renews in June b..."
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Google Workspace: 31 accounts bought through a reseller, renewing April 30" [S1:1]
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A 2016 network storage box in the closet holds the grant files"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The bridgewaypathways.org name, its mail records, and who can change them"

### Tue, Feb 16, 2027

- 12:05 PM Kevin Adeyemi: `GET /me`
- 12:12 PM Kevin Adeyemi: `POST /t/{org}/docs` "laptops-and-tablets-feb-2027.xlsx"
- 12:13 PM Kevin Adeyemi: `POST /t/{org}/docs/{doc:devs}/done?p={project:main}`
- 12:19 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "Twenty-two things on the list. Nine Windows laptops, three MacBooks, two Chromebooks, six loaner Windows laptops that live in a cart and go out to the school..."
- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "Thanks Kevin, that's what I needed. Two questions: do the loaners get wiped between volunteers, and which three of the nine Windows laptops are the oldest? A..." [S1:4]

### Wed, Feb 17, 2027

- 8:12 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "The loaners are never wiped, they just get a new sticky note with a volunteer's name. The oldest laptops are Tomasz's, Priya's, and the one at the front desk..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where the accounts, the files and the laptops are, and what each one costs to leave alone" [S1:3]
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Password resets and access requests that land on Dolores or Kevin each month"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Working days from a new person's start date to a laptop and accounts that work" [S1:8]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six people who left still have working Google logins, one with the donor sheet shared to them"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The grant files exist in one place with a failing disk and a monthly copy in a desk drawer"
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Contracts over $10,000 need the executive committee, which meets Wednesday March 24"
- 12:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quiet times: funder reports by March 31, state testing April 12 to 30, summer program from June 21, fiscal year ends June 30"

### Thu, Feb 18, 2027

- 9:21 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "The 990 extension is also due May 17, and the two big funder reports are the 31st. After that I'm free until the June 30 close, but please not the week of th..."
- 3:48 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Testing window is right but its April 13 to 30 at four of the six schools. Loaners get used as backup test laptops. Dont pull them."

### Fri, Feb 19, 2027

- 9:02 AM Dolores Whitfield: `GET /me`
- 9:09 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Do we have to leave Google? Everybody here likes it and I don't want to spend the committee's trust on a change that makes thirty volunteers grumble."
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "You don't have to, and I'll price staying as one of the options. The reason to consider the move is that your laptops, accounts and files could be managed an..." [S1:3]

### Mon, Feb 22, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: Priya mentioned on the phone that the student rosters and mentor background-check scans sit in the same grants folder, so Pradeep marks the project as holding personal data. `PATCH /t/{org}/projects/{project:main}`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Student rosters and mentor background-check results: two folders, no list of who can open them"

### Tue, Feb 23, 2027

- 11:10 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:students}/comments` "I found the rosters in Funder Reports and a second copy in 'Tomasz school visits 2026'. The link on the roster says anyone with the link can view, and I have..."
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:students}/comments` "Priya, switch both links to restricted today and tell me when it's done; that's a two-minute change and it doesn't need to wait for any plan. Then I'll read ..."
- 12:41 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:students}/comments` "Both set to restricted at 12:30. The sharing report shows the roster was opened from outside Bridgeway four times in two years, all of them by the school's c..."

### Thu, Feb 25, 2027

- 10:10 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "Suspended five of the six this morning. The sixth is Marcia's, and Dolores wants to check first because her sister still emails that address about the schola..."
- 1:03 PM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "Please forward Marcia's mail to my address for 90 days and suspend the login. I'll write her sister myself."

### Mon, Mar 1, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 1: the map is done and the options come next week"

### Wed, Mar 3, 2027

- 9:44 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: stay on Google, clean it up and add a help desk"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: one Microsoft 365 for mail, files and every laptop, then a monthly managed plan" [S1:6]
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: everything in B, and the grant tracker and intake forms off the closet box onto a small hosted server"

### Thu, Mar 4, 2027

- 4:20 PM Lenny Okoro: Lenny emails back that the contact form can send through Microsoft once the new mail is live, needs two days' notice, and will not touch the DNS until Pradeep sends him the exact records in writing.

### Mon, Mar 8, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 9:37 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 9:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Executive committee's yes to option B, a $11,200 fixed price over Dolores's $10,000 limit"

### Tue, Mar 9, 2027

- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:3]
- 11:10 AM Kevin Adeyemi: `GET /me`
- 11:18 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Do the volunteers all get new email addresses? The mentors have been on @bridgewaypathways.org for years and the schools have them in their contacts."
- 8:40 PM Gus Fenner: `GET /me`
- 8:52 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I read it at the kitchen table twice. Over three years B plus the monthly plan comes to roughly $60,000 against about $15,000 for A with Google, so help me e..."

### Wed, Mar 10, 2027

- 9:20 AM Priya Raman: `GET /me`
- 9:33 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Whose name are the Microsoft seats under, and who gets the invoice? I need them in our own account with our bank details so the funders can see the receipts,..."
- 4:45 PM Tomasz Wilk: `GET /me`
- 4:52 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "If we stay on google do the loaners stay as they are? Kevin says volunteers break them every summer and nobody can tell whose is whose."

### Thu, Mar 11, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Kevin, no. Every address stays exactly as it is. The mentors sign in to the same name, the schools see nothing change, and the old shared logins become real ..." [S1:6]
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Gus, nearly all of the $45,000 is the monthly plan, $16,200 a year, and the committee can say no to that separately after handover. What B itself buys is the..." [S1:5]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Priya, the seats are bought in Bridgeway's own Microsoft account on your card or bank details and the invoices come to you directly. I never hold your paymen..."
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Tomasz, in A the loaners stay exactly as they are, shared and unmanaged. That's the one thing in A I'd mind, because every volunteer's school email sits on t..."
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Fri, Mar 12, 2027

- 9:18 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Can we do B now and C in the fall if the tracker keeps annoying Priya? I don't want the committee to hear 'servers' and say no to all of it."
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Yes, and I'd recommend exactly that. B leaves the tracker where it is, copied nightly into SharePoint so it has a backup, and C can come as its own quote onc..."

### Mon, Mar 15, 2027

- 9:40 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "One more: the copier at the front desk scans to email through some Google login I set up years ago. Will that survive?"
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "It will stop the day the old Google plan goes, so I've added it to the cutover list. After the move it sends through a mailbox of its own that only the copie..."

### Wed, Mar 17, 2027

- 9:55 AM Pradeep Tathineni: `POST /t/{org}/docs` "executive-committee-one-page-march-24.pdf"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:onepage}/done?p={project:main}`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Gus, the one page for the 24th is in Files. It has the three options in three lines each, the three-year costs you asked for, and a ceiling of $12,500 so a c..."

### Fri, Mar 19, 2027

- 8:40 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Two of our members will ask what happens if you stop answering. Put a plain sentence in about who holds the keys, and I'll read it out."

### Mon, Mar 22, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Here it is: Bridgeway owns the Microsoft account. Dolores and Kevin are its administrators, two emergency logins are kept in the office safe, and I'm a remov..." [S1:5]

### Wed, Mar 24, 2027

- 9:41 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "The committee voted 5 to 1 for B with a $12,500 ceiling. Two conditions: nothing in Google is deleted until 60 days after the mail moves, and Dolores reports..."

### Thu, Mar 25, 2027

- 9:20 AM Dolores Whitfield: `GET /me`
- 9:24 AM Dolores Whitfield: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:31 AM Dolores Whitfield: `POST /t/{org}/agreement/sign`
- 9:38 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 9:44 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed from the car outside Harper High before my 10:30. Please start with the account and the security part; I'd like to stop being the one who gets the 'I ..."
- 12:02 PM Pradeep Tathineni: `GET /me`
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 12:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote1}`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Priya, the deposit invoice for $3,360 is out. I'm paid only to the account on that invoice, so a message saying my bank changed is fake; call my cell before ..."

### Mon, Apr 5, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 9:58 AM Pradeep Tathineni: Priya's Friday ACH batch went out on April 2, and the $3,360 reached neon1's account this morning. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Account, security and mail" [S1:2]
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Files"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Laptops" [S1:4]
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Mail"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Sign-in and security"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Files"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Laptops"
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Bridgeway owns the account and every mailbox has moved"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The grant files and the shared documents are in one place, and the closet box is off" [S1:6]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Every staff laptop and loaner is managed, encrypted and updated" [S1:4]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open Bridgeway's Microsoft 365 and put the domain, the nonprofit grant and two administrators in it" [S1:1]
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Get Bridgeway's nonprofit status approved so the seats are priced for nonprofits"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Verify bridgewaypathways.org in the account with Lenny's DNS record"

### Tue, Apr 6, 2027

- 9:41 AM Priya Raman: `GET /me`
- 9:50 AM Priya Raman: `POST /t/{org}/docs` "irs-determination-letter-bridgeway.pdf"
- 9:50 AM Priya Raman: `POST /t/{org}/docs/{doc:irs}/done?p={project:main}`
- 9:55 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tgrant}/comments` "Submitted this morning with the 2003 determination letter, it's the only one I can find. The form said to expect an answer in three to five business days."

### Thu, Apr 8, 2027

- 4:05 PM Pradeep Tathineni: Microsoft's nonprofit partner emails Priya that a letter dated 2003 is too old and asks for an IRS affirmation letter issued within the past twelve months. `PATCH /t/{org}/projects/{project:main}/items/{item:tgrant}`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tgrant}/comments` "Priya, that's normal and it isn't your mistake. The IRS will send an affirmation letter when you request it on their business line, and it takes up to two we..."

### Mon, Apr 12, 2027

- 6:34 PM Lenny Okoro: Lenny adds the one TXT record Pradeep wrote out for him, at 6:34 on Monday evening, and replies with a screenshot of the DNS page.

### Tue, Apr 13, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opened the account, verified the domain with Lenny's record, made two administrators and two emergency logins" [S1:1]
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdom}`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Turn on the security baseline: second sign-in step, mail protection and sharing limits" [S1:3]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Apr 15, 2027

- 9:44 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "Five mentors are on flip phones and one only has a landline. Is a text code going to work for the landline one, or does she need something else?"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "A call to the landline works: the system reads out the code. I'll set Odessa up that way with her phone number and write the exact steps on a card you can ha..."

### Tue, Apr 20, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gws}/comments` "Kevin, Priya: Google renews on April 30 for 31 seats and $4,464, and it binds that day. Please ask Marisol this week to move Bridgeway to monthly billing at ..."

### Wed, Apr 21, 2027

- 11:02 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:gws}/comments` "Forwarded your note to Marisol with the six names to drop. She says she'll call back."

### Fri, Apr 23, 2027

- 10:26 AM Marisol Vega: Marisol phones Kevin: monthly billing is $14 a seat instead of the annual $12, but she can switch the 25 remaining seats before the 30th, cancelable on thirty days' notice.
- 10:44 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:gws}/comments` "Marisol confirmed the switch by email. Twenty-five seats at $350 a month instead of $4,464 up front, so by the end of July we'll have paid $1,050 instead."
- 12:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsec}`
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Security baseline, mentor sign-in cards, and the Google renewal move to monthly billing" [S1:3]

### Tue, Apr 27, 2027

- 9:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tgrant}/comments` "The IRS affirmation letter came in the mail Saturday and I uploaded it to the nonprofit site this morning. They say validation is automatic now."

### Wed, Apr 28, 2027

- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tgrant}`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tten}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 28: the account is Bridgeway's, the security step is on, and the mail pilot starts Monday"

### Mon, May 3, 2027

- 9:55 AM Pradeep Tathineni: `GET /me`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move every mailbox, calendar and contact list from Google to Microsoft 365 without anyone losing a message" [S1:2]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot: Kevin's and Priya's mailboxes, calendars and phones" [S1:2]
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The website's contact form and the front-desk copier send through Microsoft, not Google"

### Wed, May 5, 2027

- 10:22 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items` "After the pilot move I can't see the grants@ mailbox in Outlook"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:grantsmail}/comments` "I haven't moved the shared mailboxes, which is why it's missing; grants@ stays in Google until the cutover on the 21st. Until then open it in Gmail in a seco..."
- 11:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:grantsmail}`

### Fri, May 7, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot moves for Kevin and Priya, the phone apps, and the grants@ question" [S1:2]
- 3:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpilot}`

### Mon, May 10, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/events` "Mail cutover: Lenny changes the mail records to Microsoft" [S1:1]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Mail moves Friday May 21 at 5 pm, after the office closes. Until then nothing changes for you. On Monday, close and reopen Outlook, sign in with your usual a..."

### Wed, May 12, 2027

- 4:48 PM Pradeep Tathineni: Pradeep emails Lenny the exact DNS records for Friday: the new mail record, the sender policy and the two signing keys.

### Thu, May 13, 2027

- 5:14 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "My school visit calendar has 40 recurring entries and the iPad and the laptop both read it. I will be in a lobby all day Friday, so please do the switch when..."

### Fri, May 14, 2027

- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "Tomasz, it happens after 5 on Friday, so you won't see it. I'll put a one-page guide for the iPad and the laptop in Files on Thursday, with the screens in th..."
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff mailbox batches rehearsed on a test copy, the twelve staff calendars, and Tomasz's iPad guide" [S1:2]

### Tue, May 18, 2027

- 12:40 PM Kevin Adeyemi: `GET /me`
- 12:52 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "Two people asked if Outlook will delete their Google mail. I said no, but I'm not sure that's true and I'd like you to say it where they can read it."
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "A question from the office: does the move delete anyone's Google mail? No. Every message and calendar entry is copied, and the old accounts stay readable unt..." [S1:2]

### Thu, May 20, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared mailbox and copier settings, the cutover checklist and the rollback steps"
- 4:40 PM Pradeep Tathineni: Pradeep, rereading Friday's list, realizes he never sent Lenny the contact form settings and emails them at 4:40 on Thursday, a day later than Lenny asked in March.

### Fri, May 21, 2027

- 9:08 AM Lenny Okoro: Lenny replies Friday morning that he said two days' notice and can't touch the form before Monday night; he will still change the mail records at five as agreed.
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "Lenny can't change the form until Monday evening, which is my fault for sending the settings Thursday. I'm going ahead with the mail at 5 because moving it l..."
- 5:02 PM Lenny Okoro: At 5:02 Lenny edits the mail records, and the new mail starts arriving in the Microsoft mailboxes within the hour. [S1:1]
- 5:48 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "I sent myself a test from my Gmail and it came in on the new side in under a minute. Dolores's phone buzzed twice while I was standing next to her at the gal..."
- 7:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover evening: records changed with Lenny, mail checked from outside, every mailbox opened" [S1:1]

### Mon, May 24, 2027

- 10:05 AM Dolores Whitfield: `GET /me`
- 10:12 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "The principal at Crane just phoned to ask why nobody answered her request on Saturday morning about the fall mentors. She sent it through the website form an..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The website contact form sent to an old Google inbox for three days after the mail moved"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "Dolores, I'm sorry, that one's mine. I've forwarded the four messages from the old inbox to you and Kevin, and I'll give you a one-line reply for the Crane p..."
- 4:12 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "Tuesday visits all show an hour late on the iPad. Hyde Park is 9 and was 8. Is it just me?"
- 6:18 PM Lenny Okoro: Lenny points the contact form at Microsoft at 6:18 Monday evening and sends one test through it; it reaches info@ in Outlook in nine seconds.

### Tue, May 25, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "Tomasz, not just you. Forty recurring events created before the March clock change came across an hour late. I fixed the series on the server this morning, s..." [S1:6]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover Friday, then the form incident, the Crane message and the calendar hour on Monday and Tuesday"
- 4:44 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:tmail}/comments` "Fixed. 9 is 9. Thanks."

### Wed, May 26, 2027

- 10:12 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "Copier scan to email works from the front desk now. I scanned my parking permit to myself and it arrived with the right name on it."
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 10:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tform}`
- 10:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmail}`

### Fri, May 28, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 28: all mail has moved, one slip with the contact form"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Jun 1, 2027

- 9:32 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the grants box and Google Drive into SharePoint and OneDrive" [S1:6]
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya counts the grants site against the closet box and signs the count"

### Wed, Jun 2, 2027

- 11:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "files-that-would-not-copy-june-1.csv"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:badnames}/done?p={project:main}`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tfiles}/comments` "The first overnight copy moved 6,088 of 6,300 files. The other 212 have a # or % in the name, a path longer than 400 characters, or are Access database locks..."
- 12:02 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tfiles}/comments` "I'm going through the 140 now. Half of them are 'FINAL final v3 (copy)' and I can't tell which one was sent to the funder, so I'm keeping them all and adding..."
- 3:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two refurbished ThinkPad L14 laptops and two docking stations"

### Thu, Jun 3, 2027

- 8:20 AM Dolores Whitfield: `GET /me`
- 8:28 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:plap}/agree`
- 8:33 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:plap}/comments` "Agreed. Tomasz's laptop crashes every time he shares his screen, so this is overdue; please have it back to him before school lets out on the 10th."
- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The student rosters and mentor background checks open only to named people"
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:reqroster}/comments` "Priya, you used to open the background-check scans when you paid the fingerprinting fees. Under this list you won't be able to. If you need one for an audit,..."

### Fri, Jun 4, 2027

- 9:50 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:reqroster}/comments` "That's fine. I only ever needed the dates and amounts, and the invoice has those. I like that I can't open them by accident."
- 2:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Grants box copy, the 212 files that would not move, the Grants and Programs sites, and the roster permissions" [S1:6]

### Mon, Jun 7, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Enrol, encrypt and update every staff laptop and the six loaners" [S1:4]

### Tue, Jun 8, 2027

- 9:38 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items` "New phone, and I can't get past the sign-in code, 20 minutes before my funder call"
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lockout}/comments` "I've cleared the old phone from your sign-in so the next time it asks, it will let you set up the new one. Open the app link in the email I just sent, scan t..."
- 10:04 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:lockout}/comments` "In. Thank you. I'd have lost them if you hadn't answered, and I'm going to tell the committee that this is the kind of thing I used to do myself."
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lockout}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dolores's new phone and the sign-in reset, and the first six staff laptops enrolled"

### Thu, Jun 10, 2027

- 4:15 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:tdev}/comments` "Heads up. Nine mentors at Dunbar and Harper open the roster on their own laptops, not the loaners. If you lock the loaners down they will just use their own ..."
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Protect the school files on nine mentors' own laptops without taking over their computers"

### Fri, Jun 11, 2027

- 9:22 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 9:30 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved. I don't want to be the director who made volunteers hand over personal laptops, and this way I don't have to."
- 11:02 AM Pradeep Tathineni: Priya's ACH for the May 28 progress invoice clears Thursday, the day before it falls due. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 9:28 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "For the record, $11,200 plus $880 is $12,080, under the committee's $12,500. The two laptops are bought at cost and sit outside it, which I'll say at the Jun..."

### Mon, Jun 14, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wipe the six loaners and give each volunteer a named sign-in and a laptop with their name on it" [S1:8]

### Tue, Jun 15, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second batch of staff laptops enrolled and encrypted, the three Macs, and the front-desk machine" [S1:4]

### Wed, Jun 16, 2027

- 11:33 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tloan}/comments` "All six wiped and tagged with a volunteer's name on masking tape. I learned that number four had a mentor's tax return on the desktop, and I did not open it."
- 1:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tloan}`
- 8:48 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:tfiles}/comments` "I opened the Board site from my Gmail tonight. It asked for a code, then asked again, and then it took me in on the third try. Is that normal?" [S1:6]

### Thu, Jun 17, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tfiles}/comments` "Gus, the first sign-in from an outside address asks twice; after that it asks once a month. I'll put the three steps in the board guide so the other six memb..."

### Mon, Jun 21, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replacement laptops set up, the mentors' light policy built, loaners wiped and tagged, board guest access"

### Tue, Jun 22, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plap}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/docs` "lenovo-order-receipt-june-4.pdf"
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:lenovo}/done?p={project:main}`
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/issue`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Back up mail and files, and restore one deleted folder in front of Kevin" [S1:3]

### Thu, Jun 24, 2027

- 11:30 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tbackup}/comments` "I deleted the 'Spring gala 2026' folder on the Programs site and it was back in 4 minutes, with every photo. I did not expect to feel relieved."
- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tbackup}`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup set up and the restore tried with Kevin, files tidied, remaining staff laptops enrolled"

### Tue, Jun 29, 2027

- 10:44 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tcount}/comments` "The box has 6,300 files and the Grants site has 6,296. The four missing are copies of the same desktop shortcut. I've also opened five award letters from the..."
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcount}`

### Thu, Jul 1, 2027

- 11:20 AM Pradeep Tathineni: Priya's check 2214 for the laptops comes in the mail on Thursday, a day after her June 30 close. `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/payments`

### Fri, Jul 2, 2027

- 3:05 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tfiles}/comments` "The closet box is unplugged with a note taped to it saying don't turn it on. It's quieter in here than I expected."
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfiles}`
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counted the grants site with Priya, shut the closet box down, retired the Chromebooks"

### Tue, Jul 6, 2027

- 9:25 AM Pradeep Tathineni: `GET /me`
- 9:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdev}` [S1:4]
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All 20 computers report compliant: encrypted, patched and enrolled, in a report Kevin can open" [S1:4]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No former staff or shared logins can sign in, and the roster list matches the permissions on screen"

### Wed, Jul 7, 2027

- 10:35 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:chkdev}/comments` "Twenty of twenty green, and I marked the four old ones retired. One of the loaners showed amber on Monday and went green after a restart."
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkdev}`
- 11:12 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:chkacc}/comments` "The Rosters list shows the four of us and nobody else. I tried opening a background-check folder and got the 'you need permission' page, which is what I wanted."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkacc}`
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric1}` [S1:9]
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compliance report, sign-in list and roster permissions read through for the two checks"

### Thu, Jul 8, 2027

- 1:20 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items` "New hire Shaundra Boyd starts Monday and has nothing yet"
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:newhire}/comments` "Kevin, this is the first real test of the joining checklist. I'll create her account tomorrow and set up one of the spare laptops tonight, so on Monday she s..." [S1:8]

### Fri, Jul 9, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:20 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:newhire}/comments` "No finance folder. She needs the donor database and the Programs site, and Dolores wants her added to the development mailbox."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, July 9: mail, files and laptops are done and checked"
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shaundra's laptop and account prepared from the checklist" [S1:8]

### Mon, Jul 12, 2027

- 9:05 AM Shaundra Boyd: `GET /me`
- 9:22 AM Shaundra Boyd: `POST /t/{org}/projects/{project:main}/items/{item:newhire}/comments` "Kevin handed me a laptop at 8:55 and I was in my mailbox, Teams and the donor database by 9:10. I've started at three places and never had that." [S1:8]
- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric2}` [S1:8]
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:newhire}`

### Tue, Jul 13, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joining and leaving: the steps Kevin runs when a person starts, changes role or goes" [S1:8]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each month: patches, backups, licences and the list of who can open the rosters" [S1:5]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff session: Outlook, Teams and the Grants and Programs sites, 60 minutes" [S1:6]
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kevin and Dolores walk through joining and leaving, 90 minutes, with a test account"

### Thu, Jul 15, 2027

- 2:08 PM Tomasz Wilk: `POST /t/{org}/projects/{project:main}/items/{item:train1}/comments` "Watched the recording from Harper's parking lot. The bit about sharing a link from the Programs site answered what I've been doing wrong for a year. Can the ..."
- 2:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:train1}`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff session on Teams and the sites, and the recording for the three people in schools" [S1:6]

### Tue, Jul 20, 2027

- 11:22 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:train2}/comments` "I added Test Person, gave her the Programs site and a laptop, then removed her. It took me 22 minutes and I looked at the checklist twice. I'll be faster the..."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:train2}`
- 8:58 PM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:gws}/comments` "It's been 60 days since the mail moved and nobody has opened their old Google account since June. Please go ahead and close it, but keep one export of every ..."

### Wed, Jul 21, 2027

- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gws}/comments` "Done as of this morning: a full export of the 25 mailboxes and their Drives is in a locked library Dolores and Kevin own. I've asked Marisol to end the seats..."
- 10:40 AM Marisol Vega: Marisol confirms by email that all 25 Google seats end July 31, with a last charge of $350 for July.

### Fri, Jul 23, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kevin owns who gets an account and the laptops, and reads the monthly report with Pradeep" [S1:5]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya owns the subscription list and pays every Microsoft invoice from Bridgeway's own account"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/docs` "bridgeway-it-runbook-july-2027.pdf"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Both runbooks, the laptop list, the sign-in cards and the board guide"

### Mon, Jul 26, 2027

- 9:22 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "I read the whole runbook on the train. Step 7 for leaving says to share the mailbox with the manager but doesn't say which button, so I've added a screenshot..."
- 10:10 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "I put the Microsoft renewal dates and the domain date into my sheet and set a reminder two weeks ahead. The domain is still on a card of Dolores's, so I'll a..."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:54 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:steps}` "The joining and leaving runbook, the monthly reports runbook, the laptop list and the sign-in cards are in Files and on this page. Kevin runs the checklist, ..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:5]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes free through August 27, then a monthly look if the committee says yes"

### Wed, Jul 28, 2027

- 10:02 AM Dolores Whitfield: `GET /me`
- 10:08 AM Dolores Whitfield: `GET /t/{org}/projects/{project:main}`
- 10:24 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:7]
- 12:40 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Mon, Aug 2, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Executive committee's yes to the managed plan: $1,350 a month from September 1, month to month" [S1:5]
- 8:44 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:vote2}/comments` "I'll take this to the 25th. The question I expect is why we need a person on a monthly fee now that Kevin has a checklist. Can you give me the numbers for th..."

### Tue, Aug 3, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote2}/comments` "Gus, from Kevin's log: sign-in and access requests fell from 38 a month in January to 14 in June, and 9 of those were the move itself. Two things Kevin can't..."

### Thu, Aug 5, 2027

- 9:20 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items` "A summer intern, Jamal Reyes, starts Monday August 9 and leaves August 27"
- 10:12 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:intern}/comments` "Approved: Jamal Reyes, intern, August 9 to 27, mail and the Grants site only. No roster access."
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:intern}/comments` "Kevin, this is the first one you can do yourself with the checklist; I'll watch, not touch. The account takes an end date, so set it for the 27th, and the se..."

### Fri, Aug 6, 2027

- 9:40 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:intern}/comments` "Done in 15 minutes including the laptop. Set the end date for the 27th and printed his sign-in card."
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:intern}`

### Thu, Aug 12, 2027

- 10:18 AM Pradeep Tathineni: Priya's ACH for the final invoice leaves Bridgeway's account on Tuesday and reaches neon1's on Thursday. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Aug 25, 2027

- 9:50 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:vote2}/comments` "The committee voted yes tonight, 6 to 0, for the managed plan from September 1, with a review each January. Two members said they wished they had done this t..."

### Thu, Aug 26, 2027

- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote2}`

### Tue, Aug 31, 2027

- 10:22 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "The August Microsoft invoice is $93.50 and your note said $88.00. That's one seat more than we should have, and I don't know whose."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "Priya, it's mine. When I added the mentors in June I gave Odessa the Premium seat by habit instead of the free plan, so you paid $5.50 for a month she didn't..."

### Wed, Sep 1, 2027

- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:sep}/issue`

### Wed, Sep 8, 2027

- 10:12 AM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items` "Twelve new mentors start the week of September 20 and half of them have no laptop"
- 11:20 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:wave}/comments` "Approved, all twelve, on the free plan, no rosters. I'll send Kevin the check results as they come back so he can add the ones who pass."

### Thu, Sep 9, 2027

- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wave}/comments` "Kevin, make all twelve accounts on Friday and put each loaner's name on the list as you hand it out. Mentors with their own laptops get the light policy and ..." [S1:8]

### Tue, Sep 14, 2027

- 10:30 AM Dolores Whitfield: `POST /t/{org}/projects/{project:main}/items` "An email that looks like it's from Gus asks me to buy gift cards for the donors' dinner"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "You did the right thing. I've pulled the message from all 18 mailboxes and blocked the sender; Shaundra replied with only a question, no card numbers, so not..." [S1:3]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "If an email asks you to buy gift cards or change a payment, even if it uses a name you know, phone the person before you reply. This morning's was caught in ..."
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:phish}`

### Mon, Sep 20, 2027

- 2:22 PM Kevin Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:wave}/comments` "Ten of twelve are in. Two mentors couldn't get a sign-in code on their flip phones. Odessa's trick of calling the landline works, so I did that for both and ..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:wave}`

### Wed, Sep 22, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/events` "Quarterly look with Dolores: devices, seats, rosters and the next renewals"

### Fri, Oct 1, 2027

- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:oct}/issue`

### Mon, Oct 4, 2027

- 9:05 AM 1NEON: The nightly reminder job finds the $1,350 September invoice still open, three days after its October 1 due date. `JOB overdue`

### Tue, Oct 5, 2027

- 10:20 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "Sorry, I was at the funder site visit last week and the September invoice sat in my inbox. I've scheduled the ACH for Wednesday."

### Wed, Oct 6, 2027

- 10:28 AM Pradeep Tathineni: The September invoice reaches neon1's account the morning of the quarterly look, on the Wednesday Priya scheduled it. `POST /t/{org}/projects/{project:main}/invoices/{invoice:sep}/payments`
- 2:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quarterly look, October 6: 15 seats, 20 devices, nothing out of date" [S1:9]

### Fri, Oct 8, 2027

- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric1}`

### Mon, Oct 11, 2027

- 8:30 PM Gus Fenner: `POST /t/{org}/projects/{project:main}/items/{item:vote2}/comments` "I read the October update and it's the first IT report I've understood without calling anyone. Please keep it that short."

### Tue, Oct 19, 2027

- 10:02 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "The domain is now on Bridgeway's card and renews in June. I've put the date in my sheet and told Dolores she can stop watching her statement."

### Fri, Oct 22, 2027

- 10:26 AM Pradeep Tathineni: The October invoice is paid early this time; Priya set it up in the same batch as the Microsoft bill. `POST /t/{org}/projects/{project:main}/invoices/{invoice:oct}/payments`

### Tue, Oct 26, 2027

- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What I'd keep and what I'd change next time" [S1:7]

### Thu, Oct 28, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
