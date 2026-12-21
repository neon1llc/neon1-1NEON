# SEC-E03: An insurer's penetration-test demand becomes a monthly check on a Duluth outdoor retailer

Brule River Outfitters (41 staff, 3 stores, a warehouse and a web store), security readiness, simple, established workflow, 2027-09-07 to 2027-11-15.

A Duluth outdoor retailer's cyber insurer will not renew without an independent penetration test. The owner signs up free, and Pradeep scopes ten internet addresses. Six more turn up that nobody listed. The first night finds a forgotten port at the Grand Marais store, closed by morning. A hosting contractor holds up one test, the report has a mistyped address, and one risk is accepted in writing. The insurer gets its letter on time, and the owner approves a monthly test.

Replay: 150 events, 141 calls. 132 native, 7 workaround, 3 gap, 8 outside 1NEON. 3 access events missing.

Access records: 6. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Joanne Halvorsen, Owner and president | admin | sponsor, decision_maker | Monday to Wednesday mornings at her HQ desk, Thursday to Sunday on the Duluth sales floor with only her phone, evenings after 7:30. Asks what it costs and who gets blamed. At the Minneapolis buying show October 19 to 21. |
| Luis Barrientos, IT and ecommerce manager | editor | tech_contact | The only IT person. At HQ 7:30 to 4 Central on one laptop, checks mail after dinner. Writes short numbered lines with counts and times. Off Saturdays. |
| Teresa Okonkwo, Controller | editor | stakeholder | Pays vendors by ACH on Thursdays. Closes the books on the first three business days of every month and answers nothing then. Writes full sentences on a desktop. |
| Marguerite Doyle, Commercial insurance broker, Northern Lakes Insurance Group | outside 1NEON | stakeholder | Speaks for the carrier's underwriter. Office closed on Columbus Day and Veterans Day. Wants everything one working day before the carrier's cutoff. |
| Kyle Ferreira, Owner, Fernhill Digital (built the web store) | outside 1NEON | stakeholder | Hosts the staging store on his own server. Answers email in bursts, away fishing September 27 to October 3. |
| Anil Rao, Support lead, Lakehead Colocation | outside 1NEON | stakeholder | Needs written notice before anyone scans servers on his network. Replies the same business day. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons at his desk. Runs tests from his own host after the stores close, never against more than the signed addresses, and phones the client about anything serious the same day. |

## Sources

