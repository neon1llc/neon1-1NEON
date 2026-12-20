# TSP-E04: A closing web host sends a ministry's twelve mailboxes and fourteen computers into one Microsoft 365

Open Door Family Ministries (12 mailboxes, 9 staff, 3 sites), tech support, involved, core workflow, 2027-03-08 to 2027-09-24.

A Joplin family-services ministry has mail on a web host that is ending the plan, a Microsoft account nobody can open, and fourteen mixed computers at three sites. Pradeep proposes three fixed-price options. The finance committee picks the largest, with hardware bought at cost. The host is slow, two more PCs fail the Windows 11 check, a counseling folder is briefly visible to everyone, and the work finishes a month late but ahead of the host's cutoff.

Replay: 350 events, 335 calls; 326 native, 1 workaround, 8 gap, 15 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Lenore Haverstick, Executive Director | admin | sponsor, decision_maker | Monday to Thursday 8:30 to 5 at Main Street, Fridays on funder calls from home; reads on her phone; Wednesday evenings are church and she is offline; signs from her home laptop at night; away Jun 22 to 25 |
| Joyce Armistead, Office and Finance Manager | admin | tech_contact, stakeholder | Monday to Friday 8 to 4:30 at the Main Street front-office desktop; the accidental IT person; short careful messages; on vacation Jul 6 to 9 |
| Orville Tamblyn, Board Treasurer (volunteer) | editor | stakeholder | Retired CPA; evenings after 7 from his home laptop; chairs the finance committee on the second Tuesday; writes the checks on the first and third Wednesday |
| Yolanda Pettibone, Clinical Director (LCSW) | editor | stakeholder | Tuesday to Friday 9 to 6 at the Carthage counseling office, no screens in session; Mondays documentation from home; answers at 9 pm; at a clinical retreat Jun 14 to 18 |
| Cassius Moorehead, Pantry and Outreach Coordinator | editor | stakeholder | Monday to Thursday 7 to 3 at the Maiden Lane pantry; flip phone; Tuesday and Thursday are distribution days 9 to 1 and he does not touch a computer then; types in lowercase |
| Bryce Lundgren, Support technician, Ozark WebWorks | outside 1NEON | vendor | Runs the current mail host; answers tickets in one to three business days; the one person there who can edit the domain's DNS |
| Neil Gannon, Former youth pastor, now in Oregon | outside 1NEON | stakeholder | Opened the ministry's first Microsoft account in 2019 and left in 2022; not on 1NEON; answers Facebook messages in the evening, weeks late |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Qlic IT, charity IT case study](https://www.qlicnfp.com/charity-case-studies/christian-family-concern-2/) (small)
  1. "Christian Family Concern was operating across a fragmented IT estate, with email hosted externally and limited centralised control over users, devices, and data."
  2. "The project began with gaining access to the existing tenant and migrating 12 mailboxes from an external provider to Microsoft Exchange Online"
  3. "Licensing was optimised using not for profit allocations, including Microsoft 365 Business Premium and Business Basic."
  4. "A Secure Score improvement project was completed, introducing best practice configurations such as multi factor authentication, access controls, and threat protection policies."
  5. "Microsoft Intune was deployed to enable centralised device management, allowing consistent configuration, compliance policies, and simplified support."
  6. "Backup solutions were introduced to protect both user data and SharePoint, ensuring information can be recovered if required."
  7. "Device upgrades were completed, including moving systems to professional editions and Windows 11, alongside the deployment of new desktop hardware."
  8. "Collaboration tools such as SharePoint were configured, and operational improvements including scan to email were implemented to support day to day activities."
  9. "Security was a key consideration due to the nature of the data being handled."
  10. "Devices were also inconsistent, with a mixture of operating systems and older hardware impacting performance and compatibility."

## Log

### Mon, Mar 8, 2027

- 9:42 AM Joyce Armistead: Joyce emails Pradeep from the front-office desktop: the web host is closing the plan that carries their mail, the computers are old, and nobody has written any of it down. [S1:1]
- 12:14 PM Pradeep Tathineni: `GET /me`
- 12:26 PM Pradeep Tathineni: After a short reply to Joyce, Pradeep sets up the organization before the call. `POST /orgs` "Open Door Family Ministries"
- 12:39 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects` "One Microsoft 365 for the mail, the computers and the files" [S1:1]

### Tue, Mar 9, 2027

- 8:08 AM Joyce Armistead: Joyce opens the invite at her desk before the front door opens. `GET /me`
- 8:29 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items` "Our email host is closing the plan and half our computers are too old to keep" [S1:1]
- 8:41 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I found the host's notice and last July's bill, the plan is $19 a month. Lenore wants to know if we have to buy everything new, and so do I." [S1:1]
- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks, Joyce. Not everything, I'll sort the computers into the ones that can stay and the ones that can't. First I need two things: does the 2019 Microsoft ..."
- 9:12 PM Lenore Haverstick: Lenore reads the invite on her phone Tuesday night after the church board dinner. `GET /me`
- 9:20 PM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Joyce briefed me. Please remember we keep counseling records for families in crisis, and I would rather pay more than lose or leak any of that. Orville will ..." [S1:9]

