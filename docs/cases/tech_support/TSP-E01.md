# TSP-E01: A new director inherits a locked laptop and accounts nobody can name

Prairie Hearth Family Services (9 staff, 1 office), tech support, simple, core workflow, 2027-01-11 to 2027-02-19.

A family-services nonprofit in Calgary loses its volunteer IT contact just as a new executive director starts. Pradeep quotes a capped quick fix: unlock the director's laptop, find the accounts, secure the desktops. The old contact never answers, the registrar login is in his name, and the cap pushes licensing work to a later job.

Replay: 150 events, 142 calls; 127 native, 1 workaround, 16 gap, 6 outside 1NEON; 10 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renata Kowalczyk, Executive Director | admin | sponsor, decision_maker | Started Jan 4. Reads mail on her phone; in the office 8:30 to 4:30, out at funder visits most Fridays; laptop is the locked one |
| Marcus Bellefleur, Office and Program Coordinator | editor | tech_contact | Tuesday to Friday, 9 to 2, front-desk Windows PC; replies fast, writes short |
| Inez Haldane, Board Treasurer (volunteer) | editor | stakeholder | Evenings only, from her home laptop; pays the bills by Interac e-Transfer |
| Tobias Wren, Former volunteer IT contact | outside 1NEON | stakeholder | Left in the fall; not on 1NEON; answers nothing |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [IBITS IT Services, case study](https://ibits.ca/how-ibits-helped-a-non-profit-recover-its-technology-after-a-difficult-transition/) (small)
  1. "The person who had been managing their IT had left."
  2. "no access to the laptop, no passwords, and no way to continue the work that needed to be done."
  3. "Their computers, server, Microsoft licenses, and security setup were all a mystery."
  4. "The previous IT person never handed over passwords, login information, or proper documentation."
  5. "Staff were also receiving a huge amount of spam emails every day, which slowed down their work and created security risks."
  6. "They were able to unlock the device, retrieve important data, and ensure everything was ready for the new leadership."
  7. "IBITS performed a full assessment of all the nonprofit’s computers, devices, accounts, server, and Microsoft tools."
  8. "the nonprofit was paying full price for Microsoft licenses instead of using TechSoup’s nonprofit discount."
  9. "a modern VOIP system that cost only one-third of what they were previously paying"

## Log

### Mon, Jan 11, 2027

- 10:48 AM Marcus Bellefleur: Marcus emails neon1 from the front desk: the director can't open her laptop and the volunteer who looked after the computers is gone. [S1:1]
- 11:33 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: After a short reply to Marcus, Pradeep sets up the organization before the phone call. `POST /orgs` "Prairie Hearth Family Services"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:53 AM Pradeep Tathineni: `POST /t/{org}/projects` "Locked laptop and unknown accounts"
- 11:55 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 12:22 PM Marcus Bellefleur: Marcus opens the invite on the front-desk PC between phone calls. `GET /me`
- 12:24 PM Marcus Bellefleur: `GET /t/{org}/projects/{project:main}`
- 12:37 PM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items` "Renata can't get into her laptop and nobody has any passwords" [S1:2]
- 12:46 PM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The volunteer who did our IT was Tobias Wren. His last email to us was in October and he never sent a handover. I don't even know who our internet or email a..." [S1:1]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks Marcus. Before I call you tomorrow: does the laptop screen ask for a PIN, a Microsoft email address, or something that says BitLocker? A photo of the ..."

### Tue, Jan 12, 2027

- 9:52 AM Renata Kowalczyk: Renata opens the invite on her phone before her 9 o'clock staff huddle. `GET /me`
- 9:55 AM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 10:03 AM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 10:21 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I've been doing everything on my phone and on paper since I started. The board meets the 21st and I have to open the grant folder that's on that laptop befor..." [S1:2]
- 11:30 AM Pradeep Tathineni: Pradeep and Marcus talk by phone for 25 minutes: one Dell laptop, three desktops, a router with a sticky note, email somewhere in Microsoft. [S1:3]
- 11:58 AM Pradeep Tathineni: `GET /me`
- 12:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Director's laptop, Dell Latitude 5420" [S1:7]
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Front-desk PC and two staff desktops" [S1:7]
- 12:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Email and Microsoft 365" [S1:3]
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The web and email domain, and who registered it" [S1:4]
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Photos of any labels or sticky notes on the laptop, router and desktops"

### Wed, Jan 13, 2027

- 9:41 AM Marcus Bellefleur: `GET /me`
- 9:43 AM Marcus Bellefleur: `GET /t/{org}/projects/{project:main}/items/{item:photos}/comments`
- 9:52 AM Marcus Bellefleur: `POST /t/{org}/docs` "router-and-laptop-labels.jpg"
- 9:54 AM Marcus Bellefleur: `POST /t/{org}/docs/{doc:labels}/done?p={project:main}`
- 10:02 AM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items/{item:photos}/comments` "That's everything with writing on it. The router sticky note just says admin and a phone number, no password. Sorry."
- 11:14 AM Pradeep Tathineni: `GET /me`
- 11:21 AM Pradeep Tathineni: From the photos and the call, Pradeep decides this fits a capped quick fix and writes the quote. `POST /t/{org}/projects/{project:main}/quote` "Get Renata into her laptop, find what the organization runs on, secure the desktops" [S1:6]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Quote is up for Renata to read: 3 to 5 hours at $95 an hour, capped at 5, nothing billed up front. Microsoft pricing and the phone system are left out on pur..."

### Thu, Jan 14, 2027

- 4:28 PM Renata Kowalczyk: Renata gets to the quote on Thursday afternoon, after a day of funder calls. `GET /me`
- 4:31 PM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 4:34 PM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}/items/{item:fix}/comments`
- 4:47 PM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Does the five hours include getting us onto the cheaper Microsoft nonprofit pricing Marcus read about? Also our treasurer Inez needs to see this before I say..." [S1:8]
- 9:40 PM Inez Haldane: Inez opens the invite from her kitchen table after supper. `GET /me`
- 9:43 PM Inez Haldane: `GET /t/{org}/projects/{project:main}/items/{item:fix}/comments`
- 9:58 PM Inez Haldane: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Ninety-five an hour up to five hours is fine with me, but I need the total with GST before I'd sign off. I'd keep the Microsoft question as a separate conver..."

### Fri, Jan 15, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Five hours is $475, plus $23.75 GST, so $498.75 at most. Moving to nonprofit pricing is a separate piece: TechSoup has to confirm the organization first, and..." **(gap)** no email to renata, inez. [S1:8]
- 2:05 PM Renata Kowalczyk: Renata spends Friday at a funder's site visit in Airdrie and doesn't open email until the evening.

### Mon, Jan 18, 2027

- 10:04 AM Renata Kowalczyk: `GET /me`
- 10:06 AM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 10:09 AM Renata Kowalczyk: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:20 AM Renata Kowalczyk: `POST /t/{org}/agreement/sign`
- 10:27 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fix}/approve` **(gap)** no email to op.
- 10:34 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Signed. Please start with the laptop, that's what's stopping me. Marcus can bring it to you whenever suits."
- 11:06 AM Pradeep Tathineni: `GET /me`
- 11:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:19 AM Pradeep Tathineni: Pradeep sees the 29th is the wrong Friday for a three-week job and corrects it. `PATCH /t/{org}/projects/{project:main}`