- **S1** [Formation Tech, client case study](https://formationtech.co.uk/case-study/external-pentest) (small)
  1. "The customer's insurer had mandated penetration testing as a condition of cover"
  2. "the business needed independent assurance that its external-facing infrastructure was genuinely secure"
  3. "beginning with an initial scope of ten IP addresses"
  4. "identified an issue with a port within the network that had not previously been picked up"
  5. "it represented a meaningful risk that could have been exploited as part of a broader attack chain"
  6. "The issue was reported, validated and remediated, closing down an exposure the business had been unknowingly carrying."
  7. "the customer chose to expand the scope of testing, increasing the number of IP addresses under review to gain broader visibility"
  8. "the retailer now receiving monthly penetration testing at a highly competitive rate"
  9. "the regular cadence of testing means new exposures are surfaced quickly rather than discovered after the fact"

## Log

### Tue, Sep 7, 2027

- 9:12 AM Marguerite Doyle: Marguerite emails the November 1 renewal terms: the carrier wants an independent external penetration test report, dated within 60 days of renewal, in her hands by October 15. [S1:1]

### Wed, Sep 8, 2027

- 8:38 AM Joanne Halvorsen: A fellow member of the Duluth chamber of commerce had mentioned neon1. Joanne fills in the form at her desk before the Duluth store opens. `POST /auth/signup` "Joanne Halvorsen"
- 8:46 AM Joanne Halvorsen: `GET /me`
- 9:02 AM Joanne Halvorsen: `POST /t/{org}/projects` "Insurer's penetration test"
- 9:21 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items` "The insurer wants someone outside to test what the internet can see of us" [S1:1]
- 9:36 AM Joanne Halvorsen: `POST /t/{org}/docs` "northern-lakes-2027-renewal-requirements.pdf" [S1:1]
- 9:37 AM Joanne Halvorsen: `POST /t/{org}/docs/{doc:ins}/done?p={project:test}`
- 9:58 AM Joanne Halvorsen: `POST /t/{org}/members/invite`
- 10:41 AM Luis Barrientos: `GET /me`
- 10:44 AM Luis Barrientos: `GET /t/{org}/projects/{project:test}`
- 11:20 AM Luis Barrientos: `PATCH /t/{org}/projects/{project:test}/items/{item:scope}` "Ten addresses as I know them. 1 HQ and warehouse firewall. 2 Duluth store firewall. 3 Grand Marais store firewall. 4 Two Harbors store firewall. 5 VPN gatewa..." [S1:3]
- 11:49 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:ask}/comments` "1. I ran a free scanner against the web store in March last year, 31 mediums, and I fixed 9. 2. I never tested the stores, they sit behind the cable company'..." [S1:2]
- 12:35 PM Luis Barrientos: `POST /t/{org}/docs` "hq-firewall-export.cfg" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 12:52 PM Luis Barrientos: `POST /t/{org}/docs` "hq-firewall-port-forwards.png"
- 12:53 PM Luis Barrientos: `POST /t/{org}/docs/{doc:nat}/done?p={project:test}`
- 3:12 PM Teresa Okonkwo: `GET /me`
- 3:31 PM Teresa Okonkwo: `POST /t/{org}/projects/{project:test}/items/{item:ask}/comments` "Marguerite told me by phone that without the report the cyber limit drops from $1 million to $250,000 and the premium goes up about 18 percent. That is a lit..." [S1:1]
- 5:40 PM Pradeep Tathineni: The new-prospect email reaches Pradeep at his desk in the early evening Eastern. He reads the form, the request and the renewal PDF before answering. `GET /me`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Joanne, Luis and Teresa. I read the request and the carrier's page. A penetration test is a person trying, with your written permission, to get in through..."
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:ask}/triage` [S1:2]
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "What does the internet see of Brule River today?" [S1:3]

### Thu, Sep 9, 2027

- 8:22 PM Joanne Halvorsen: `GET /me`
- 8:35 PM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:see}/comments` "Three stores: Duluth in Canal Park, Grand Marais, Two Harbors, plus the warehouse and office on Lakeside. The web store is about 40 percent of sales from Nov..."

### Fri, Sep 10, 2027

- 8:41 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:see}/comments` "Addresses 1 to 5 and 10 are static IPs from Northland Cable, one per site. 6 is mine, a mail relay in the HQ closet. 7 to 9 are Lakehead's rack, and Kyle Fer..."

### Mon, Sep 13, 2027

- 1:30 PM Pradeep Tathineni: Forty-minute call with Joanne and Luis on speaker from the HQ break room. Pradeep explains what he will and will not do, and Joanne asks who pays if a test knocks something over.
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Testing runs only after 9:30 pm Central, Sunday to Thursday" [S1:3]
- 2:40 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/move`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Read the renewal terms and Luis's notes, fit call with Joanne and Luis"

### Tue, Sep 14, 2027

- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:see}/comments` "Luis, thank you. Two questions. Does anything at the Grand Marais or Two Harbors stores forward a port to a PC or a device inside? And is any address on your..." [S1:3]
- 3:36 PM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:see}/comments` "Address 10 is used by the point-of-sale vendor's support people. Grand Marais I'm not sure about, the inventory vendor's tech did something there in 2022 so ..."

### Wed, Sep 15, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/move`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "An outside test of your ten internet addresses, with the retest included" [S1:3]
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "An automated scan of the same ten addresses, with my read of the results"
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/proposals`

### Thu, Sep 16, 2027

- 10:18 AM Teresa Okonkwo: `GET /me`
- 10:26 AM Teresa Okonkwo: `POST /t/{org}/projects/{project:test}/items/{item:oa}/comments` "Are the retest and the letter for the broker inside the $4,200, or are they extra? I also need to know when the deposit is due, because I pay on Thursdays an..."
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:oa}/comments` "Both are inside the $4,200. The deposit is 30 percent, $1,260, and the invoice appears when Joanne approves. If she approves by Wednesday noon you can pay it..."

### Fri, Sep 17, 2027

- 2:05 PM Marguerite Doyle: Joanne phones Marguerite from the sales floor. Marguerite says a scan alone will not satisfy the underwriter: she needs a tester's report that lists addresses, findings and a dated retest. [S1:1]

### Mon, Sep 20, 2027

