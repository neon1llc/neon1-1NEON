# TSP-E10: A hotel Wi-Fi call becomes a year of backups, a router that never ships and an office network nobody will document

Quinn Travel Research (3 staff, one office suite in Boston, a principal who is abroad most weeks), tech support, chaos, full -> core workflow, 2027-01-07 to 2028-01-19.

A travel researcher calls from a Tokyo hotel forty minutes before a client meeting. The quick fix works and exposes a dying backup disk, an old tablet still signed in, and an office network its provider will not describe. The replacement kit slips for months: a router back-ordered, then discontinued, then shipped wrong. The principal hands decisions to a new director, an office project ends for want of access, the workflow drops from Full to Core, and the last invoice is disputed.

Replay: 737 events, 689 calls. 663 native, 22 workaround, 8 gap, 44 outside 1NEON. 0 access events missing.

Access records: 13. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni | super | lead_engineer |  |
| Alex Quinn, Principal | admin | sponsor, decision_maker | Abroad most weeks and changes time zone weekly; does everything on an iPhone between meetings. Decides fast, reads little. Steps back from running the firm from late February to August. |
| Morgan Lee, Research Associate and Office Manager | editor | stakeholder | In the Boston office 9 to 5. English is her second language; she writes short, careful lines and asks for short written steps back. Will not let a disk be wiped until she has seen a restore work. |
| Cecilia Park, Operations Director from March 2027 | admin | decision_maker | Windows laptop, office hours, new to every device in the firm. Wants each cost approved before it is spent and says no in one sentence. |
| Theo Bell, Research Assistant until February 2027 | editor | stakeholder | Leaves the firm February 5. Kept personal files in the same cloud account as work, on a tablet he took home. |
| Pat Ellis, Local technician, one week in April | editor | tech_contact | Hired by Cecilia for one week of on-site visits. Writes what he saw and where; not licensed for electrical work. |
| Mara James, Local technician, September to November | editor | tech_contact | On site in Boston by appointment, afternoons. Tests before she reports and gives numbers. |
| Jamie Rios, Account technician, Northstar Managed IT | outside 1NEON | vendor | Runs the office network under an older support contract. Shares nothing without written authority and a fee, and answers by email. |
| Eileen Ward, Business support, HarborLink Wireless | outside 1NEON | vendor | Speaks only to the account holder, by phone, after a one-time code. |
| Luis Moreno, Sales, Packet House Supply | outside 1NEON | vendor | Stock changes daily and so do his answers. |
| Dana Cho, Analyst at one of Quinn's clients | outside 1NEON | stakeholder | Works for the client, not for Quinn. Shares one folder with Alex and notices when it changes. |

## Sources

- **S1** [U.S. Government Accountability Office, audit report on a failed system replacement (GAO-24-107223, September 2024)](https://www.gao.gov/products/gao-24-107223) (large)
  1. "In 2013, the Bureau tried to modernize a critical IT system it uses to track oil and gas activities."
  2. "BLM declared it a failure in 2021."
  3. "the new system required an additional 564,770 hours of labor to complete tasks in 2021 alone"
  4. "costing over $19 million in lost productivity"
  5. "Interior could not use the new system as the system of record"
  6. "relying instead on paper records"
  7. "the system cost at least $40 million—triple BLM's original estimate"
  8. "was fully deployed 4 years later than planned"
  9. "BLM did not have an approved baseline for the system until over 2 years into the effort"
  10. "BLM has started a new initiative intended to replace the system"

## Log

### Thu, Jan 7, 2027

- 8:18 AM Alex Quinn: Alex Quinn phones a number a colleague gave him. It is 10:14 pm in Tokyo, a Boston client call starts in forty minutes, and the MacBook says 'No Internet Connection' on the hotel Wi-Fi.
- 8:21 AM Pradeep Tathineni: Pradeep has Alex read the address in the browser bar aloud. The hotel's sign-in page never loads: the company VPN starts first and swallows it.
- 8:44 AM Alex Quinn: With the VPN paused the hotel page appears, refuses the saved password, and takes the one from the booking email. Wi-Fi connects and still nothing resolves for six minutes. [S1:3]
- 9:08 AM Pradeep Tathineni: The VPN then fails by itself: its saved profile points at a gateway the firm retired last year. Pradeep offers a fifteen-minute screen share to replace the address.
- 9:21 AM Alex Quinn: Alex asks whether the screen share is recorded. Told no, he agrees to a live session only and keeps the pointer where he can see it. **(gap)** A remote session leaves no record in the portal: when it started and ended, that the client agreed to share the screen, and that nothing was recorded..
- 9:52 AM Alex Quinn: The VPN reconnects eleven minutes later. Alex joins the client call from the MacBook with two minutes to spare; video and the shared documents both load. [S1:3]
- 10:01 AM Pradeep Tathineni: `GET /me`
- 10:04 AM Pradeep Tathineni: While Alex is in his meeting, Pradeep sets up the organization so the morning's work has somewhere to be quoted and signed. `POST /orgs` "Quinn Travel Research"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects` "Hotel Wi-Fi and VPN before a client call"
- 10:17 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:fix}`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/quote` "Get the MacBook onto the hotel Wi-Fi and the company VPN"
- 10:23 AM Alex Quinn: Alex opens the invitation on his iPhone in the hotel lobby. The approve button sits under a long agreement he has to scroll through with his thumb. `GET /me`
- 10:26 AM Alex Quinn: `GET /t/{org}/projects/{project:fix}`
- 10:33 AM Alex Quinn: He tries to approve the quote first and is told the service agreement comes before any approval, once. `POST /t/{org}/projects/{project:fix}/items/{item:fixq}/approve`
- 10:37 AM Alex Quinn: `GET /t/{org}/agreement`
- 10:40 AM Alex Quinn: `POST /t/{org}/agreement/sign`
- 10:41 AM Alex Quinn: `GET /t/{org}/billing/method`
- 10:41 AM Alex Quinn: Saving a card normally opens Stripe's hosted page; a replay can't drive it, so dev's stand-in saves Stripe's test card. `POST /t/{org}/dev/pay-method` **(gap)** expected 200, got 404.
- 10:46 AM Alex Quinn: Back at the quote he types 'Alex', the way he signs everything, and the signature is refused for not matching the name on his account. `POST /t/{org}/projects/{project:fix}/items/{item:fixq}/approve`
- 10:53 AM Alex Quinn: `POST /t/{org}/projects/{project:fix}/items/{item:fixq}/approve`
- 10:58 AM Pradeep Tathineni: `GET /me`
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items` "Hotel sign-in page reached with the VPN paused, DNS cleared, retired gateway replaced in the VPN profile"
- 11:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:fix}/items/{item:fixstep}` "Alex is on the hotel Wi-Fi and the company VPN from the MacBook, and joined his client call. Order to connect in, for next time: join the hotel network, sign..."
- 11:11 AM Alex Quinn: `POST /t/{org}/projects/{project:fix}/handover/accept` **(gap)** not recorded: payment.held.
- 11:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:fix}`
- 11:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:fix}/invoices/{invoice:fixinv}`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices/{invoice:fixinv}/issue` **(gap)** not recorded: payment.received.
- 11:24 AM Alex Quinn: Alex's saved card is charged the $495 from the hold the moment Pradeep issues the invoice; the receipt arrives on his phone before he reaches the hotel's meeting room. [S1:7]
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/move`
- 11:38 AM Alex Quinn: `POST /t/{org}/projects/{project:fix}/items` "While you are there: my backup disk has not finished a backup in three weeks" [S1:1]
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items/{item:fixmore}/comments` "I can, but not inside this morning's $495. A backup that has failed for three weeks, a travel router and, from what you said on the phone, the office Wi-Fi a..." (workaround) A quick fix holds one quote and one signature, so the follow-on request is answered in a comment and re-entered by hand in a new project..

### Fri, Jan 8, 2027

- 9:07 AM Morgan Lee: Morgan Lee emails from the Boston office: the backup disk Alex left on her desk in December clicks twice when plugged in, and she asks him not to try another restore from it. [S1:2]
- 9:24 AM Alex Quinn: Alex calls from a layover, on his way home to Boston for four days. The disk he carries is a 2 TB encrypted portable drive; the one on Morgan's desk is its older twin. [S1:1]
- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects` "Backup, travel kit and office Wi-Fi"
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup has not completed in 18 days, the spare disk clicks, and the travel router rejects the security key" [S1:1]
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A backup that has been restored from"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A travel kit that connects on hotel networks"
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The office Wi-Fi written down"
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:48 AM Alex Quinn: `GET /me`
- 10:51 AM Alex Quinn: `GET /t/{org}/projects/{project:main}`
- 10:54 AM Alex Quinn: `PATCH /t/{org}/projects/{project:main}`
- 11:00 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Scope, so we do not argue later. Backup recovery, the travel kit, the office Wi-Fi. Not my personal phone, not my home network, not my partner's laptop. If i..."
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scoping call with Alex from his layover, three deliverables set, first questions to Morgan about the spare disk"
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/events` "Backup assessment with Alex, two hours, before his flight"
- 2:05 PM Morgan Lee: Morgan opens the invitation at her desk and reads the whole request with a dictionary tab open beside it. `GET /me`
- 2:09 PM Morgan Lee: `GET /t/{org}/projects/{project:main}`
- 2:13 PM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Hello, I am Morgan. The spare disk is on my desk, I did not plug it again after the clicks. Please do not erase any disk before I see one file come back from..." [S1:5]

### Sat, Jan 9, 2027

- 6:07 PM Alex Quinn: Saturday evening at home in Boston. Alex answers on his phone from the couch. `GET /me`
- 6:12 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items` "Office Wi-Fi review: sometime this month is fine"

### Sun, Jan 10, 2027