### Tue, Jan 19, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unlock the director's laptop and copy her files off it" [S1:6]
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Find every account and subscription the organization pays for" [S1:7]
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spam filtering and sender checks on the email domain" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Updates and antivirus on the three desktops, local admin passwords changed"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write down where everything lives, for Renata and the board" [S1:4]
- 11:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:unlock}`

### Wed, Jan 20, 2027

- 12:15 PM Pradeep Tathineni: Pradeep drives to the office at lunch, Marcus lets him in, and he takes the laptop and the router sticky note home.
- 3:02 PM Pradeep Tathineni: `GET /me`
- 3:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Laptop: disk imaged, local reset tried, drive turns out to be encrypted"
- 3:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:unlock}/comments` "The drive is BitLocker-encrypted and the recovery key went to Tobias's personal Microsoft account when the laptop was set up. Without the 48-digit key I can'..."
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:unlock}`
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Marcus, do you have a phone number for Tobias? I'm emailing him tonight, but a call from someone at the office may land better than mine."
- 3:40 PM Pradeep Tathineni: Pradeep emails Tobias from the address on an old invoice, asking for the BitLocker key and the registrar and Microsoft logins. No reply by morning. [S1:4]

### Thu, Jan 21, 2027

- 9:38 AM Marcus Bellefleur: `GET /me`
- 9:44 AM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I called Tobias twice and left a voicemail. It goes straight to voicemail now. Renata goes into the board meeting tonight with no laptop."

### Fri, Jan 22, 2027

- 11:48 AM Marcus Bellefleur: `GET /me`
- 11:52 AM Marcus Bellefleur: Cleaning out the supply closet for the board's thank-you lunch, Marcus finds a binder behind the paper towels labelled IT. `POST /t/{org}/docs` "IT-binder-page-4.jpg"
- 11:54 AM Marcus Bellefleur: `POST /t/{org}/docs/{doc:binder}/done?p={project:main}`
- 12:03 PM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items/{item:unlock}/comments` "Found Tobias's IT binder. Page 4 has a printed sheet that says BitLocker recovery key, with the laptop's name on it. I took a photo, but a couple of the digi..." **(gap)** no email to op. [S1:4]
- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:unlock}/comments` "That's the right sheet, the ID on it matches the laptop. Two digits in the fifth group are unreadable, so there are only 100 combinations to try. I'll do tha..."
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:unlock}`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Laptop: recovery key worked on the 62nd try, files copied to an encrypted drive" [S1:6]
- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:unlock}` [S1:6]
- 3:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:unlock}/comments` "The laptop is open. Her Documents, Desktop and the grant folder are copied to an encrypted external drive, and I made Renata a local admin with a new PIN. Ma..." **(gap)** no email to renata, marcus. [S1:6]