### Wed, Mar 10, 2027

- 10:41 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 1:33 PM Pradeep Tathineni: Pradeep and Joyce talk for fifty minutes while she walks the Main Street office: five desktops, a copier that scans to email, one laptop and a drawer of old hard drives. [S1:10]
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ozark WebWorks shared plan: the website and the 12 mailboxes" [S1:1]
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A Microsoft 365 account opened in 2019 under Neil Gannon's name" [S1:2]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "opendoorjoplin.org: who registered it and who can change its DNS" [S1:2]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fourteen computers at three sites, no two the same" [S1:10]
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Main Street copier-scanner: scan to email stopped working in February" [S1:8]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backups: what exists today" [S1:6]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A list of all fourteen computers: site, who uses it, model, and the sticker on the back" [S1:10]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The IRS determination letter and anything from Microsoft's nonprofit program" [S1:3]

### Thu, Mar 11, 2027

- 8:20 AM Joyce Armistead: `GET /me`
- 8:41 AM Joyce Armistead: `POST /t/{org}/docs` "fourteen-computers-march.xlsx"
- 8:42 AM Joyce Armistead: `POST /t/{org}/docs/{doc:devlist}/done?p={project:main}`
- 8:48 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "That's all fourteen. The ones in grey I couldn't open the About screen on, the Carthage ones were slow, and I left the CPU column blank because I wasn't sure..." [S1:10]
- 9:05 PM Yolanda Pettibone: Yolanda opens the invite Thursday night at home, after the last family of the day has gone and the notes are done. `GET /me`
- 9:14 PM Yolanda Pettibone: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Our client folder lives on the old intake PC in Carthage and everyone on that side can open it. It has intake forms, insurance cards and my counselors' sessi..." [S1:9]

### Fri, Mar 12, 2027

- 10:28 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Client files: one shared folder on the Carthage intake PC" [S1:9]
- 10:41 AM Pradeep Tathineni: Pradeep marks the project as holding personal data now that he knows what the Carthage folder contains. `PATCH /t/{org}/projects/{project:main}` [S1:9]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:counsel}/comments` "Yolanda, three questions when you have a minute: are the session notes typed into that folder or scanned, does any counselor keep a copy on their own compute..."
- 7:40 PM Orville Tamblyn: Orville opens the invite Friday evening on his home laptop, after dinner. `GET /me`
- 7:52 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Two pages, please, for the finance committee on April 13: what it costs, what we buy ourselves, what it saves. Joplin Area Rotary has awarded us $6,000 for t..."

### Mon, Mar 15, 2027

- 7:48 AM Cassius Moorehead: Cassius opens the invite on the pantry office PC before the volunteers arrive. `GET /me`
- 7:55 AM Cassius Moorehead: `POST /t/{org}/projects/{project:main}/items/{item:pcs}/comments` "the pantry has 3 pcs. the one on the cart is the check in computer and it takes about 4 minutes to start. please dont touch anything tuesday or thursday, tha..." [S1:10]
- 1:41 PM Pradeep Tathineni: `GET /me`
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "I opened a support ticket with Ozark WebWorks as Joyce's authorized contact, asking who holds the DNS for opendoorjoplin.org and for a full export of the twe..." [S1:2]
- 3:58 PM Bryce Lundgren: Bryce Lundgren at Ozark WebWorks answers the ticket: the name is registered through their reseller account, and any DNS edit needs a written request from the owner of record, Neil Gannon. [S1:2]

### Tue, Mar 16, 2027

- 8:46 AM Joyce Armistead: `GET /me`
- 8:50 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tenant}/comments` "I tried the 2019 login from the billing email. It wants a code sent to Neil's old phone number and then it stops. Lenore says Neil is the owner of record on ..." [S1:2]

### Wed, Mar 17, 2027

- 12:35 PM Pradeep Tathineni: Pradeep and Yolanda talk for 35 minutes between sessions: the Carthage folder holds typed therapy notes, intake forms and insurance scans, and two counselors keep drafts on their desktops. [S1:9]
- 12:52 PM Pradeep Tathineni: `GET /me`
- 12:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:9]
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Lenore, the Carthage folder holds therapy session notes, which are health records. My service agreement says I don't handle those until we sign a separate bu..." [S1:9]