- 1:27 PM Alex Quinn: `GET /me`
- 1:32 PM Alex Quinn: Sunday. Alex screenshots the backup app's error for Pradeep, whole screen, menu bar and all. `POST /t/{org}/docs` "backup-status.png"
- 1:35 PM Alex Quinn: `POST /t/{org}/docs/{doc:shot1}/done?p={project:main}`
- 2:02 PM Pradeep Tathineni: `GET /me`
- 2:04 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:shot1}/download?p={project:main}`
- 2:12 PM Pradeep Tathineni: The menu bar in the screenshot shows a notification with a full email address. It is one of Quinn's clients', not Alex's. `DELETE /t/{org}/docs/{doc:shot1}?p={project:main}`
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A client's email address was visible in an uploaded screenshot for 44 minutes" (workaround) A picture cannot be cropped or blurred where it sits; the only remedy is to delete the file and ask for another, and the deletion carries no reason.. [S1:6]
- 2:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:officeask}/triage`

### Mon, Jan 11, 2027

- 9:14 AM Pradeep Tathineni: `GET /me`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A cropped picture of the backup error: just the window with the error code" [S1:1]
- 9:40 AM Alex Quinn: `POST /t/{org}/docs` "backup-error-cropped.png"
- 9:42 AM Alex Quinn: `POST /t/{org}/docs/{doc:shot2}/done?p={project:main}`
- 10:25 AM Pradeep Tathineni: At the office with both disks on the bench. The travelling disk reports two sectors waiting to be remapped and 91 percent of its rated life used; the spare will not mount at all. [S1:2]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Travelling backup disk: 2 TB encrypted portable drive, bought 2022" [S1:2]
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spare backup disk in the Boston office: same model, bought 2021"
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Both copies of the backup are failing at once, and the newest good copy is 18 days old" [S1:2]
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: back up to the cloud only"
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: a second disk kept in step with the first" [S1:7]
- 11:20 AM Alex Quinn: `GET /me`
- 11:27 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:o1}/comments` "No to cloud only. Half the hotels I stay in cap uploads at 2 GB a day and some block backup services outright. I would be three months behind before the firs..."
- 11:42 AM Morgan Lee: `GET /me`
- 11:46 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:o2}/comments` "I do not like B. Two disks, one in Alex bag and one in this office. If the office has fire or the bag is stolen with the laptop, it is the same problem we ha..."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Both disks tested at the office: one failing, one dead; three backup options drafted with Alex and Morgan"

### Tue, Jan 12, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o1}`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o2}`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: off-site backup with a local copy, a travel kit for hotel networks, the office Wi-Fi written down" [S1:10]
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 10:31 AM Cecilia Park: Cecilia Park, who joins Quinn in March, is in the office for the day. She picks up Alex's shared iPad, finds the proposal open under his sign-in, and is about to press approve.
- 10:44 AM Alex Quinn: Alex takes the iPad back. Cecilia has no account and no authority yet, he tells Pradeep by phone, and asks him to disregard anything that arrives in the next hour. **(gap)** An approval is tied to the account that is signed in, so on a shared, unlocked device anyone holding it could have signed as Alex; the typed name is the only check..
- 11:02 AM Alex Quinn: Alex signs from the airport lounge at Logan with his boarding pass in the other hand. `GET /me`
- 11:07 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:o3}/approve`
- 11:16 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:o3}/approve`
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 11:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.
- 12:10 PM Alex Quinn: Alex pays the $3,150 by card at the gate and his bank declines it as an unusual amount. A second card takes half; he boards with $1,575 still owing. **(gap)** A declined card leaves nothing on the invoice: neither Alex nor Pradeep can see in the portal that an attempt was made or why it failed..
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Option C written from yesterday's objections, proposal issued, deposit invoice checked"

### Wed, Jan 13, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:43 AM Pradeep Tathineni: The other half arrives overnight by wire from Quinn's business account. Pradeep will buy nothing until the deposit shows zero owing, and now it does. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take a read-only image of the travelling disk before anything else touches it"
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore test every Friday for four weeks: one named file, on a second machine, checked" [S1:5]

### Thu, Jan 14, 2027

- 8:55 AM Morgan Lee: `GET /me`
- 9:03 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items` "Old iPad in the supply drawer is still inside the backup account"
- 9:30 AM Theo Bell: Theo Bell, three weeks from leaving the firm, opens the invitation because Morgan asked him whose the iPad is. `GET /me`
- 9:34 AM Theo Bell: `GET /t/{org}/projects/{project:main}`
- 9:36 AM Theo Bell: `POST /t/{org}/projects/{project:main}/items/{item:ipad}/comments` "That iPad is the one I used for the 2025 field surveys. I have the newer tablet at home, same account. Fair warning, some of my own photos and my lease are i..."
- 10:15 AM Alex Quinn: Alex is in Singapore now, thirteen hours ahead. Pradeep writes the client's local time into each note because the portal shows only his own. `GET /me`
- 10:24 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Router problem in one line: it only does WPA2 and it cannot get past hotel pages that change their code every day. I have been tethering to my phone for a ye..." (workaround) Each person's times show in the reader's own zone, and nothing says where a travelling client is today, so Pradeep types 'Singapore, 11:15 pm' into his notes by hand.. [S1:5]
- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ipad}/triage`
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:image}/comments` "The image is taken, 1.82 TB read with 14 unreadable blocks. On the image, the file system is damaged: the folder list for anything after December 24 cannot b..." [S1:2]
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:image}`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recovery shop: rebuild the damaged file system from the disk image"
- 1:12 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:shop}/agree`
- 1:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:shop}`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read-only image of the travelling disk taken and tested; file system damage found; recovery shop engaged"

### Sat, Jan 16, 2027

- 4:28 PM Pradeep Tathineni: Saturday. The recovery shop hands back 412 GB of files in their folders. The newest folder, a client deliverable Alex was working on in Tokyo, is not among them. [S1:2]

### Sun, Jan 17, 2027

- 9:16 AM Alex Quinn: Sunday morning in Boston, Sunday night in Singapore. Alex checks the recovered files from his hotel. `GET /me`
- 9:23 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:shop}/comments` "The recovered client folder opens and the December files are all there. But Dana Cho at the client just messaged me: the shared folder we both work in is emp..."
- 9:26 AM Dana Cho: Dana Cho, an analyst at Quinn's client, finds the shared project folder gone from her own laptop and messages Alex before she tells her manager.
- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:shop}/comments` "Found it, and it is not on any disk. The shared folder lives in the cloud sync account, and it was deleted 12 days ago from Alex's MacBook when the failing d..."
- 10:48 AM Dana Cho: Thirty-nine minutes later the folder reappears on Dana's laptop. She opens three spreadsheets, checks the totals against her printouts, and tells Alex it is all there. [S1:6]
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recovered files checked; shared client folder restored from the sync service's 30-day bin and confirmed by the client's analyst"
- 11:01 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:shop}`

### Wed, Jan 20, 2027

- 5:11 PM Alex Quinn: Alex is in the air between Tokyo and Singapore during the first Friday restore window and never sees the reminder.

### Thu, Jan 21, 2027

- 8:26 AM Pradeep Tathineni: `GET /me`
- 8:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:restore}`
- 8:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "First restore test missed: Alex was flying. Moved to Sunday the 24th, 9 am Boston, which is 10 pm in Singapore. Morgan runs the receiving end on the office i..."

### Sun, Jan 24, 2027

- 9:18 AM Alex Quinn: `GET /me`
- 9:23 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Restored the 180 MB test file to the office iMac with Morgan on the phone. Checksum ends 7c2e on both ends. That is one of four."
- 10:05 AM Morgan Lee: `GET /me`
- 10:13 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "The file came back and opens. But the new local disk went off two times when I moved the cable only a little. I did not touch it again. I wrote the times on ..." [S1:6]
- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A replacement USB-C cable for the new local disk" [S1:7]
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First restore test passed with Alex and Morgan; disk disconnects traced to a bent cable connector"

### Mon, Jan 25, 2027

- 1:05 PM Alex Quinn: `GET /me`
- 1:08 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:cable}/agree`
- 1:16 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:cable}/comments` "Fine, buy the cable. Keep the old disk boxed, do not throw it out, I may want the shop to try again for that Tokyo folder's earlier versions."

### Wed, Jan 27, 2027

- 9:19 AM Pradeep Tathineni: `GET /me`
- 9:25 AM Pradeep Tathineni: The first store cancelled the pickup order yesterday when its stock ran out. The same cable from another store is $31 with tax, seven dollars over what Alex initialled. `PATCH /t/{org}/projects/{project:main}/items/{item:cable}`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cable}/comments` "Bought at $31 with tax, not the $24 you initialled: the first store cancelled the order and the second charges more. It is $7, and I am telling you because t..." (workaround) Initials agree to an estimate; when the receipt comes in higher, nothing asks the decision maker again or shows the difference beside the initials..
- 3:20 PM Morgan Lee: `GET /me`
- 3:28 PM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:cable}/comments` "New cable is good. I copied the disk image for 45 minutes and moved the cable three times on purpose. It did not go off." [S1:3]
- 3:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cable}`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cable replaced and tested under a 45-minute transfer"

### Fri, Jan 29, 2027

- 10:14 AM Luis Moreno: Luis Moreno at Packet House Supply tells Pradeep the travel router he specified is back-ordered until March 3, and offers a substitute at $95 more with a single wired port. [S1:8]
- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The travel router is back-ordered to March 3, two days before the travel kit is due"
- 11:35 AM Alex Quinn: `GET /me`
- 11:40 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "No substitute. One port means I choose between the backup dock and the laptop every night, and I will choose the laptop, and then there is no backup again. I..."

### Mon, Feb 1, 2027

- 9:12 AM Alex Quinn: Alex is in Boston for the week. He answers the snoozed office request from the train. `GET /me`
- 9:16 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:officeask}/comments` "Office Wi-Fi can start after February 15 if Northstar gives us a floor plan. Put it somewhere Morgan can follow without wading through my travel stuff."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:officeask}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects` "Office Wi-Fi: what is there and who controls it" (workaround) One signed estimate cannot cover two projects: the office project has no approved option of its own, and its hours are logged on the main project so the 90-hour ceiling still means something..
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Map the office access points and the guest network as they are today"
- 10:12 AM Alex Quinn: `GET /me`
- 10:18 AM Alex Quinn: `GET /t/{org}/projects/{project:office}`
- 10:22 AM Alex Quinn: `PATCH /t/{org}/projects/{project:office}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Second restore test passed Friday the 29th: Morgan picked a 2 GB survey archive, it came back to the office iMac in 11 minutes from the local copy and the ch..."
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second restore test with Morgan; router back-order checked with two other suppliers"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Office project set up; first scan of the suite's networks from the reception desk"