- 9:08 AM Joanne Halvorsen: `GET /me`
- 9:36 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:oa}/comments` "Luis keeps telling me nothing is wrong, and I believe him, but the point of paying is that someone else says it. What happens if you find something bad? Who ..." [S1:2]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:oa}/comments` "Anything serious, meaning someone could get in or read customer data, I phone to Luis the same morning, before it goes in any report. Then he fixes it and I ..."
- 1:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:ob}`

### Tue, Sep 21, 2027

- 8:52 AM Joanne Halvorsen: `GET /me`
- 8:56 AM Joanne Halvorsen: `GET /t/{org}/agreement`
- 9:09 AM Joanne Halvorsen: `POST /t/{org}/agreement/sign`
- 9:14 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:oa}/approve` [S1:2]
- 1:30 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:test}`
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/move`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/invoices/{invoice:dep}/issue`
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Brule River's written permission to test the ten addresses" [S1:3]
- 2:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Lakehead Colocation's notice period for the web store servers"
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Confirm in writing whose each of the ten addresses is"

### Wed, Sep 22, 2027

- 8:09 AM Luis Barrientos: `GET /me`
- 8:20 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:colo}/comments` "Sent Anil Rao at Lakehead the notice at 8:10 with Pradeep's scanning host and the nights. His portal says five business days before a scan, so the first nigh..."
- 9:30 AM Anil Rao: Anil Rao confirms by email that Lakehead has the notice, will watch for the scanning host's address, and wants a phone call before anything heavy runs against the rack.
- 10:02 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:own}/comments` "Northland's portal shows all eight statics under our account, and Lakehead's email says 7 to 9 are ours. I checked the web store's DNS and it points at 7. No..." [S1:3]
- 10:04 AM Luis Barrientos: `PATCH /t/{org}/projects/{project:test}/items/{item:own}`

### Thu, Sep 23, 2027

- 7:50 AM Joanne Halvorsen: `GET /me`
- 7:55 AM Joanne Halvorsen: `POST /t/{org}/docs` "authorization-to-test-signed.pdf"
- 7:56 AM Joanne Halvorsen: `POST /t/{org}/docs/{doc:authsig}/done?p={project:test}`
- 8:01 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:auth}/comments` "Signed and uploaded, before the Duluth store opens. I put Luis's cell and my own on the page for the stop call, and Ingrid's number is there too since Grand ..."
- 8:03 AM Joanne Halvorsen: `PATCH /t/{org}/projects/{project:test}/items/{item:auth}`

### Fri, Sep 24, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/invoices/{invoice:dep}/payments`
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Passive footprint: DNS names, certificates, search results and the cable company's address blocks for bruleriveroutfitters.com"
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/chat` "Joanne, Luis: the footprint turned up six addresses that are not on the list of ten, among them two cameras' recorders and a staging copy of the web store. I..." **(gap)** no email to joanne, luis. [S1:7]
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Add six addresses the footprint found to the test" [S1:7]

### Mon, Sep 27, 2027

- 9:12 AM Joanne Halvorsen: `GET /me`
- 9:18 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:chg}/comments` "Six more addresses I did not know I had is exactly what I am paying for, so yes. Kyle built that store and I don't want to lose him over this, so please make..." [S1:7]
- 9:21 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:chg}/approve-change` [S1:7]
- 12:24 PM Kyle Ferreira: Pradeep emails Kyle Ferreira for permission to test the two Fernhill servers. Kyle's auto-reply says he is fishing the Gunflint Trail and will answer Monday, October 4.
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Kyle Ferreira's written OK to test the staging store and the rental booking page" (workaround) The blocker is an outside contractor, not the client, and nothing on the item or the project tells Joanne to chase him or when his answer is due..
- 10:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "High: port 8443 at Grand Marais still opens a 2022 inventory console" (workaround) The report grades findings High, Medium and Low, but a risk item holds only likelihood, impact and mitigation, so the grade is typed into the title.. [S1:4]

### Tue, Sep 28, 2027

- 8:02 AM Luis Barrientos: `GET /me`
- 11:08 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:f1}/comments` "Pradeep phoned at 7:46 and I took the forward off the Grand Marais firewall at 11:05, then changed the console's login. Ingrid says the inventory vendor's te..."
- 10:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:f1}/comments` "Checked from outside tonight at 9:55. Port 8443 no longer answers on address 3, and the console is not reachable by any other port I tried on that address. R..." [S1:6]
- 10:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:f1}` [S1:6]
- 10:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Monday night: HQ and the three store firewalls, every port, service checks; found the Grand Marais console; the morning call to Luis and the recheck"