### Thu, Mar 18, 2027

- 6:50 AM Lenore Haverstick: `GET /me`
- 6:55 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Wednesday is church night so I only saw this now. Send the agreement and I'll read it with Orville's friend who volunteers as our attorney; she turns things ..."
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who sends, stores and prints what, all week, at each of the three sites?" [S1:1]
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everyone keeps the same email address they have now" [S1:2]
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every person signs in with a second step, including people without a smartphone" [S1:4]
- 3:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The counseling folder is readable only by Yolanda and her counselors" [S1:9]
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ozark WebWorks closes the shared plan on June 1" [S1:1]
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pantry distribution is Tuesday and Thursday 9 to 1, and counseling runs Tuesday to Friday"
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spending over $5,000 needs the finance committee, which meets the second Tuesday"

### Mon, Mar 22, 2027

- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The host closes the plan before the mail has moved" [S1:1]
- 12:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nobody can sign in to the 2019 Microsoft account" [S1:2]
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counseling notes are seen by someone who should not see them" [S1:9]

### Tue, Mar 23, 2027

- 10:42 AM Pradeep Tathineni: `GET /me`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/docs` "business-associate-agreement-open-door-neon1.pdf"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:baa}/done?p={project:main}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Lenore, the business associate agreement is in Files. It's two pages and says neon1 uses health information only to do this work, keeps it inside your Micros..."

### Thu, Mar 25, 2027

- 8:48 PM Neil Gannon: Neil Gannon answers Lenore's message from Oregon: he can't find the old Microsoft login, but he'll sign a one-page letter for the domain if someone mails it. [S1:2]

### Mon, Mar 29, 2027

- 8:09 AM Joyce Armistead: `GET /me`
- 8:12 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "Lenore showed me Neil's Facebook reply. He says he'll sign a letter if we mail it, and he's at a new address in Bend that I'll type in. Please tell me what t..." [S1:2]
- 1:10 PM Pradeep Tathineni: `GET /me`
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: one Microsoft 365 for everything: mail, security, six new desktops, every computer managed, backup, SharePoint and scanning" [S1:7]
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: move the mail and secure it, leave the computers for later" [S1:4]
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: only get the mail out before the host closes" [S1:2]

### Tue, Mar 30, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/docs` "domain-letter-for-neil-gannon.pdf" [S1:2]
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:neilletter}/done?p={project:main}`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "Joyce, the letter is ready to print. It's one paragraph for Neil to sign saying that Open Door Family Ministries owns opendoorjoplin.org and asking Ozark Web..." [S1:2]

### Wed, Mar 31, 2027

- 12:18 PM Pradeep Tathineni: `GET /me`
- 12:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 12:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 12:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance committee's yes to plan A, with a ceiling that covers fees, computers and changes"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Thu, Apr 1, 2027

- 7:50 AM Lenore Haverstick: `GET /me`
- 8:21 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Could we do B now and A after the summer? Tell me what B leaves open that I'd regret in October."
- 9:05 AM Joyce Armistead: `GET /me`
- 9:09 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Do the new computers have to be $839 desktops? I saw a laptop at the electronics store for $399 and I could set one up myself." [S1:7]
- 8:10 PM Orville Tamblyn: `GET /me`
- 8:26 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Who owns the Microsoft account when this is done, us or you? If you stopped answering tomorrow, could Joyce still pay the bill and reset a password? Rotary a..." [S1:3]

### Fri, Apr 2, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Lenore, B leaves fourteen computers unmanaged and six of them unable to take Windows 11, and the Carthage folder stays on its old PC. Doing A later means a s..." [S1:7]
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Joyce, a $399 laptop comes with Windows 11 Home and a one-year warranty, so I'd have to buy the Pro upgrade anyway, and it can't use the monitors you already..." [S1:7]
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Orville, Open Door owns it. You buy the licences in your own accounts, Lenore and Joyce are the administrators, and two emergency logins are printed in the f..." [S1:3]
- 9:30 PM Yolanda Pettibone: `GET /me`
- 9:38 PM Yolanda Pettibone: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "In plan A, who can open the counseling folder afterward, and what happens to the old Carthage PC? I won't have it wiped until I've seen every file on the new..." [S1:9]

### Mon, Apr 5, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yolanda, only you and your three counselors, each with a second sign-in step, and every open is logged where you can read it. The old PC stays powered off in..." [S1:9]

### Tue, Apr 6, 2027

- 9:33 AM Joyce Armistead: `POST /t/{org}/docs` "irs-determination-letter-open-door.pdf" [S1:3]
- 9:33 AM Joyce Armistead: `POST /t/{org}/docs/{doc:irs}/done?p={project:main}`

### Wed, Apr 7, 2027

- 11:20 AM Cassius Moorehead: `GET /me`
- 11:24 AM Cassius Moorehead: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "how long would the pantry computers be down. we cant miss a distribution, 140 families come on thursdays. and can the check in pc stay, volunteers know how i..." [S1:10]
- 12:02 PM Pradeep Tathineni: `GET /me`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Cassius, I'll only touch the pantry on a Monday, Wednesday or Friday, and each machine is down about an hour. The check-in PC is one of the ones that can sta..." [S1:10]

### Fri, Apr 9, 2027

- 4:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "finance-committee-summary-april-13.pdf"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:summary}/done?p={project:main}`
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Orville, the two-page summary for Tuesday is in the file: what each option costs, what Open Door buys itself, and what the Rotary grant can cover. A needs a ..."