### Wed, Feb 3, 2027

- 2:33 PM Jamie Rios: Jamie Rios at Northstar Managed IT answers the floor plan request: the plan is part of a site survey, and a survey is $600, payable before anything is sent. [S1:9]

### Thu, Feb 4, 2027

- 8:38 AM Alex Quinn: `GET /me`
- 8:45 AM Alex Quinn: `POST /t/{org}/projects/{project:office}/items/{item:map}/comments` "Northstar wants $600 for a survey before they will send a floor plan. That was never in the budget and I am not paying a vendor to tell me what is on my own ..."
- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 1: a 90-minute walk through the office replaces Northstar's paid survey" [S1:9]
- 11:32 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 3:10 PM Theo Bell: Theo's last full day. Morgan has asked him to write down what he remembers about the office network before he goes. `GET /me`
- 3:16 PM Theo Bell: `POST /t/{org}/projects/{project:office}/items/{item:map}/comments` "What I know. The white box in the hallway ceiling was there when we moved in, 2018 I think. There is a second one somewhere near the storage room because my ..." [S1:7]

### Fri, Feb 5, 2027

- 10:17 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Alex Quinn: Alex walks the suite with his iPhone on a video call. Two access points carry stickers reading 'AP-4' and 'Conference'; a third sticker is too worn to read.
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:map}/comments` "From the walkthrough: two access points, labelled AP-4 and Conference, both broadcasting on channel 6 and stepping on each other. I can see the printer on th..." [S1:5]
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Access point 'AP-4', hallway ceiling near reception"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Access point 'Conference', conference room ceiling"
- 3:32 PM Alex Quinn: `GET /me`
- 3:34 PM Alex Quinn: Theo hands in his keys. Alex removes his portal access himself before they go for a farewell drink. `PATCH /t/{org}/members/{user:theo}`
- 3:42 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Third restore done with Morgan before Theo's send-off. She picked the file, I did not know which one. Came back fine. Three of four."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "90-minute office walkthrough by video with Alex, two access points recorded; third restore test"

### Mon, Feb 8, 2027

- 4:16 PM Jamie Rios: With Alex on speaker, Jamie confirms the access point model and nothing else. Which network the printer sits on is 'configuration', and the contract does not cover disclosing it. [S1:5]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Northstar controls the office network and will not say how it is set up" [S1:5]
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Call with Northstar and Alex; model confirmed, configuration refused; risk recorded"

### Tue, Feb 9, 2027

- 11:07 AM Morgan Lee: `GET /me`
- 11:14 AM Morgan Lee: `POST /t/{org}/projects/{project:office}/items` "Printer loses all waiting pages every time it restarts" [S1:8]

### Wed, Feb 10, 2027

- 8:50 AM Pradeep Tathineni: `GET /me`
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn1}/triage`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:r3}/comments` "One more thing visible from outside: the router's sign-in page shows a firmware version two releases behind the maker's current one. I cannot update it, and ..." [S1:6]
- 12:06 PM Alex Quinn: `GET /me`
- 12:10 PM Alex Quinn: `POST /t/{org}/projects/{project:office}/items/{item:r3}/comments` "Written approval sent to Jamie just now: update the router firmware during the lunch closure on Friday the 19th, 12 to 1. Copy is in my sent mail if anyone a..."
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Printer on guest network confirmed; router firmware found two releases behind; request drafted for Alex to send"

### Thu, Feb 11, 2027

- 9:27 AM Jamie Rios: Jamie declines the February 19 window by email. Northstar's on-call technician is away that week and nobody else is allowed to touch a client router.

### Fri, Feb 12, 2027

- 8:24 AM Morgan Lee: `GET /me`
- 8:27 AM Morgan Lee: The building's front desk gives Morgan a floor plan for the whole fourth floor. She uploads it to be helpful. `POST /t/{org}/docs` "floor-4-plan.pdf"
- 8:32 AM Morgan Lee: `POST /t/{org}/docs/{doc:plan}/done?p={project:office}`
- 8:48 AM Pradeep Tathineni: `GET /me`
- 8:50 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:plan}/download?p={project:office}`
- 8:54 AM Pradeep Tathineni: The plan is the landlord's leasing sheet: 17 other tenants, by name, with suite numbers and square footage. None of it is Quinn's to hold. `DELETE /t/{org}/docs/{doc:plan}?p={project:office}`
- 8:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "A floor plan listing 17 other tenants was in the project for 34 minutes"
- 9:14 AM Morgan Lee: `POST /t/{org}/projects/{project:office}/items/{item:inc2}/comments` "I am sorry. I did not read the second page. I did not send it to anyone and I deleted it from the Downloads folder and the trash. I will ask before I upload ..." [S1:6]
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:inc2}/comments` "Nothing to be sorry for, and thank you for checking the downloads. What I need is much smaller: one photo of each access point's label, close enough to read,..."
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "A close photo of each access point's label: model and serial number, nothing else in frame"
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:r3}/comments` "Northstar refused the 19th. I have offered Tuesday March 2 at 12:30 instead." [S1:5]
- 3:48 PM Alex Quinn: `GET /me`
- 3:53 PM Alex Quinn: `POST /t/{org}/projects/{project:office}/items/{item:r3}/comments` "March 2 is fine. I want 20 minutes held at the end to put the old firmware back if it goes wrong. The office cannot be offline for the afternoon."
- 4:01 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Fourth restore passed at lunch. Morgan chose a folder this time, 340 files, all opened. That is four in a row. She says the old disks can go when she has see..." [S1:1]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tenant floor plan removed and recorded; fourth restore test; firmware window re-offered for March 2"

### Sun, Feb 14, 2027

- 1:27 PM Alex Quinn: Sunday. Alex is alone in the office with a step stool and his phone. `GET /me`
- 1:32 PM Alex Quinn: `POST /t/{org}/docs` "ap4-label.jpg"
- 1:39 PM Alex Quinn: `POST /t/{org}/docs/{doc:lab1}/done?p={project:office}`
- 1:46 PM Alex Quinn: `POST /t/{org}/docs` "conference-label.jpg"
- 1:55 PM Alex Quinn: `POST /t/{org}/docs/{doc:lab2}/done?p={project:office}`
- 1:59 PM Alex Quinn: `POST /t/{org}/docs` "third-ap-label.jpg"
- 2:02 PM Alex Quinn: `POST /t/{org}/docs/{doc:lab3}/done?p={project:office}`

### Tue, Feb 16, 2027

- 8:37 AM Pradeep Tathineni: Back after the long weekend. Two of Alex's three label photos are readable. `GET /me`
- 8:42 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:lab3}/download?p={project:office}`
- 8:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:labels}/comments` "AP-4 and Conference are clear, thank you. The third is too blurred to read a serial number, and without it I cannot tell whether that unit is from 2018 or ne..."
- 5:05 PM Alex Quinn: `GET /me`
- 5:08 PM Alex Quinn: `POST /t/{org}/docs` "third-ap-retake.jpg"
- 5:13 PM Alex Quinn: `POST /t/{org}/docs/{doc:lab4}/done?p={project:office}`
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:37 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:lab4}/download?p={project:office}`
- 5:44 PM Pradeep Tathineni: The retake is pin-sharp, label and all. So is the sheet of paper on the desk behind it: a client's printed travel itinerary, names and flight numbers legible. `DELETE /t/{org}/docs/{doc:lab4}?p={project:office}`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:labels}/comments` "I have removed the 5:07 photo. The label is perfect but a printed itinerary on the desk behind it can be read, names and flights. Please retake it against th..." (workaround) A file is scanned for malware on upload but not for personal data, so a legible itinerary in the background of a photo was caught only because a person happened to look.. [S1:6]
- 5:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access point label photos reviewed; one deleted for a client itinerary in the background"

### Wed, Feb 17, 2027

- 8:17 AM Alex Quinn: `GET /me`
- 8:23 AM Alex Quinn: `POST /t/{org}/docs` "third-ap-blank-wall.jpg"
- 8:25 AM Alex Quinn: `POST /t/{org}/docs/{doc:lab5}/done?p={project:office}`
- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:lab5}/download?p={project:office}`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Third access point, storage-room side: 2018 model, no WPA3"
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:map}/comments` "Recommendation, in one line: leave all three access points alone until whoever runs the network replaces the 2018 unit. Anything I change from the outside, N..."
- 9:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:map}`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Third access point identified from its serial number; office inventory first draft"

### Thu, Feb 18, 2027

- 3:17 PM Alex Quinn: `GET /me`
- 3:25 PM Alex Quinn: `POST /t/{org}/projects/{project:office}/items` "Northstar's contract ends March 31: get a written export of our network settings first" [S1:6]

### Fri, Feb 19, 2027

- 9:17 AM Alex Quinn: Alex tells Pradeep by phone before he writes it down: a director of operations starts March 1, and he is stepping back from the firm until the summer. `GET /me`
- 9:24 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "News. Cecilia Park starts March 1 as operations director and I am stepping away from day-to-day until August. I will still travel for two clients and I will ..."
- 10:05 AM Alex Quinn: `POST /t/{org}/members/invite`
- 10:38 AM Cecilia Park: Cecilia accepts from a Windows laptop at home, ten days before her first day, and reads every item in both projects before writing a word. `GET /me`
- 10:44 AM Cecilia Park: `GET /t/{org}/projects/{project:main}`
- 10:49 AM Cecilia Park: `GET /t/{org}/projects/{project:office}`
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:exportask}/triage`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover call with Alex about Cecilia; export request to Northstar drafted"