### Wed, Sep 29, 2027

- 9:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Medium: the web store's admin login takes unlimited guesses and needs no second step" [S1:5]

### Thu, Sep 30, 2027

- 9:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Medium: the mail relay accepts the oldest encryption, and its certificate lapsed August 30"
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Wed and Thu nights, after phoning Anil at Lakehead: web store and both app servers, VPN, mail relay, point-of-sale relay"

### Sun, Oct 3, 2027

- 9:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "High: three management pages for cameras and a modem answer from the internet" [S1:7]
- 10:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Sunday night: the six extra addresses, the recorders and the modem; phoned Luis Monday about the Two Harbors login"

### Mon, Oct 4, 2027

- 8:30 AM Luis Barrientos: `GET /me`
- 8:33 AM Luis Barrientos: `GET /t/{org}/projects/{project:test}`
- 9:05 AM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:f6}/comments` "Pradeep phoned at 7:52 and I closed all three forwards by 8:55. The managers at Two Harbors and Duluth now watch their cameras in the maker's phone app. Two ..."
- 4:30 PM Kyle Ferreira: Kyle emails Pradeep from his truck: yes to the staging store, no to the rental booking page, because it shares a server with four other Fernhill customers who have not agreed to anything.
- 5:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:kyle}` "Kyle says yes to the staging store, in writing, October 4. He says no to the rental booking page, so address 12 is not tested and its $140 comes off the change."

### Tue, Oct 5, 2027

- 9:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "High: the staging store holds a copy of the live customer table behind the template's starter admin login"
- 10:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Tuesday night: the staging store, with Kyle's permission; phoned Luis Wednesday morning about the customer table"

### Thu, Oct 7, 2027

- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Wrote the report: seven findings, evidence for each, and the order I would fix them in"

### Fri, Oct 8, 2027

- 11:45 AM Pradeep Tathineni: `POST /t/{org}/docs` "brule-river-external-test-report-2027-10-08.pdf"
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep1}/done?p={project:test}`
- 1:52 PM Luis Barrientos: `GET /me`
- 1:54 PM Luis Barrientos: `GET /t/{org}/projects/{project:test}`
- 1:58 PM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:f6}/comments` "Page 9 gives the Two Harbors recorder as an address ending in .4, and ours ends in .24. The forward I closed Monday was the right one, but anyone reading pag..."
- 2:20 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:rep1}?p={project:test}`
- 2:28 PM Pradeep Tathineni: `POST /t/{org}/docs` "brule-river-external-test-report-2027-10-08-v2.pdf" (workaround) Every seat, including any added later, can open a report that lists weaknesses that are not fixed yet, and a file cannot be limited to named people..
- 2:29 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep2}/done?p={project:test}`
- 2:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:metric}` "Open findings (high and critical)" [S1:6]
- 7:48 PM Joanne Halvorsen: `GET /me`
- 7:50 PM Joanne Halvorsen: `GET /t/{org}/projects/{project:test}`
- 7:52 PM Joanne Halvorsen: `GET /t/{org}/docs/{doc:rep2}/download?p={project:test}`
- 8:05 PM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:f6}/comments` "Bryn's nephew put the Two Harbors box in and used the login off the sticker. I am not angry with him. I just don't want that to be true of anything we own, s..."

### Mon, Oct 11, 2027

- 10:10 AM Kyle Ferreira: Kyle deletes the customer and order tables from staging on Columbus Day morning, puts the staging page behind a password at the web server, and texts Luis a screenshot.
- 3:38 PM Luis Barrientos: `GET /me`
- 3:40 PM Luis Barrientos: `GET /t/{org}/projects/{project:test}`
- 3:45 PM Luis Barrientos: `POST /t/{org}/projects/{project:test}/items/{item:metric}/comments` "1. Admin second step is on and locks after five tries, put on a copy first and live Wednesday at 11:20. 2. Duluth firmware updated Friday night. 3. Kyle clea..."

### Tue, Oct 12, 2027