### Mon, Apr 12, 2027

- 10:44 AM Joyce Armistead: `GET /me`
- 10:52 AM Joyce Armistead: `POST /t/{org}/docs` "domain-letter-signed-neil-gannon.pdf" [S1:2]
- 10:53 AM Joyce Armistead: `POST /t/{org}/docs/{doc:neilsigned}/done?p={project:main}`

### Tue, Apr 13, 2027

- 6:34 PM Pradeep Tathineni: Pradeep dials in to the finance committee for twenty minutes; members ask about the monthly cost after the first year, and whether Rotary will accept a consulting reimbursement.
- 10:52 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "The committee voted yes on plan A, with a ceiling of $18,500 for fees, equipment and any change. Two conditions: the Carthage client folder doesn't move unti..."

### Wed, Apr 14, 2027

- 11:20 AM Lenore Haverstick: `GET /me`
- 11:24 AM Lenore Haverstick: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 11:31 AM Lenore Haverstick: `POST /t/{org}/agreement/sign`
- 11:36 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 11:44 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Signed. Start with the Microsoft account and the mail, and ask Joyce before you touch any computer, because she knows who is in a meeting."
- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote1}`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "Orville, the $3,420 deposit invoice is issued. If you ever get an email telling you my payment details changed, please ignore it and phone me, I'd rather you..."

### Thu, Apr 15, 2027

- 8:25 AM Pradeep Tathineni: `GET /me`
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Keys and mail"
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Computers"
- 8:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Files, backup and handover"
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Mail"
- 8:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Sign-in and security"
- 8:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Computers"
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Files and backup"
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Carthage"
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Pantry"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Waiting on someone else"
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The account is Open Door's, and every mailbox has moved"
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Every computer is on Windows 11 Pro and managed"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Files in SharePoint, a restore proven, scanning works"
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Written runbook and trained staff"
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take over the 2019 Microsoft account and make Open Door its owner" [S1:2]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Print two emergency administrator logins and seal them in the fireproof box" [S1:4]
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Validate the nonprofit status with Microsoft and give nine people the right licence" [S1:3]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second sign-in step, access rules and mail threat policies for everyone" [S1:4]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the twelve mailboxes with their calendars and contacts" [S1:2]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1: Joyce and Lenore" [S1:2]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2: the four people at Carthage" [S1:2]
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3: pantry, advocate, development, and the shared mailboxes" [S1:2]
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Point opendoorjoplin.org's mail at Microsoft and publish the sender checks" [S1:1]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Fri, Apr 16, 2027

- 9:02 AM Joyce Armistead: `GET /me`
- 9:37 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tlic}/comments` "I started Microsoft's nonprofit form with the IRS letter. It says our status expired in October 2024 and re-validation goes through TechSoup, ten business da..." [S1:3]
- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlic}`
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tlic}/comments` "Thanks, Joyce. While TechSoup checks, I'd buy the seven Premium seats month to month at the regular price, $154 for the first month, and move them to the non..." [S1:3]
- 8:46 PM Orville Tamblyn: `GET /me`
- 8:52 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{item:tlic}/comments` "One month at $154 is nothing next to waiting. Put it on the office card and have Joyce keep the receipt; I'll ask Microsoft for a credit once TechSoup clears."

### Mon, Apr 19, 2027

- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft administrator takeover case filed, DNS proof requested from Bryce" [S1:2]
- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttenant}`
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tenant}/comments` "I filed Microsoft's administrator takeover request for the 2019 account today and sent Bryce the exact TXT record they want added to the domain. Microsoft sa..." [S1:2]

### Tue, Apr 20, 2027

- 10:12 AM Bryce Lundgren: Bryce adds the TXT record in the control panel of the website's DNS zone and replies to the ticket that it is done. [S1:2]

### Thu, Apr 22, 2027

- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:10 PM Pradeep Tathineni: Microsoft's support agent writes back that the TXT record is not visible; a lookup shows the domain's nameservers belong to the registrar's reseller, not the zone Bryce edited. [S1:2]
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Traced the DNS to the reseller's nameservers and asked Bryce to redo the record"
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "The record went into the wrong zone, which is nobody's fault but costs us a week. Bryce can only edit the right one on Monday. I'm moving the takeover date t..."
- 1:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttenant}`