### Mon, Feb 22, 2027

- 8:48 AM Alex Quinn: `GET /me`
- 8:50 AM Alex Quinn: `PATCH /t/{org}/projects/{project:main}`
- 8:57 AM Alex Quinn: `PATCH /t/{org}/projects/{project:office}`
- 9:05 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items` "From Alex, February 22: Cecilia decides from today"
- 9:20 AM Morgan Lee: `GET /me`
- 9:22 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items` "Erase Alex's old phone today, he leaves this week"
- 9:41 AM Cecilia Park: `GET /me`
- 9:49 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "No. Nothing is erased until the off-site backup has restored a file, which Morgan herself asked for in January. The phone goes in the locked cabinet today an..."
- 9:58 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "I asked that for the disks, yes. But the phone is different, it has the mail and the handbook says same day. If it is lost from the cabinet it is my name on ..." [S1:1]
- 10:12 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "Understood, and it will be my name, not yours: I am the decision maker as of this morning and I am deciding. The phone is not erased until the off-site resto..."
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/triage` (workaround) Two people gave opposite instructions on one request and the outcome lives in a comment thread; nothing marks which instruction stands, who had authority, or that someone objected..
- 1:20 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "A question before I approve anything new. I am told the service agreement moves to edition 2.6 next month. Does what Alex signed in January still hold under ..."
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "What Alex signed stays signed: the January 7 agreement and the January 12 approval are kept as they were, edition and time included. A new edition changes no..." (workaround) An approved option does not show which edition of the agreement it was approved under, so the answer to 'does this still hold' is typed by hand.. [S1:9]
- 3:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decision-maker change recorded on both projects; wipe request held"

### Tue, Feb 23, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Get a read-only export of Quinn's network settings from Northstar before March 31"

### Wed, Feb 24, 2027

- 8:58 AM Jamie Rios: Jamie sends a 14 MB ZIP by email. Inside is one more archive, password-protected, and no firewall rules file at all.
- 10:22 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "Northstar's ZIP arrived this morning. It holds a second archive that is encrypted, with no password supplied, and the firewall rules are not in the list of f..." (workaround) An encrypted archive cannot be inspected by the upload scanner, so the vendor's export stays in email instead of in the project..

### Thu, Feb 25, 2027

- 4:07 PM Jamie Rios: Asked for the firewall rules, Jamie refuses in two lines: Northstar's rule sets are shared across customers and covered by its confidentiality clause. [S1:5]

### Fri, Feb 26, 2027

- 11:16 AM Cecilia Park: `GET /me`
- 11:25 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "I have written to Northstar authorizing them to release only what is ours: the network names and the address settings for our suite. I am not going to fight ..."
- 2:02 PM Pradeep Tathineni: `GET /me`
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northstar's archive examined: encrypted inner file, firewall rules missing"
- 2:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scope of the export narrowed with Cecilia to network names and address settings"

### Mon, Mar 1, 2027

- 8:32 AM Eileen Ward: Eileen Ward at HarborLink Wireless tells Cecilia the firm's mobile line can move to her phone only after Alex, the account holder, confirms a one-time code by phone.
- 9:12 AM Cecilia Park: Cecilia calls Alex for the code. It expires after five minutes and he is somewhere over the Atlantic with his phone in flight mode.
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the firm's mobile line from Alex's phone to Cecilia's"
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:esim}/comments` "For the record, because it will come up again: I do not take codes, passwords or recovery keys from anyone, by phone or here. The code goes from Alex to Harb..."
- 5:10 PM Jamie Rios: Northstar sends the network names and address settings. The gateway address in the file does not match what the office laptops are using today.
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mobile line transfer set up as Cecilia's task; Northstar's partial export received"

### Tue, Mar 2, 2027

- 12:37 PM Jamie Rios: The March 2 firmware window opens and nobody from Northstar dials in. At 12:50 Jamie emails that the update 'is not scheduled on our side'. [S1:8]
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:r3}/comments` "The 12:30 firmware window came and went: Northstar did not attend and says it was never booked on their side, though Alex's written approval of February 10 a..." [S1:6]

### Wed, Mar 3, 2027

- 1:09 PM Alex Quinn: Alex calls HarborLink from an airport gate and reads the one-time code to Eileen himself. The line moves to Cecilia's phone after 34 minutes on hold.
- 2:02 PM Cecilia Park: `GET /me`
- 2:09 PM Cecilia Park: `PATCH /t/{org}/projects/{project:main}/items/{item:esim}`
- 2:11 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:esim}/comments` "Done. Alex read the code to HarborLink himself from the gate and the line is on my phone. It took 34 minutes of hold music and three days of waiting for him ..."
- 3:30 PM Luis Moreno: March 3, the day the travel router was due: Luis Moreno has no stock and no new date. 'The distributor has stopped answering' is all he will put in writing. [S1:8]
- 3:52 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "March 3 has passed with no router. Packet House has no date and its distributor has gone quiet. The travel kit deliverable, due the 5th, will be late and I c..."
- 4:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:kit}`
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Missed firmware window documented; router back-order chased; travel kit date moved"

### Fri, Mar 5, 2027

- 10:17 AM Cecilia Park: `GET /me`
- 10:25 AM Cecilia Park: Her first week. Cecilia reads the agreement Alex signed, start to finish, and the two choices at the bottom of it. `GET /t/{org}/agreement`
- 10:34 AM Cecilia Park: `PUT /t/{org}/agreement/choices`
- 10:37 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have changed the agreement choices: no case study and do not name Quinn as a client anywhere. Alex left those open. I am closing them."

### Mon, Mar 8, 2027

- 3:10 PM Jamie Rios: Jamie declines the March 28 handover call Pradeep proposed. His own assignment to the Quinn account now ends on March 17, two weeks before the contract does. [S1:8]

### Tue, Mar 9, 2027

- 9:59 AM Cecilia Park: `GET /me`
- 10:07 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "Approved: up to two hours with Jamie going through the configuration on a call before the 17th. Within the estimate, no new money. Book it for the 10th or 11..."
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/events` "Configuration review with Northstar (Jamie Rios), two hours"
- 11:05 AM Morgan Lee: `GET /me`
- 11:11 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "The off-site backup finished the first full copy last night, the app says 100 percent. Can we do the restore test now so the phone and the old disks can be e..."
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "Yes. Friday at 10, from the off-site copy only, with the local disk unplugged so we know which one answered. Morgan picks the file."
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Configuration review booked with Northstar; off-site restore test planned"

### Wed, Mar 10, 2027

- 11:12 AM Jamie Rios: Two hours before the review, Jamie cancels. A Northstar outage has taken down email for a dozen of its customers and every technician is on it. [S1:4]
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:37 AM Pradeep Tathineni: `PATCH /t/{org}/events/{event:nsreview}` "CANCELLED by Northstar: configuration review"
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Northstar outage cancels the only configuration review before Jamie leaves the account" [S1:4]

### Fri, Mar 12, 2027

- 8:52 AM Pradeep Tathineni: `GET /me`
- 8:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:inc3}/comments` "I offered Jamie 25 minutes with Cecilia instead of two hours with me. His answer: put the request in writing and he will see. It is in writing as of 8:40 thi..."
- 10:52 AM Morgan Lee: Morgan unplugs the local disk, picks a 600 MB project folder, and restores it from the off-site copy to the office iMac. It takes 48 minutes on the office line and every file opens. [S1:6]
- 11:02 AM Morgan Lee: `GET /me`
- 11:09 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "Off-site restore is good. 48 minutes for 600 MB, all 212 files open, I checked ten by hand. I agree now. The phone and the two old disks can be erased."
- 11:20 AM Cecilia Park: `GET /me`
- 11:23 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/comments` "Then the hold is lifted. Erase the phone today. The two old disks stay boxed for now: Alex asked in January to keep them for the recovery shop and I have not..."
- 11:40 AM Pradeep Tathineni: `GET /me`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wipe}/triage`
- 11:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:restore}`
- 11:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Off-site restore test witnessed with Morgan; written request to Northstar for a shorter review"

### Mon, Mar 15, 2027

- 8:38 AM Pradeep Tathineni: Monday. Over the weekend Jamie emailed the password for the encrypted archive, in a separate message, to Pradeep's own address. `GET /me`
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "Jamie sent the archive password on Sunday evening. I opened the archive on an offline machine, took out the one text file of settings, and deleted the passwo..."

### Tue, Mar 16, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/docs` "northstar-settings-extract.txt"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:nscfg}/done?p={project:office}`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "The extract is in Documents. It lists address reservations for the staff network and nothing for the guest network, where the printer and at least 11 other d..."
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northstar archive opened offline, settings extracted and compared with what the office devices report"

### Wed, Mar 17, 2027

- 6:29 PM Cecilia Park: Cecilia stays late to try the router's admin page herself with the read-only sign-in Northstar promised. It is gone. `GET /me`
- 6:34 PM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "Northstar has switched off the admin portal tonight, two weeks before the contract ends. The page returns 'account closed'. Whatever was in there about the g..." [S1:5]

### Thu, Mar 18, 2027

- 8:36 AM Jamie Rios: Jamie has moved on. His supervisor at Northstar tells Pradeep by phone that no further export will be produced without a new work order, $450, paid in advance. [S1:7]
- 9:15 AM Cecilia Park: `GET /me`
- 9:23 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:nsexport}/comments` "No to the $450. We have paid Northstar for six years and I will not pay again to be told what we bought. Pradeep, write down only what you can observe yourse..."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:nsexport}`
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "No configuration from Northstar: the inventory is what can be observed from inside the office, nothing more" [S1:6]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Call with Northstar's supervisor; export abandoned at Cecilia's instruction; constraint recorded"