### Mon, Jan 25, 2027

- 9:33 AM Renata Kowalczyk: `GET /me`
- 9:36 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:unlock}/comments` "I have my laptop back and the grant folder is all there. Thank you, I could have cried. I missed the board meeting materials but they were kind about it."
- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inventory}`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Inez, could you list every recurring charge on the organization's card and bank statements for the last six months, with the vendor name as it prints? That's..."
- 9:21 PM Inez Haldane: `GET /me`
- 9:24 PM Inez Haldane: `GET /t/{org}/projects/{project:main}/items/{item:inventory}/comments`
- 9:37 PM Inez Haldane: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "On the Visa ending 4412: Microsoft 365 about $90 a month, a yearly $44 from a domain registrar, and $29 a month to something called BackupVault that nobody a..." [S1:3]

### Tue, Jan 26, 2027

- 11:16 AM Pradeep Tathineni: `GET /me`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "BackupVault, $29 a month on the Visa ending 4412" [S1:3]
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:m365}/comments` "Billing shows nine Business Basic seats at the full retail price. Nonprofits can get the same plan at a deep discount through TechSoup, but that move needs t..." [S1:8]
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "The registrar account is under Tobias's personal Gmail, and Microsoft won't hand over the admin role until the domain is proven with a DNS record. So the reg..." [S1:4]
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accounts: card statements matched, Microsoft billing and registrar found, BackupVault traced"

### Wed, Jan 27, 2027

- 9:50 AM Renata Kowalczyk: `GET /me`
- 9:56 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "I'll write the registrar letter tonight. Marcus will scan the incorporation certificate, it's in the filing cabinet under S."
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desktops: Windows updates, antivirus on, local admin passwords changed, guest accounts off"
- 11:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:desktops}`

### Thu, Jan 28, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Incorporation certificate and the signed registrar letter"
- 11:22 AM Marcus Bellefleur: Marcus passes on that the phone bill went up again this month and asks whether the same fix covers it. `POST /t/{org}/projects/{project:main}/items/{item:m365}/comments` "Side question from the front desk: the phone line costs us $410 a month and nobody can take calls from home. Renata read that a cloud phone system can cost a..." [S1:9]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move Microsoft 365 to nonprofit pricing through TechSoup" (workaround) A quick fix has one quote and one signature, so a follow-on job can only be recorded as a change against this one..
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:techsoup}/comments` "We've used 3.75 of the 5 hours and the registrar and Microsoft admin work still needs about an hour. The nonprofit pricing move would be extra, and I'd rathe..." **(gap)** no email to renata.
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Chasing Tobias: three emails and a voicemail, no answer"

### Fri, Jan 29, 2027

- 10:40 AM Tobias Wren: Pradeep's third email to Tobias comes back with an out-of-office reply that runs until February 22. [S1:1]
- 12:20 PM Marcus Bellefleur: `GET /me`
- 12:27 PM Marcus Bellefleur: `POST /t/{org}/docs` "incorporation-certificate.pdf"
- 12:28 PM Marcus Bellefleur: `POST /t/{org}/docs/{doc:cert}/done?p={project:main}`
- 12:36 PM Marcus Bellefleur: Renata hands Marcus the signed letter on paper and he scans it on the office copier. `POST /t/{org}/docs` "registrar-letter-signed.pdf"
- 12:37 PM Marcus Bellefleur: `POST /t/{org}/docs/{doc:letter}/done?p={project:main}`
- 1:05 PM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:techsoup}/comments` "Not now. TechSoup told me verification takes about four weeks and the board wants to see the first full month of budget numbers before we change anything. Pl..."
- 1:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:techsoup}`
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, January 29"
- 1:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Update for everyone: Renata has her laptop, the desktops are patched, and the registrar letter is with them. I moved the finish date to February 12 because t..."

### Wed, Feb 3, 2027

- 5:05 PM Renata Kowalczyk: `GET /me`
- 5:12 PM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "The registrar moved the domain into my account this afternoon, faster than they said. I'm in, and I changed the password. What do you need from me next?" **(gap)** no email to op.

### Thu, Feb 4, 2027

- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mailauth}`
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Domain proven to Microsoft, Renata made admin, spam rules and SPF, DKIM and DMARC records added" [S1:5]
- 12:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mailauth}`
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mailauth}/comments` "Spam rules are on and the domain now publishes sender checks, so forged mail from our own name gets rejected. Renata is the only global admin on the Microsof..." [S1:5]