### Fri, Apr 23, 2027

- 7:20 AM Lenore Haverstick: `GET /me`
- 7:26 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "Joyce says the date slid a week. Is June 1 still safe? I report to the board on May 18 and I'd like to be able to say the mail has moved."
- 12:42 PM Pradeep Tathineni: `GET /me`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "Yes. June 1 is the hard date and we have about two weeks of slack after this slip. I'm also asking Bryce for a full copy of every mailbox so a worst case sti..." [S1:1]

### Mon, Apr 26, 2027

- 10:14 AM Bryce Lundgren: Bryce logs in to the reseller's DNS panel and adds the TXT record to the zone that is really in use, then tells Pradeep it is live. [S1:2]

### Tue, Apr 27, 2027

- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:26 PM Pradeep Tathineni: Microsoft verifies the record and starts the administrator takeover, with a two-day waiting period before the old administrator could object. [S1:2]

### Thu, Apr 29, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account taken over, Neil's login removed, Lenore and Joyce made administrators, emergency pair created" [S1:2]
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttenant}`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tenant}/comments` "The account is Open Door's. Neil's login is gone, Lenore and Joyce are the two administrators and each registered a phone, and I'm a delegated administrator...." [S1:2]

### Fri, Apr 30, 2027

- 9:10 AM Joyce Armistead: `GET /me`
- 9:18 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tlic}/comments` "TechSoup emailed this morning that we're validated, and Microsoft's page now shows the nonprofit offers. Do you want to be on the phone while I change the se..." [S1:3]
- 12:35 PM Pradeep Tathineni: `GET /me`
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Licences: nonprofit Premium and Basic ordered with Joyce on a shared screen, seats assigned" [S1:3]
- 12:53 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlic}`
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tlic}/comments` "Done by phone with Joyce: seven Premium at $5.50 and two Basic at no charge, billed to the office card. We never needed the month at the regular price, Orvil..." [S1:3]

### Mon, May 3, 2027

- 8:02 AM Pradeep Tathineni: `GET /me`
- 8:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive. [S1:7]
- 8:14 AM Pradeep Tathineni: Pradeep orders six OptiPlex Micro desktops on neon1's Dell business account; checkout adds Missouri sales tax because Open Door's exemption certificate is not on file. [S1:7]
- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pdesk}` [S1:7]
- 8:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pdesk}/comments` "Ordered today, Dell says delivery by May 17. Joyce, the checkout added Missouri sales tax; does Open Door have the state's tax-exempt certificate on file? If..."

### Tue, May 4, 2027

- 8:18 AM Joyce Armistead: `GET /me`
- 8:25 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:pdesk}/comments` "Yes, there's a Department of Revenue letter from 2016 in the blue folder. I never knew we could skip sales tax on equipment, nobody told us."
- 3:20 PM Cassius Moorehead: `GET /me`
- 3:26 PM Cassius Moorehead: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "ok so the authenticator app wont go on my phone, its a flip phone. do i have to buy a smartphone for this, the pantry cant pay for that" [S1:4]
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1}`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second sign-in step, access rules and threat policies on for nine people; wave 1 mailboxes copied and checked" [S1:4]

### Wed, May 5, 2027

- 8:20 AM Joyce Armistead: `GET /me`
- 8:28 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Both my inbox and calendar are there, and the Rotary emails are still in the right folder. My Outlook at the desk keeps asking for the password and then says..." [S1:7]
- 8:52 AM Pradeep Tathineni: `GET /me`
- 8:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "That's the old Outlook 2013 on your desk, Joyce. It can't do the second sign-in step. Your Premium licence includes the current Outlook, so I'll install it a..." [S1:7]
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "No smartphone needed, Cassius. I'm buying two hardware keys that plug into the pantry PC and take the place of the code, about $55 each. Lenore has to agree ..." [S1:4]
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two USB security keys for people who can't use a phone app" [S1:4]
- 9:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pbox}`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/docs` "dell-invoice-4471-1029.pdf"
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:dell}/done?p={project:main}`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/docs` "staples-receipt-document-box.jpg"
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:boxr}/done?p={project:main}`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw1}/issue`
- 8:02 PM Orville Tamblyn: `GET /me`
- 8:06 PM Orville Tamblyn: `GET /t/{org}/projects/{project:main}/items/{invoice:hw1}/comments` **(gap)** not recorded: invoice.opened.
- 8:14 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{invoice:hw1}/comments` "The Dell tax line shouldn't be there, we're exempt, so I'll hold the check for the credit rather than pay tax and chase a refund. Rotary needs the order numb..."