### Fri, Mar 19, 2027

- 2:32 PM Morgan Lee: `GET /me`
- 2:34 PM Morgan Lee: `POST /t/{org}/projects/{project:office}/items` "Guest printer still shows the old office Wi-Fi name"
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn2}/comments` "Not a ghost, and not the router: the printer itself remembers the old network name in a saved profile and keeps advertising it. It is this printer's own sett..."
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn2}/triage`
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/relations`

### Mon, Mar 22, 2027

- 9:16 AM Cecilia Park: `GET /me`
- 9:22 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:prn2}/comments` "Keep the printer in this project and out of the travel one. I do not want Alex's router delays and our printer on the same list when I report to the owner."
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guest printer's stale network profile identified"

### Tue, Mar 23, 2027

- 8:48 AM Morgan Lee: A power cut overnight. Morgan emails Pradeep rather than the portal: the printer is dead to every laptop again.
- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Printer unreachable after the March 22 power cut (reported by Morgan by email)" (workaround) A report sent by email has to be re-typed as a request by the engineer, under the engineer's name, with the client's words pasted in.. [S1:10]
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn3}/comments` "Third report, same printer, new cause. The power cut reset it to factory settings and it lost the fixed address the laptops look for. So I am not marking thi..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn3}/triage`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/relations`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Printer restored to its fixed address by phone with Morgan after the power cut"

### Wed, Mar 24, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "A surge protector with battery hold-over for the printer and its switch" [S1:7]
- 4:40 PM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:surge}/agree`

### Thu, Mar 25, 2027

- 12:15 PM Pradeep Tathineni: `GET /me`
- 12:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:surge}`

### Fri, Mar 26, 2027

- 10:35 AM Pradeep Tathineni: `GET /me`
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:surge}/comments` "The unit arrived dead: no light, no output, straight out of the box. I have taken it back and the store refunded the $69.48 to my card. A replacement is orde..."
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:surge}` (workaround) A purchase has one status and one actual cost, so a return, a refund and a replacement of the same item overwrite each other; the refund is only in a comment..
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Replacement surge protector, same model (first unit was dead on arrival)"
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dead surge protector returned and replacement ordered"

### Tue, Mar 30, 2027

- 8:43 AM Cecilia Park: `GET /me`
- 8:49 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:surge2}/agree`
- 8:57 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:surge2}/comments` "Initialled again for the replacement. It was supposed to be here Friday and came this morning, three days late. Install it when you are next in."

### Fri, Apr 2, 2027

- 2:38 PM Pradeep Tathineni: Friday afternoon at the Boston office. Pradeep installs the replacement, pulls the printer's plug, counts to thirty and plugs it back in. `GET /me`
- 2:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:surge2}`
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:prn3}/comments` "Installed. With the wall power pulled for 30 seconds the printer stayed up, kept its address, and Morgan printed a test page from her desk straight after. Cl..."
- 2:54 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:surge2}`
- 3:10 PM Morgan Lee: `GET /me`
- 3:17 PM Morgan Lee: `POST /t/{org}/projects/{project:office}/items/{item:prn3}/comments` "It works. I pulled the plug myself one more time when Pradeep left, to be sure. The pages waiting were still there after."
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replacement protector checked on arrival"
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "On site: surge protector installed, printer's stale profile cleared, power-loss test passed"

### Mon, Apr 5, 2027

- 7:28 AM Alex Quinn: Alex calls from Heathrow. The cloud account has just emailed him a sign-in alert naming a tablet he has not owned in two years.
- 7:31 AM Cecilia Park: `GET /me`
- 7:36 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items` "Sign-in alert from Theo's old tablet on the cloud account: revoke everything?"
- 7:44 AM Morgan Lee: `GET /me`
- 7:49 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Please wait before deleting. Theo told us in January his own photos and his lease are in that account. If we delete the account we delete his things too, and..." [S1:6]
- 8:02 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Decision, 8:02. Revoke that one tablet's session today. Export the whole account first and keep the export. Do not delete the account or anything in it until..."
- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/triage`
- 8:34 AM Pradeep Tathineni: Pradeep sits on a call with the cloud provider and Cecilia for 31 minutes. Revoking one session needs a code sent to the account's recovery phone, which is still Theo's old number. [S1:3]
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Blocked for now: the provider will revoke a single session only with a code sent to the recovery phone, and the recovery phone on the account is Theo's old n..." (workaround) An urgent request from one admin and a hold from an editor arrive minutes apart on a travelling person's account, and nothing pages the engineer; Pradeep saw it because he happened to be at his desk..
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Old-tablet sign-in alert: provider call with Cecilia, account export started, revoke blocked on the recovery phone"
- 11:54 PM Alex Quinn: Alex calls from a London hotel at 4:52 am his time. The old tablet has tried six times and the provider has locked every sign-in on the account, his included. [S1:5]

### Tue, Apr 6, 2027

- 12:20 AM Alex Quinn: He calls again and leaves a voicemail: a client presentation in 90 minutes, slides in the locked account, please call back. Pradeep's phone is on a nightstand, on silent. **(gap)** There is no after-hours route: the portal shows no emergency number, no hours of cover and no way to mark a call as an emergency, so a locked-out client leaves voicemail for a sleeping engineer..
- 12:41 AM Pradeep Tathineni: The third call wakes him at 12:40. He rings Alex back and the two of them start the provider's identity check, 22 minutes of questions about a 2019 invoice. [S1:3]
- 1:04 AM Pradeep Tathineni: The provider unlocks the account at 1:04 after Alex confirms a backup email address. Alex opens his slides. One other session is still listed as active. [S1:6]
- 1:22 AM Cecilia Park: Woken by Pradeep at 1:20, Cecilia confirms from the device list that the remaining session is Theo's tablet and tells the provider, as account owner, to end it.
- 2:14 AM Pradeep Tathineni: At 2:14 the provider confirms the tablet's session is gone. A second recovery email, an address nobody at Quinn recognizes, is still attached to the account.
- 8:24 AM Pradeep Tathineni: `GET /me`
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account locked out overnight April 5 to 6, 90 minutes before a client presentation" [S1:5]
- 8:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "After-hours lockout, 12:40 to 2:25 am: identity check with the provider, account unlocked, old tablet's session revoked"
- 8:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "On the bill for last night: 1.75 hours at the ordinary rate. The proposal has no after-hours rate and I am not inventing one after the fact. If you want over..."
- 8:42 AM Cecilia Park: `GET /me`
- 8:48 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Thank you for picking up. Ordinary rate is fair and I accept it. I do want the unknown recovery email gone today, and I want to know why a tablet we knew abo..."
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Straight answer: because in January we signed the old iPad out and nobody, me included, went through the full device list for the account. Theo's tablet was ..." [S1:9]
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go through every device and recovery method on the cloud account with Cecilia"
- 9:10 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "One more decision while I am here. The office access point behind the storage room: I am bringing in a local technician for one week to look at it in person,..."
- 9:12 AM Cecilia Park: `POST /t/{org}/members/invite`
- 9:16 AM Pat Ellis: Pat Ellis accepts on his phone in the van. He expected one project about an access point and finds three, one of them full of backup history. `GET /me`
- 9:23 AM Pat Ellis: `GET /t/{org}/projects/{project:main}`
- 9:32 AM Pat Ellis: `GET /t/{org}/projects/{project:office}`
- 9:38 AM Pat Ellis: `POST /t/{org}/projects/{project:office}/items/{item:map}/comments` "Pat Ellis here, on site Wednesday. Heads up, I can see the travel and backup project and the quick fix as well as this one. I only need the office one. Not m..." (workaround) Access is granted for the whole organization: a technician hired for one week on one project can open every project, including one with a client data incident on it..

### Wed, Apr 7, 2027

- 11:09 AM Pat Ellis: `GET /me`
- 11:13 AM Pat Ellis: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "Found the third unit. It is not near the storage room, it is inside it, and the storage room is locked. Building manager has the only key and is out today. I..."
- 2:20 PM Cecilia Park: `GET /me`
- 2:27 PM Cecilia Park: `PATCH /t/{org}/projects/{project:main}/items/{item:devlist}`
- 2:35 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "Done with Pradeep on the phone. Nine devices listed, four removed. The unknown recovery email was Theo's personal address from 2023; removed, and I told him...."
- 2:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Device list and recovery methods reviewed with Cecilia by phone"

### Thu, Apr 8, 2027

- 10:35 AM Cecilia Park: `GET /me`
- 10:42 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "The building manager has given written permission for the storage room on Wednesday the 14th, 10 to 12. I have the email. Pat, that is your slot."
- 10:47 AM Cecilia Park: `POST /t/{org}/events` "Storage room access for Pat Ellis (building manager's permission)"

### Wed, Apr 14, 2027

- 11:42 AM Pat Ellis: Pat stands on a ladder in the storage room with a torch. The access point is not on the ceiling. It is above it. `GET /me`
- 11:48 AM Pat Ellis: `POST /t/{org}/docs` "storage-room-ceiling.jpg"
- 11:56 AM Pat Ellis: `POST /t/{org}/docs/{doc:ceil}/done?p={project:office}`
- 12:04 PM Pat Ellis: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "It is mounted above the false ceiling, on the slab, with mains run to it in conduit. To get it down someone has to isolate that circuit and I am not licensed..." [S1:8]
- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "Then the inventory stops at the ceiling tile until an electrician lowers it. That is the landlord's to arrange, not Quinn's and not mine. Cecilia, can you as..."
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Storage-room access arranged with Cecilia and Pat; questions for the building manager"
- 12:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Storage room visit by video with Pat: access point found above the false ceiling"
- 3:05 PM Cecilia Park: `GET /me`
- 3:10 PM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "I will ask the landlord for their electrician today. I expect it will take them a few days to answer; they usually do."