- 10:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items/{item:metric}/comments` "Retest tonight, 9:30 to 10:50. All three high findings are closed and reachable by no path I tried: the Grand Marais port, the three management pages, and th..." [S1:6]
- 10:54 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:f2}`
- 10:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:f6}`
- 10:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:f8}`
- 10:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:metric}` [S1:6]
- 10:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Retest night: each closed finding checked again from outside, plus the admin login settings, after an afternoon of setup"

### Wed, Oct 13, 2027

- 9:20 AM Joanne Halvorsen: `GET /me`
- 9:22 AM Joanne Halvorsen: `GET /t/{org}/projects/{project:test}`
- 9:38 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/items/{item:f3}/comments` "I accept the old mail encryption staying on until the label printer is replaced, no later than January 31. Luis keeps the relay's inside-only port on until t..." (workaround) Joanne's acceptance of the remaining risk is a comment, with no signature, no expiry date and nothing that reminds anyone on January 31..
- 12:48 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:test}`
- 12:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:f3}` "Address 6 still offers TLS 1.0 and 1.1 and its certificate was renewed October 7. Not an open relay. Accepted in writing by Joanne Halvorsen on October 13, u..."
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/invoices` (workaround) The $140 credit for the address that could not be tested is a hand-typed negative line, because a credit can only reduce an invoice that has already been issued..
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/invoices/{invoice:fin}/issue`
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/docs` "brule-river-test-letter-2027-10-13.pdf"
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:letter}/done?p={project:test}`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "One-page letter for the broker, evidence folder, and the handover notes"
- 2:22 PM Pradeep Tathineni: The letter is meant for the broker and not the whole report, but Marguerite has no seat here. Pradeep tells Joanne to download it and forward it herself. **(gap)** The carrier's broker is outside the organization, so the letter leaves 1NEON in someone's email and nothing records who opened it..

### Thu, Oct 14, 2027

- 10:30 AM Marguerite Doyle: Marguerite receives the letter Joanne forwarded and sends it to the underwriter a day before her cutoff. The carrier asks no questions about the 8443 finding. [S1:1]

### Fri, Oct 15, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:08 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:test}`
- 12:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:ha}` "The report, the one-page letter and the evidence folder sit in Brule River's own shared drive, under Joanne's account. My scanning host and its licenses stay..."
- 12:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:hb}` "Luis and Joanne own the firewall, registrar, web store admin and mail relay logins, and Luis keeps them in the company password manager. I never held a login..."
- 12:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:hc}` "Report v2, the letter and the evidence screenshots, walked through with Joanne and Luis by phone on October 8, and again on October 13 after the retest."
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:hd}` "Luis walked the three store managers through the cable company's scan alert and the stop call on October 14, twenty minutes by phone each. Each now has the r..."
- 12:23 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:he}` "The recorders' starter logins, the inventory vendor's remote access and the staging copy of the customer table are gone. Luis's yearly free scan stays, as a ..."
- 12:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:test}/items/{item:hf}` "My scanning host is off Lakehead's and Northland's watch lists on November 12, when the free re-checks end. I hold no login to any Brule River system and hav..."
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "When the cable company or Lakehead says someone is scanning us"
- 12:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/items` "Free re-checks and questions through November 12"
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/move`
- 12:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/handover`

### Mon, Oct 18, 2027

- 9:02 AM Joanne Halvorsen: `GET /me`
- 9:20 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:test}/handover/accept`

### Mon, Oct 25, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects` "Monthly outside test" (workaround) The monthly test continues the same work, but the first project is accepted and finished, so a second project repeats the template items and asks for a second approval.. [S1:8]
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Test the fifteen addresses every month for a year" [S1:9]
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/proposals`

### Thu, Oct 28, 2027

- 3:15 PM Pradeep Tathineni: Teresa's Thursday ACH run includes the final invoice, $3,640, due the same day. `POST /t/{org}/projects/{project:test}/invoices/{invoice:fin}/payments`

### Tue, Nov 2, 2027

- 9:05 AM Joanne Halvorsen: `GET /me`
- 9:22 AM Joanne Halvorsen: `POST /t/{org}/projects/{project:prog}/items/{item:om}/approve` [S1:8]
- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices` (workaround) Nothing repeats a monthly bill or reminds anyone to draft the next one, so each month's invoice is made by hand..
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:r1}/issue`

### Fri, Nov 12, 2027

- 9:40 AM Pradeep Tathineni: Veterans Day closed the bank on Thursday, so Teresa's ACH for the first monthly invoice posts on Friday. `POST /t/{org}/projects/{project:prog}/invoices/{invoice:r1}/payments`

### Mon, Nov 15, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:test}/move`