### Thu, May 6, 2027

- 7:10 AM Lenore Haverstick: `GET /me`
- 7:16 AM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:pkeys}/agree`
- 12:14 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:hw1}/comments` "Orville, understood. Dell says the refund posts within ten days of getting the certificate, which Joyce sent Tuesday. When it does I'll issue a credit for th..."

### Fri, May 7, 2027

- 8:12 AM Pradeep Tathineni: `GET /me`
- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pkeys}`
- 4:10 PM Joyce Armistead: `GET /me`
- 4:15 PM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tbreak}/comments` "I printed both sheets and sealed them in the box. It's in the supply closet behind the paper towels, and only Lenore and I know that."

### Mon, May 10, 2027

- 8:05 AM Pradeep Tathineni: `GET /me`
- 8:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2}`
- 2:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2: four Carthage mailboxes copied and checked, host export encrypted and stored where only Lenore can open it" [S1:2]
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "The four Carthage mailboxes are copied, and nothing shows to the counselors until Friday's cutover. The host's full export is encrypted and sits in a folder ..." [S1:9]
- 9:05 PM Yolanda Pettibone: `GET /me`
- 9:11 PM Yolanda Pettibone: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "Please tell the counselors not to clear out their inboxes this week. Beth keeps her intake templates as drafts in her mailbox and I would hate for them to va..." [S1:2]

### Tue, May 11, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w3}`
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "info@ is 31 GB and the host passes about 2 GB a day, which would take until May 19. I'm asking Bryce for a full backup file instead, so I can load it into Mi..." [S1:2]

### Wed, May 12, 2027

- 1:31 PM Pradeep Tathineni: `GET /me`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/events` "Mail cutover: Bryce switches the mail records to Microsoft"
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Cutover is Friday at 4:15 pm. Until then nothing changes for you. Afterward, close and reopen Outlook and tell Joyce if anything looks missing. The old host ..."

### Thu, May 13, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Bryce Lundgren: Bryce asks to start his edit at 4:45 instead of 4:15 because he covers the support desk until then. [S1:2]
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/events/{event:cut}`

### Fri, May 14, 2027