### Mon, Apr 19, 2027

- 9:21 AM Pradeep Tathineni: Five days and no word from the landlord. Pradeep puts the wait in writing, as the agreement asks him to. `GET /me`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/waiting`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "I have recorded that the office work is waiting on the building's approval, and emailed Cecilia the same words. Nothing else in this project can move without..." [S1:8]
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Office inventory brought up to date as far as the ceiling; waiting notice written"

### Wed, Apr 21, 2027

- 10:10 AM Cecilia Park: `GET /me`
- 10:13 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "The building manager is on leave until May 8 and nobody else there will sign for an electrician. Please hold the office work. I am not going to pay you to wait."

### Wed, Apr 28, 2027

- 8:51 AM Pradeep Tathineni: `GET /me`
- 8:57 AM Pradeep Tathineni: Pradeep counts ten days on the calendar and goes to pause the office project. The agreement counts business days, and the portal does too: not until May 3. `POST /t/{org}/projects/{project:office}/pause`

### Mon, May 3, 2027

- 9:07 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/pause`

### Mon, May 10, 2027

- 12:44 PM Cecilia Park: The building manager is back from leave and has an answer, of a kind. `GET /me`
- 12:47 PM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "Building manager is back. They will allow the electrician, after hours only, with one of their staff as escort at $125. I cannot approve $125 to the landlord..." [S1:8]

### Wed, May 19, 2027

- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/end-notice`

### Thu, May 20, 2027

- 8:41 AM Cecilia Park: `GET /me`
- 8:44 AM Cecilia Park: `GET /t/{org}/projects/{project:office}/items/{item:ap3}/comments`
- 8:49 AM Cecilia Park: `POST /t/{org}/projects/{project:office}/items/{item:ap3}/comments` "Notice read. I still cannot approve the escort fee, the owner has not replied. If it ends on June 2 it ends. I would rather that than keep an open project no..."

### Wed, Jun 2, 2027

- 10:07 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/end`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office}/items` "Office project ended June 2: what was done and what was not"

### Thu, Jun 3, 2027

- 1:25 PM Cecilia Park: `GET /me`
- 1:27 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items` "New, smaller job: write down the office network as it can be seen, without the ceiling"
- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:obs}/triage`
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects` "Office network as observed (no ceiling work)"
- 2:40 PM Cecilia Park: `GET /me`
- 2:43 PM Cecilia Park: `GET /t/{org}/projects/{project:office2}`
- 2:49 PM Cecilia Park: `PATCH /t/{org}/projects/{project:office2}`

### Mon, Jun 7, 2027

- 8:57 AM Alex Quinn: Alex is back in touch after three and a half months, from a rented flat in Lisbon, as if he had stepped out for lunch. `GET /me`
- 9:04 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "I am back in the loop. Where is my router? I have been tethering since January. I am in the US from mid August and I want the travel kit finished then, prope..." [S1:1]
- 9:34 AM Cecilia Park: `GET /me`
- 9:37 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "Confirmed from my side: travel kit work resumes the week of August 16 when Alex is in Boston. Until then nothing is to be bought or billed on it."
- 10:42 AM Pradeep Tathineni: `GET /me`
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Install and configure the travel router"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup dock and laptop both wired behind the router"
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the whole kit behind a real hotel sign-in page" [S1:3]
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Optional: check the conference camera works through the travel router"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook: what to do when it breaks on the road"
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 7: 42 of 90 hours used, travel kit not started, router discontinued" [S1:7]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Remaining travel-kit work re-estimated after the pause; five tasks written; router sourcing restarted"

### Wed, Jun 9, 2027

- 11:14 AM Luis Moreno: Luis Moreno calls with the reason the router never came: its maker went into receivership in May. The order placed in January is cancelled and nothing was ever charged. [S1:2]
- 11:40 AM Pradeep Tathineni: `GET /me`
- 11:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:r2}`
- 11:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r2}/comments` "The back-order is over because the product is: the maker went into receivership last month. Nothing was charged. I will pick a replacement in August with Ale..."
- 12:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router order cancelled with the supplier; replacement models shortlisted"

### Thu, Jun 10, 2027

- 9:34 AM Alex Quinn: `GET /me`
- 9:37 AM Alex Quinn: Alex wants a list of his own, away from the support work, and makes a project for it himself. `POST /t/{org}/projects` "Alex's travel planning (internal)"
- 9:45 AM Alex Quinn: `POST /t/{org}/projects/{project:plans}/items` "September, Singapore: the hotel blocks backup traffic on its guest network" [S1:1]

### Fri, Jun 11, 2027

- 8:48 AM Pradeep Tathineni: Five tasks in the ended office project are still open. Pradeep re-creates them one by one in the new project; nothing moves them. `GET /me`
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Record access points AP-4 and Conference as observed" (workaround) An item cannot be moved or copied to another project, so five open tasks from an ended project are re-typed, losing their comments, files and history..
- 8:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Mark the third access point as present and not inspected" [S1:7]
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Printer: fixed address, staff network, protected power"
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Router: firmware two releases behind, admin sign-in held by nobody at Quinn"
- 9:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Guest network: at least 11 devices of unknown ownership"
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open office tasks re-created in the new project; observed-network record started"
- 10:24 AM Cecilia Park: `GET /me`
- 10:31 AM Cecilia Park: `POST /t/{org}/projects/{project:office2}/items/{item:obs4}/comments` "The router task says it is 'listed under the old office project as waiting on them'. Which project is it in, the dead one or this one? If I click through fro..." [S1:8]

### Mon, Jun 14, 2027

- 3:09 PM Morgan Lee: `GET /me`
- 3:13 PM Morgan Lee: `POST /t/{org}/projects/{project:office2}/items/{item:obs3}/comments` "I see the printer task two times now, in the old project and here. In the old one my comments are there. Here it is empty. Which one do I write in when the p..."

### Tue, Jun 15, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items/{item:obs3}/comments` "Write here, Morgan. The old project is closed for good and I cannot link the two: a relation only joins items inside one project. I have put 'moved to the ne..." (workaround) Relations join items within one project only, so a task and its copy in another project cannot be marked as duplicates of each other..
- 9:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:office}/items/{item:prn1}` "MOVED June 11 to the project 'Office network as observed'. Do not reply here."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Duplicate office tasks untangled with Morgan and Cecilia"

### Wed, Jun 16, 2027

- 8:50 AM Cecilia Park: `GET /me`
- 8:55 AM Cecilia Park: `POST /t/{org}/projects/{project:office2}/items` "One combined update, please: the ended office project and the new one read as two unrelated stories"
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items/{item:oneupdate}/triage`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 16, for the owner: backup done, office ended and restarted smaller, travel kit resumes in August" (workaround) An update belongs to one project, so a report across an ended project, its successor and the project that carries the hours is written by hand and posted on one of them..

### Mon, Jul 19, 2027

- 10:10 AM Pradeep Tathineni: Midway through the quiet summer, Pradeep checks the router item and notes the parts are on order. `GET /me`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "Replacement router and cables are on order; I'll set it up when Alex is back in August."

### Mon, Aug 16, 2027

- 10:16 AM Alex Quinn: Alex is in Boston, jet-lagged, with a bag of cables on Pradeep's bench. The travel kit restarts seven months after it was approved. `GET /me`
- 10:22 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "Here in person until September 10. New target for the whole kit is September 15, forget January. I fly to Singapore on the 20th of September and I want to le..."
- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Pradeep Tathineni: What is left is four tasks, not a seventeen-step programme. Pradeep switches the project from the Full workflow to Core while a task still sits in Full's Build lane. `PATCH /t/{org}/projects/{project:main}` (workaround) Switching workflow mid-project drops the card into the new workflow's nearest lane with no record of where it was; Build, Review and Test under Full all become Execute, and the history of moves no longer matches any lane on the board..
- 11:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:kit}`
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "August 16 to 31: choose, buy and set up the router"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restart session with Alex: kit laid out on the bench, three router candidates compared against two wired ports and WPA3"

### Tue, Aug 17, 2027

- 8:44 AM Alex Quinn: `GET /me`
- 8:51 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Drop the camera check. I bought a new camera in Lisbon and it is fine. Keep everything about the backup, that is the bit I care about." [S1:1]
- 10:02 AM Cecilia Park: `GET /me`
- 10:10 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Agreed, remove the camera check. To be clear about the rest: I have not approved buying a router. I want the price and the model in front of me first, after ..."
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cam}`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Travel router: WPA3, two wired ports, in stock at Packet House today" [S1:10]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Camera check removed; router purchase written up for Cecilia with model and price"

### Wed, Aug 18, 2027

- 3:08 PM Alex Quinn: `GET /me`
- 3:13 PM Alex Quinn: Alex, who signed for everything in January, initials the router purchase from his phone. He is no longer the decision maker and the portal turns him away. `POST /t/{org}/projects/{project:main}/items/{item:router}/agree`
- 3:19 PM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:router}/comments` "It will not take my initials. This is my router, for my bag, on my company's money. Cecilia, I have just spoken to the owner and she says buy it. Please init..." [S1:1]
- 4:20 PM Cecilia Park: `GET /me`
- 4:27 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:router}/comments` "I asked for the price and model first and I got a phone call from the owner instead. I will initial it because $189 is reasonable, not because I was gone aro..."
- 4:30 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:router}/agree`
- 4:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router configured on a loan unit while approval was sorted out; hotel sign-in helper tested against a captive page"

### Thu, Aug 19, 2027

- 1:16 PM Pradeep Tathineni: `GET /me`
- 1:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:router}`
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router ordered from Packet House for delivery Monday; VPN profile prepared"

### Mon, Aug 23, 2027