### Fri, Feb 5, 2027

- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the organization runs on, and who holds each login" [S1:7]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/docs` "PHFS-accounts-and-devices.pdf" [S1:7]
- 11:53 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:writeup}/done?p={project:main}`
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write-up and a 20 minute video walkthrough with Renata, not billed so the job stays at five hours"
- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vault}`
- 12:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:handover}` "Renata signs in to her own laptop. Every account the organization pays for is named with who holds it. Email is protected and the desktops are patched." [S1:6]
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, February 5"

### Mon, Feb 8, 2027

- 10:10 AM Marcus Bellefleur: On Monday morning the front-desk printer stops printing after the weekend's Windows update. `GET /me`
- 10:14 AM Marcus Bellefleur: `POST /t/{org}/projects/{project:main}/items/{item:desktops}/comments` "The front-desk printer won't print since the update came through over the weekend. It says driver unavailable. Is that from your changes?"
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:desktops}/comments` "Yes, the update swapped the printer driver. I rolled it back remotely and printed a test page, it's working. I'm not billing this one."
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Front-desk printer driver rolled back after the update"
- 4:40 PM Renata Kowalczyk: `GET /me`
- 4:43 PM Renata Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 4:51 PM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "I read the list and checked it against what Marcus and I know. I can sign in to the laptop, the domain, and the Microsoft admin page myself. Accepting now."
- 5:04 PM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/handover/accept` **(gap)** no email to op. [S1:6]

### Tue, Feb 9, 2027

- 11:14 AM Pradeep Tathineni: `GET /me`
- 11:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:30 AM Pradeep Tathineni: The suggested final invoice doesn't know 5 billable hours is where the cap sits, so Pradeep sets its lines by hand. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`

### Wed, Feb 10, 2027

- 9:35 PM Inez Haldane: `GET /me`
- 9:38 PM Inez Haldane: `GET /t/{org}/projects/{project:main}/items/{invoice:final}/comments` **(gap)** not recorded: invoice.opened.
- 9:52 PM Inez Haldane: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "I sent the e-transfer tonight to the address on the invoice and my bank bounced it, saying auto-deposit isn't turned on for that address. Which address shoul..."

### Thu, Feb 11, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Sorry, that's on me. The invoice shows my general address, which doesn't take e-transfers. I've emailed you the right one. The amount is $498.75, and there's..." **(gap)** no email to inez.
- 11:27 AM Pradeep Tathineni: Pradeep wants Interac e-Transfer details printed on this client's invoices, and finds 1NEON only lets him add a free-text note. **(gap)** Invoices print no payment instructions. A client paying by e-Transfer had to be emailed the address..

### Tue, Feb 16, 2027

- 9:30 PM Inez Haldane: After the Family Day long weekend, Inez sends the e-transfer to the corrected address. `GET /me`
- 9:34 PM Inez Haldane: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Sent again tonight to the new address, reference C1AbK7Mq. It went through this time."

### Wed, Feb 17, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`
- 11:20 AM Pradeep Tathineni: With the invoice paid, Pradeep moves the card to Closed by hand: a quick fix doesn't close itself when its one invoice is paid. **(gap)** Closing a paid quick fix is a manual card move..

### Thu, Feb 18, 2027

- 10:30 AM Renata Kowalczyk: `POST /t/{org}/projects/{project:main}/stream` "Marcus says the junk mail is down to maybe five a day from forty. Thank you both, the board was happy with the one-page list." [S1:5]