- 3:50 PM Pradeep Tathineni: `GET /me`
- 4:45 PM Bryce Lundgren: Bryce edits the MX, SPF and DKIM records at 4:45 on Friday and replies that they are saved; Microsoft picks up Pradeep's first outside test message two minutes later. [S1:2]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover: records switched, mail flow tested from outside, Outlook rebuilt on the Main Street desks" [S1:2]
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdns}/comments` "The records are live and mail is arriving in Microsoft. I sent tests to three outside addresses and a funder's server accepted them. The old plan stays on un..." [S1:2]
- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdns}`
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1}`
- 5:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2}`
- 5:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsec}`

### Mon, May 17, 2027

- 8:08 AM Joyce Armistead: `GET /me`
- 8:15 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tdns}/comments` "Three donors told me this morning they never got their online giving receipts since Friday, and one called the church office worried. They come from the Quic..." [S1:2]
- 8:50 AM Pradeep Tathineni: `GET /me`
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdns}/comments` "Found it: QuickBooks sends the receipts on Open Door's behalf, and the new sender record doesn't list it, so Microsoft's filter junks them. I've asked Bryce ..." [S1:2]
- 1:20 PM Pradeep Tathineni: Dell posts the sales tax refund to neon1's business account after the exemption letter is processed. `POST /t/{org}/projects/{project:main}/invoices`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr1}/issue`
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:hw1}/comments` "Orville, Dell's refund posted this morning, so I've issued a credit for $426.62. The equipment invoice now comes to $5,098.99, due May 20."

### Tue, May 18, 2027

- 10:35 AM Bryce Lundgren: Bryce adds QuickBooks' sending servers to the domain's SPF record on Tuesday morning, and Pradeep's test receipt reaches an outside inbox instead of junk. [S1:2]

### Wed, May 19, 2027

- 7:35 AM Cassius Moorehead: `GET /me`
- 7:42 AM Cassius Moorehead: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "my volunteer shift calendar is empty. it lived in thunderbird on the pantry pc and 30 volunteers use it for tuesday and thursday, can you get it back" [S1:2]
- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "I found the old Thunderbird profile on the pantry PC and the calendar is still in it. I'll load it into a shared calendar that the volunteers can see, and ke..." [S1:2]

### Thu, May 20, 2027

- 8:15 AM Pradeep Tathineni: `GET /me`
- 8:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "info@ history imported from the host backup, pantry volunteer calendar recovered into a shared calendar" [S1:2]
- 8:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w3}`
- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmove}`

### Fri, May 21, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: Orville's check 3187 arrives at neon1's mailing address on Friday morning, mailed Wednesday after the Dell credit. `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw1}/payments`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mail and the Microsoft account are done, five weeks after signature" [S1:2]

### Mon, May 24, 2027

- 8:18 AM Pradeep Tathineni: `GET /me`
- 8:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check all fourteen computers against Windows 11 and write down what each one is" [S1:10]
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Set up the new desktops and swap them one site at a time, Main Street first" [S1:7]
- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Enrol every computer in Intune with disk encryption, updates and a screen-lock rule" [S1:5]
- 8:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:10 AM Joyce Armistead: Six Dell boxes land at the Main Street front desk on Monday; Joyce stacks them in the supply closet and notices that one carton label says 8 GB. [S1:7]

### Tue, May 25, 2027

- 9:05 AM 1NEON: The nightly reminder job finds the $3,420 deposit invoice still open, 26 days after its April 29 due date. `JOB overdue`
- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: Pradeep spends Tuesday at Main Street with Joyce reading each computer's system page; two that were counted as upgrades turn out to have 7th-generation processors Windows 11 won't accept. `POST /t/{org}/projects/{project:main}/items` "Main Street on site: every system page read with the processor generation, two computers that cannot take Windows 11 found" [S1:10]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two more desktops: the Carthage intake PC and the Main Street reception PC have 7th-generation processors" [S1:10]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two more Dell OptiPlex Micro desktops for the Carthage intake PC and the Main Street reception PC" [S1:7]
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Lenore, this is $450 in fees plus about $1,678 of equipment at cost. With it the total comes to about $19,200 against the committee's $18,500 ceiling, so you..." **(gap)** no email to lenore.

### Wed, May 26, 2027

- 8:20 AM Joyce Armistead: `GET /me`
- 8:26 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{invoice:dep}/comments` "Orville gave me his check for the deposit on April 21 to mail with the office mail, and I found it under my stapler yesterday after the reminder came. I'm so..."
- 12:28 PM Lenore Haverstick: `GET /me`
- 12:34 PM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 12:39 PM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:p2desk}/agree` (workaround) One change and its two desktops take two separate approvals, each with its own sign-in confirmation and initials, though Lenore is agreeing to one decision..

### Fri, May 28, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:27 AM Pradeep Tathineni: Orville's April 21 deposit check reaches neon1's mailing address on Friday morning. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Wed, Jun 2, 2027

- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pwin}` [S1:7]
- 3:05 PM Pradeep Tathineni: Pradeep works at the pantry on a Wednesday, the one weekday with no distribution: two new desktops in, the check-in PC upgraded, Cassius's security key registered. `POST /t/{org}/projects/{project:main}/items` "Pantry: two new desktops in, check-in PC upgraded to Pro and encrypted, Cassius's key registered" [S1:7]

### Mon, Jun 7, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: Monday at Carthage, with no sessions running: Pradeep replaces two desktops, upgrades two others, and boxes the old ones unopened in Yolanda's closet. `POST /t/{org}/projects/{project:main}/items` "Carthage: Beth's and Rosa's desktops replaced, Yolanda's and Andre's upgraded to Pro and encrypted, old ones boxed" [S1:7]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:counsel}/comments` "Yolanda, while swapping Beth's and Rosa's desktops I saw a folder of about a dozen note drafts on each of the old computers. I did not open or copy them. The..." [S1:9]
- 9:20 PM Yolanda Pettibone: `GET /me`
- 9:26 PM Yolanda Pettibone: `POST /t/{org}/projects/{project:main}/items/{item:counsel}/comments` "Thank you for not opening them. Beth, Rosa and I will go through them on a Monday and put them where they belong. The boxes stay in my closet until I write h..." [S1:9]

### Tue, Jun 8, 2027

- 9:40 PM Orville Tamblyn: `GET /me`
- 9:46 PM Orville Tamblyn: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "The committee raised the ceiling to $20,000 for fees, equipment and changes, and asked that every update carry one running total. Go ahead and order the two ..."

### Wed, Jun 9, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p2desk}` [S1:7]

### Wed, Jun 23, 2027