- 9:21 AM Pradeep Tathineni: The box from Packet House is on the bench. The label says the right model. The unit inside has one Ethernet port. `GET /me`
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:router}/comments` "Wrong unit in the right box: the single-port version, the one Alex refused in January. I have not opened the seal bag or powered it on. Asking Packet House f..." [S1:2]
- 9:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rtr}`
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrong router received; return arranged; dock and disk prepared on the bench meanwhile"

### Wed, Aug 25, 2027

- 10:29 AM Luis Moreno: Luis Moreno refunds the $189 and apologizes for the pick error. The two-port model has gone up since last week: it is $213 now, and he has two left. [S1:7]
- 10:50 AM Pradeep Tathineni: `GET /me`
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:router}`
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Travel router, two-port model, at the new price" [S1:7]
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Refund confirmed with Packet House; replacement priced and written up"

### Thu, Aug 26, 2027

- 9:10 AM Pat Ellis: Pat Ellis gets a notification about a router purchase for a client he worked a single week for in April. `GET /me`
- 9:13 AM Pat Ellis: `POST /t/{org}/projects/{project:main}/items/{item:router2}/comments` "I am still getting emails from this. My week with you ended in April. Can somebody remove my access today please, I should not be able to read your purchasing." [S1:2]
- 9:40 AM Cecilia Park: `GET /me`
- 9:43 AM Cecilia Park: `PATCH /t/{org}/members/{user:pat}` (workaround) Access given for one week had no end date, so it stayed open for twenty weeks until the technician himself asked for it to be removed..
- 9:45 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:router2}/comments` "Pat is removed, with my apologies to him. That was mine to do in April. On the router: I am comparing the $213 unit with one other before I initial anything." [S1:7]

### Fri, Aug 27, 2027

- 8:09 AM Pradeep Tathineni: Pradeep wakes with a fever of 38.9. The router session planned for this afternoon, with Alex, is not going to happen, and there is nobody to send instead. `GET /me`
- 8:12 AM Pradeep Tathineni: `POST /t/{org}/events` "Pradeep out sick"
- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "I am ill and cancelling this afternoon. I am one person and there is no stand-in. Earliest I can be on site is Wednesday. Alex leaves the 10th, so this now r..."

### Mon, Aug 30, 2027

- 9:17 AM Cecilia Park: `GET /me`
- 9:20 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "We cannot lose another week. I have found a local technician, Mara James, who can do a supervised install on Tuesday September 7. Pradeep directs by video, s..."
- 9:23 AM Cecilia Park: `POST /t/{org}/members/invite`
- 9:48 AM Mara James: Mara James accepts from her workshop and, like Pat before her, is shown every project the firm has. `GET /me`
- 9:55 AM Mara James: `GET /t/{org}/projects/{project:main}`
- 9:58 AM Mara James: `GET /t/{org}/projects/{project:office2}`
- 10:02 AM Mara James: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "Mara here. Booked for Tuesday the 7th, 1 pm, at your office. I can see this project and the office one. Send me the model number and I will read the manual b..."

### Wed, Sep 1, 2027

- 1:45 PM Cecilia Park: `GET /me`
- 1:49 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:router2}/agree`
- 1:57 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:router2}/comments` "Initialled at $213. I looked at the other option and it has no hotel sign-in helper. Order it for delivery by Friday; Mara installs Tuesday."
- 2:20 PM Pradeep Tathineni: First day back. Pradeep orders the router before he opens anything else. `GET /me`
- 2:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:router2}`
- 2:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second router option compared for Cecilia at her request"
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replacement router ordered; install plan and checklist written for Mara"

### Thu, Sep 2, 2027

- 8:52 AM Pradeep Tathineni: `GET /me`
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "September 1 to 15: install, hotel test, runbook"
- 9:03 AM Pradeep Tathineni: The install has slipped out of August. He moves it into the September part, and the August part closes with nothing finished in it. `PATCH /t/{org}/projects/{project:main}/items/{item:rtr}`
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "VPN and backup settings staged for the new router; September plan agreed with Cecilia"

### Tue, Sep 7, 2027

- 2:26 PM Mara James: Tuesday after Labor Day. Mara has the router on Morgan's desk; Pradeep watches through a laptop camera propped on a stapler. `GET /me`
- 2:34 PM Mara James: `POST /t/{org}/projects/{project:main}/items/{item:rtr}/comments` "Router is in. Two ports, both live, WPA3 on. Alex's security key registered first try. First test fails though: your building's guest network wants a code th..."
- 3:04 PM Mara James: `POST /t/{org}/projects/{project:main}/items/{item:hotel}/comments` "Changed the test. Used Alex's phone as the upstream instead of the guest network. VPN came up in 9 seconds and held. But the backup dock dropped off the rout..." [S1:5]
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rtr}`
- 3:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:router2}`
- 3:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dock}`
- 3:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supervised router install with Mara by video: setup, security key, guest-network test failed, phone-hotspot test, dock drop-outs observed"

### Wed, Sep 8, 2027

- 9:16 AM Alex Quinn: `GET /me`
- 9:23 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:hotel}/comments` "The phone hotspot test is good enough for the hotel problem, half my hotels are worse than my phone anyway. The dock dropping is not good enough. A backup th..."
- 10:52 AM Mara James: `GET /me`
- 10:59 AM Mara James: `POST /t/{org}/projects/{project:main}/items/{item:dock}/comments` "Found it. I put a meter on the dock's power adapter. Idle it gives 60 W. With the disk spinning and the laptop charging it sags below 45 W and the dock reset..." [S1:2]
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A 100 W USB-C power adapter for the backup dock"
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dock drop-outs reproduced on the bench with Mara's readings; adapter identified; hotel-test plan rewritten around a phone upstream"

### Thu, Sep 9, 2027

- 12:35 PM Morgan Lee: `GET /me`
- 12:41 PM Morgan Lee: `PATCH /t/{org}/projects/{project:main}/items/{item:adapter}`
- 12:46 PM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:adapter}/comments` "I bought the adapter at lunch, $39 on the company card, receipt is in my drawer. 100 W, the box says. Mara can try it Monday." [S1:7]
- 2:02 PM Pradeep Tathineni: `GET /me`
- 2:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router received and checked: correct two-port unit this time; pre-configured for Tuesday"
- 2:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup schedule adjusted to run when the dock is on mains power; restore test from the new router path"

### Mon, Sep 13, 2027

- 9:29 AM Cecilia Park: `GET /me`
- 9:37 AM Cecilia Park: `POST /t/{org}/projects/{project:office2}/items` "Monthly care, please: someone to call for the travel kit, the recovery tests and the office"
- 9:55 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items/{item:care}/triage`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices` (workaround) A care plan covers three projects but its invoice and its hours have to live on one of them; there is no balance of prepaid hours for the organization..
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:ret1}/issue`
- 12:10 PM Cecilia Park: Cecilia pays the $800 by ACH from the firm's operating account before lunch.
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:ret1}/payments`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alex's last day in Boston: sign-in helper walked through on his own phone, security key spare registered"
- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "New adapter fitted with Mara: dock held through a 70-minute backup; care plan terms written"

### Tue, Sep 14, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Care plan: office printer reset after the cleaners unplugged it, fixed address restored"
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Care plan: monthly recovery test, one folder restored from the off-site copy to the office iMac"
- 3:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dock}`

### Wed, Sep 15, 2027

- 10:09 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "September 15 is here and the runbook is not written. Honest count: the install, the dock and the adapter took the days I had set aside for it. Alex has the k..." [S1:8]
- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kit packed and walked through with Alex before his flight; one-page interim notes left in his bag"

### Fri, Sep 24, 2027

- 9:16 AM Alex Quinn: Singapore, 9 pm. Alex writes from the hotel that blocked his backups in the spring. `GET /me`
- 9:19 AM Alex Quinn: `POST /t/{org}/projects/{project:main}/items/{item:hotel}/comments` "Four nights in Singapore. Router behind the hotel line, laptop and dock both wired, backup finished every night by 2 am. First trip in two years where I did ..."
- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Remote check from Alex's Singapore hotel: router behind the business-centre line, VPN and backup both up"
- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hotel}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup logs from four hotel nights reviewed; router settings tightened"

### Tue, Oct 5, 2027

- 2:19 PM Pradeep Tathineni: `GET /me`
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second hotel (Kuala Lumpur) sign-in page handled by phone with Alex"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router firmware update tested on the bench unit, then applied to Alex's by remote session"

### Tue, Oct 12, 2027

- 9:24 AM Cecilia Park: `GET /me`
- 9:28 AM Cecilia Park: `POST /t/{org}/projects/{project:office2}/items/{item:care}/comments` "Renew the care plan for another month. The Singapore trip was the first quiet one and I would like to keep it that way."
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:ret2}/issue`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:ret2}/payments`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook outline; provider phone numbers collected and each one called to check it answers"

### Thu, Oct 14, 2027

- 10:20 AM Pradeep Tathineni: Pradeep finds the gap in his own books: nothing has been billed on the main project since the deposit in January. `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I owe you an apology and an invoice. I have not billed this project since the deposit. The 42 hours worked from January to June should have gone out in June,..." [S1:3]
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours reconciled against the project record for the progress invoice; runbook drafting"

### Fri, Oct 15, 2027

- 1:24 PM Cecilia Park: `GET /me`
- 1:28 PM Cecilia Park: `GET /t/{org}/projects/{project:main}/items/{invoice:p1}/comments`
- 1:34 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Invoice received and checked against the hours list, line by line. It matches. A check for $4,200 is in today's post. Please bill monthly from now on; four m..." [S1:7]

### Tue, Oct 19, 2027

- 8:44 AM Pradeep Tathineni: `GET /me`
- 8:47 AM Pradeep Tathineni: The check arrives Monday and clears Tuesday, well inside its terms. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 9:10 AM Cecilia Park: `GET /me`
- 9:18 AM Cecilia Park: `POST /t/{org}/projects/{project:office2}/items/{item:care}/comments` "Please stop the care plan at the end of October. Alex's largest client is taking Quinn's IT under its own support contract from November. Nothing wrong with ..." [S1:10]
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover notes begun for the client's incoming support team"

### Wed, Oct 20, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items` "Care plan: Morgan's laptop would not join the staff network after a password change"

### Wed, Nov 3, 2027

- 9:49 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook first draft: three failure walkthroughs written from the incident records"
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/items/{item:care}/comments` "Care plan closed as of October 31. Paid: $1,600 over two months. Used: 3.75 hours at $160, which is $600, on the printer, a recovery test and Morgan's laptop..."
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook second draft after reading it aloud to Morgan"

### Mon, Nov 8, 2027

- 4:18 PM Mara James: `GET /me`
- 4:25 PM Mara James: `POST /t/{org}/projects/{project:main}/items/{item:hotel}/comments` "Final soak test done at your office on the phone upstream. 90 minute video call over the VPN, then a 40 minute backup to the dock straight after, no drops on..."
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hotel}`
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Soak test with Mara: 90-minute VPN call and 40-minute backup; results recorded"

### Wed, Nov 10, 2027

- 8:57 AM Cecilia Park: `GET /me`
- 9:05 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Two asks on the runbook before Alex's December trip. Keep it short enough to read on a phone. And the backup recovery key is not to be in it or in this porta..." [S1:6]
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook cut to two pages for phone reading; recovery-key section rewritten to name only where the key is held"

### Tue, Nov 16, 2027

- 2:22 PM Pradeep Tathineni: `GET /me`
- 2:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each runbook walkthrough tested by Morgan following it cold, with corrections"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final checks on router, dock and both backup copies; device list brought up to date"
- 2:37 PM Pradeep Tathineni: `POST /t/{org}/docs` "quinn-travel-kit-runbook-v1.pdf"
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rb1}/done?p={project:main}`
- 2:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Runbook version 1 is in Documents. Two pages: who to call and in what order, what each device is, and the steps for a hotel sign-in page, a locked account an..." [S1:6]
- 2:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}`
- 2:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "A flag on hours, before the last invoice rather than in it. The project reached the 90-hour ceiling yesterday. Today's work and whatever handover takes are o..." [S1:7]
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook finished and published (over the 90-hour ceiling)"

### Fri, Nov 19, 2027

- 10:37 AM Cecilia Park: `GET /me`
- 10:39 AM Cecilia Park: `GET /t/{org}/docs/{doc:rb1}/download?p={project:main}`
- 10:47 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "I tested the runbook by dialling every number in it. The HarborLink number is wrong by one digit: it reaches a dental office in Worcester. If Alex had needed..."
- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Reopened, and thank you for dialling them. That one I typed from my own notes instead of from the bill. Correcting it from HarborLink's invoice and calling i..."
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook reopened: carrier number wrong by one digit"

### Mon, Nov 22, 2027

- 9:18 AM Eileen Ward: Eileen Ward answers the corrected number on the second ring and confirms it is HarborLink's business support line for Quinn's account.
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/docs` "quinn-travel-kit-runbook-v2.pdf"
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rb2}/done?p={project:main}`
- 9:46 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:rb1}?p={project:main}`
- 9:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook version 2: carrier number corrected and verified by phone"

### Wed, Nov 24, 2027

- 10:48 AM Pradeep Tathineni: The day before Thanksgiving. Pradeep hands the travel kit over ten months after a job estimated at three. `GET /me`
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover pack assembled: device list, both backup locations, runbook, open items"
- 11:00 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:steps}` "Runbook version 2 is in Documents and a printed copy is in Alex's bag and Morgan's desk. It covers a hotel sign-in page, a locked account and a dock that dro..."
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover walk-through with Cecilia and Morgan at the office"
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:8]
- 11:24 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re1}/issue`
- 3:10 PM Cecilia Park: `GET /me`
- 3:14 PM Cecilia Park: `GET /t/{org}/projects/{project:main}/items/{invoice:re1}/comments`
- 3:21 PM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{invoice:re1}/comments` "The purchases invoice I can pay today, every line has initials behind it: $653.48 by wire this afternoon. The labor invoice goes through payroll's December r..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re1}/payments`

### Thu, Dec 9, 2027

- 8:50 AM Cecilia Park: `GET /me`
- 8:52 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The labor invoice is due today and it will not be paid today. Payroll releases next week and vendor payments ride with it. I am telling you now so you do not..." [S1:5]

### Fri, Dec 10, 2027

- 9:07 AM 1NEON: The morning after the due date the portal sends its one overdue reminder, to the person who said yesterday the payment would be late. `JOB overdue`
- 9:39 AM Cecilia Park: `GET /me`
- 9:43 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute`
- 9:51 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have disputed $250 of the final invoice, part of the September 7 afternoon. The other $8,150 I do not dispute and it is in the payroll run. I know I asked ..."
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Recorded against the $250 only. For the record, you wrote on August 30 that I would direct and Mara would have hands on the equipment, and the four hours are..." [S1:7]

### Tue, Dec 14, 2027

- 9:22 AM Cecilia Park: `GET /me`
- 9:25 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items` "Router forgot its VPN profile: Alex in Denver, 20 days after handover"
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect1}/triage`

### Wed, Dec 15, 2027

- 2:14 PM Pradeep Tathineni: `GET /me`
- 2:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect1}/comments` "Fixed by remote session with Alex at his hotel. The profile was saved to the router's temporary storage instead of its permanent settings, my mistake at inst..." [S1:6]
- 2:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect: VPN profile not kept across power loss; corrected and tested by remote session"

### Fri, Dec 17, 2027

- 8:52 AM Pradeep Tathineni: `GET /me`
- 8:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pay-notice`

### Mon, Dec 20, 2027

- 9:21 AM Cecilia Park: `GET /me`
- 9:29 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Notice received. Payroll ran Friday but the transfer between our accounts has not cleared, the bank says three business days over the holidays. You will have..."

### Tue, Dec 21, 2027

- 8:50 AM Pradeep Tathineni: `GET /me`
- 8:54 AM Pradeep Tathineni: Pradeep pauses a project he handed over a month ago, four days before Christmas, over money he expects to receive within the week. `POST /t/{org}/projects/{project:main}/pause`

### Tue, Dec 28, 2027

- 10:24 AM Cecilia Park: `GET /me`
- 10:29 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The $8,150 left our account by ACH this morning. The $250 I still dispute." [S1:7]

### Wed, Dec 29, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute/resolve`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr1}/issue`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices` (workaround) A credit cannot exceed the one invoice it applies to, so a $1,000 unused balance paid over two care invoices becomes two credits; and a credit against a paid invoice records no money going back..
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:cr2}/issue`
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices`
- 9:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:office2}/invoices/{invoice:cr3}/issue`
- 9:58 AM Pradeep Tathineni: He sends the $1,000 back to Quinn's operating account by ACH from his banking app. The portal has nowhere to record that the money moved.
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Fri, Jan 7, 2028

- 10:20 AM Cecilia Park: `GET /me`
- 10:25 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items` "Dock loses power again, a different way: 45 days after handover"

### Mon, Jan 10, 2028

- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect2}/triage`
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect2}/comments` "The December 14 router fault was inside the 30 days and cost you nothing. This one is day 45 and a different cause, most likely a power setting changed by th..."
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 2: find and fix the dock switching off when the laptop lid closes" [S1:7]
- 11:02 AM Cecilia Park: `GET /me`
- 11:05 AM Cecilia Park: Before anything is archived, Cecilia takes a full export for the firm that is taking over Quinn's IT: the projects, the invoices and the files. `GET /t/{org}/export/history`
- 11:13 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have downloaded the export for the new support firm. Please check it is complete before we close: I count 8 files in Documents across the projects and I wa..."

### Tue, Jan 11, 2028

- 9:26 AM Pradeep Tathineni: `GET /me`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Checked. All 8 current files are in your export. Four files deleted during the year are not: the January screenshot, the tenant floor plan, the itinerary pho..." (workaround) The export carries no manifest: nothing lists which files are included, or which were deleted during the project and why they are absent..

### Wed, Jan 12, 2028

- 10:13 AM Cecilia Park: `GET /me`
- 10:22 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items` "Delete Quinn's data from 1NEON once we have closed, except what you must keep by law" [S1:6]

### Fri, Jan 14, 2028

- 2:20 PM Pradeep Tathineni: `GET /me`
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:erase}/triage`
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:erase}/comments` "What I can do: remove project files one by one, which I will, today, with you watching the list shrink. What does not exist: a way to delete an organization'..." (workaround) A client cannot ask for its data to be deleted with legal records retained: the only deletion is of the entire organization, by the operator, and nothing issues a receipt of what was erased.. [S1:6]
- 2:33 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:shot2}?p={project:main}`
- 2:37 PM Pradeep Tathineni: He removes what can be removed, starting with the cropped backup screenshot from January. The runbook goes last; Quinn has its own copies. `DELETE /t/{org}/docs/{doc:rb2}?p={project:main}`

### Tue, Jan 18, 2028

- 8:40 AM Cecilia Park: Tuesday after the long weekend. Cecilia clears her list of open items with neon1 in one sitting. `GET /me`
- 8:47 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Declined. The new support firm starts February 1 and the dock is theirs to look at. I will not approve $350 to $525 for something they are already paid to fix."
- 8:54 AM Cecilia Park: `POST /t/{org}/projects/{project:main}/handover/accept`
- 9:40 AM Morgan Lee: `GET /me`
- 9:46 AM Morgan Lee: `POST /t/{org}/projects/{project:main}/items/{item:steps}/comments` "For the end, from me. I did the restore test alone last Friday with the runbook and no help, 20 minutes. In January last year I did not know what a checksum ..."

### Wed, Jan 19, 2028

- 4:11 PM Pradeep Tathineni: `GET /me`
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Closed today, January 19, 2028. Backup, travel kit and runbook are Quinn's and accepted. The office network record stays open in its own project until the ne..."