- 8:50 AM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: Pradeep swaps the last two desktops, Carthage's intake PC in the morning and reception after lunch; Dell has already replaced the unit that shipped with 8 GB. `POST /t/{org}/projects/{project:main}/items` "Intune rules and encryption on all fourteen computers; last two desktops swapped at Carthage and reception" [S1:5]
- 3:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnew}`
- 3:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tintune}`

### Fri, Jun 25, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:files}`
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:fleet}`
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Fri, Jul 2, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw2}/issue`

### Mon, Jul 12, 2027

- 8:12 AM Pradeep Tathineni: `GET /me`
- 8:20 AM Pradeep Tathineni: Orville's first-Wednesday checks for the progress invoice and the second equipment invoice arrive together in Monday's mail. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 8:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw2}/payments`
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the SharePoint sites: shared files for everyone, a separate site for counseling, and scan to email" [S1:8]
- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Back up mail, OneDrive and SharePoint, then restore one of each while Joyce and Yolanda watch" [S1:6]

### Thu, Jul 15, 2027

- 2:10 PM Pradeep Tathineni: `GET /me`
- 2:22 PM Pradeep Tathineni: The copier lease company's technician visits Main Street on Thursday and enters the mail address Pradeep gave him; the pantry scanner needs only a new cable and a setting. `POST /t/{org}/projects/{project:main}/items` "Scan to email: copier and pantry scanner sending through the Microsoft mail endpoint, sender record updated" [S1:8]

### Wed, Jul 21, 2027

- 9:40 AM Joyce Armistead: `GET /me`
- 9:46 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tshare}/comments` "I searched for the word intake to find a form, and six file names with family surnames came up from a site called Counseling. I didn't open any of them. I'm ..." [S1:9]
- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "SharePoint: shared site and restricted counseling site built, Main Street and pantry folders moved, Carthage folder copied" [S1:8]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six counseling file names showed in Joyce's search for 38 minutes" [S1:9]
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Yolanda and Lenore: the agreement says I tell you within 48 hours, so I'm telling you in the first hour. Names only, no file was opened, and the search fix i..." **(gap)** no email to yolanda, lenore. [S1:9]

### Mon, Jul 26, 2027

- 9:10 PM Yolanda Pettibone: `GET /me`
- 9:17 PM Yolanda Pettibone: `POST /t/{org}/projects/{project:main}/items/{item:counsel}/comments` "Beth, Rosa and I went through every note draft and the whole Carthage folder on Monday. It all lives in the counseling site now, and I opened four files myse..." [S1:9]

### Wed, Jul 28, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:14 AM Pradeep Tathineni: Pradeep wipes the eight replaced computers, then restores a mailbox, a OneDrive folder and the counseling site while Joyce and Yolanda watch on a video call. `POST /t/{org}/projects/{project:main}/items` "Eight replaced computers wiped with certificates; restore of a mailbox, a folder and the counseling site shown to Joyce and Yolanda" [S1:6]
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tback}`
- 9:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tshare}`

### Mon, Aug 2, 2027

- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joining, leaving, a lost phone, and who holds each login" [S1:5]
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Observing: everything is in place, and the running total is $19,231.99 of the $20,000 ceiling"

### Mon, Aug 9, 2027

- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joyce runs people and computers from the runbook, and Yolanda owns who can open the counseling site" [S1:5]
- 8:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Aug 12, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A monthly look at patches, backups and licences through September"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Tue, Aug 17, 2027

- 9:35 PM Lenore Haverstick: `GET /me`
- 9:42 PM Lenore Haverstick: `POST /t/{org}/projects/{project:main}/items/{item:h1}/accept`

### Mon, Aug 23, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:46 AM Pradeep Tathineni: Orville's third-Wednesday check for the final invoice, dated August 18, arrives in Monday's mail. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Sep 1, 2027

- 8:25 AM Joyce Armistead: `GET /me`
- 8:31 AM Joyce Armistead: `POST /t/{org}/projects/{project:main}/items/{item:tshare}/comments` "Scan to email stopped on Monday night. The copier says it can't connect to the server, and Lenore has a stack of board papers she wants as a PDF." [S1:8]
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scan to email repaired after the office's internet address changed" [S1:8]
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tshare}/comments` "The cable company changed the office's public address on Monday, and the copier's permission was tied to the old one. I added the new address and wrote the s..." [S1:8]

### Thu, Sep 16, 2027

- 9:20 AM Pradeep Tathineni: Lenore tells Pradeep by phone that Open Door wants the care plan from October: two hours a month, with Joyce as the one who calls. `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Fri, Sep 24, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked and what I would do differently"
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
