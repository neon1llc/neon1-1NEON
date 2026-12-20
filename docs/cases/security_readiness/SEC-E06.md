# SEC-E06: A supported-living charity asks for an outside view of all fourteen control areas and its nine suppliers

Kestrel Hill Supported Living (141 staff, three group homes and a day program, about 190 adults supported, Madison office), security readiness, involved, full workflow, 2027-09-07 to 2028-03-03.

A Wisconsin charity that holds care plans and medication records for 190 adults must answer its audit committee and a cyber insurer. Pradeep assesses it as a prospect, then converts to a fixed-price review of fourteen control areas, nine suppliers and a response-plan outline. A phished mailbox lands mid-review, two suppliers stall, and one finding is argued down. The board gets a ranked plan.

Replay: 350 events, 327 calls; 314 native, 0 workaround, 13 gap, 23 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Margit Halvorsen, Finance Director | admin | sponsor, decision_maker | In the office Monday to Thursday, 8 to 4:30, half a day Friday. Pays vendors on the 1st and 15th only. Anything over $15,000 needs the audit committee chair's written yes. Away October 25 to 27. |
| Dale Okonkwo, IT Manager | editor | tech_contact | Runs IT with one part-time helper. Desk 7:30 to 4, on call nights. Out sick November 15 to 17. Answers the phone faster than the page. |
| Odalys Brennan, Quality and Compliance Manager | editor | approver, stakeholder | On site Tuesday to Thursday; Mondays she drives between the homes and reads the page on her phone. Owns the policies and the incident register. |
| Joelle Pruitt, Director of Residential Services | editor | stakeholder | Runs the three group homes. Phone first, page in the evening after 7. Medication audits take her first week of every month. |
| Renee Castellanos, Chief Executive | viewer | sponsor | Reads on her phone between board and county meetings. Wants one page, not the report. |
| Harlan Voss, Audit committee chair, board of directors | outside 1NEON | decision_maker | Retired CPA. Answers by email in the evening and signs anything over $15,000 in writing. |
| Gus Lindqvist, Service lead, Dunmore Managed IT | outside 1NEON | stakeholder | Runs the helpdesk, patching and backups under contract. Answers by phone, slowly by email. |
| Priscilla Wen, Account manager, Pelican Care Records | outside 1NEON | stakeholder | Replies in batches. Security questions go to a team she has to ask first. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Central-time days for calls, interviews and writing; no Fridays after 3. |

## Sources

- **S1** [Adapta Consulting, client case study](https://adaptaconsulting.co.uk/case-studies/seeability-information-and-cyber-security-review/) (mid)
  1. "The charity holds a great deal of confidential and personal information about the people it supports"
  2. "SeeAbility’s security depended on theirs."
  3. "Adapta structured the review around the fourteen control areas of the ISO 27001 information security standard."
  4. "interviewed staff who handle sensitive data"
  5. "Emerging findings were discussed with the IT Manager and Finance Director before the report was finalised."
  6. "Adapta followed up where responses were slow, and recorded an outcome for each supplier"
  7. "the review included a proposed structure and contents for an information security response plan"
  8. "The report set out findings and recommendations for each control area, with the level of risk assessed."

## Log

### Tue, Sep 7, 2027

- 10:12 AM Margit Halvorsen: The audit committee asked on August 31 whether anyone outside has looked at how care records are protected, and the insurer's renewal form arrived. A peer at another provider names neon1. `POST /auth/signup` "Margit Halvorsen" [S1:1]
- 10:21 AM Margit Halvorsen: `GET /me`
- 10:48 AM Margit Halvorsen: `POST /t/{org}/projects` "An outside review of how we protect resident records, and of the suppliers that hold them" [S1:3]
- 10:54 AM Margit Halvorsen: `PATCH /t/{org}/projects/{project:main}` [S1:1]
- 11:21 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items` "The audit committee wants someone outside to tell us how well we protect 190 people's records" [S1:1]
- 11:40 AM Margit Halvorsen: `POST /t/{org}/docs` "cyber-insurance-renewal-questionnaire-2027.pdf"
- 11:41 AM Margit Halvorsen: `POST /t/{org}/docs/{doc:ins}/done?p={project:main}`
- 12:08 PM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items` "Pelican Care Records: care plans, medication charts and incident reports" [S1:2]
- 3:14 PM Pradeep Tathineni: `GET /me`
- 3:17 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 3:51 PM Pradeep Tathineni: `POST /t/{org}/chat` "Margit, Pradeep at neon1. You have marked the project as holding personal and health information, which is right, so please keep resident names and records o..."

### Wed, Sep 8, 2027

- 8:05 AM Margit Halvorsen: `GET /me`
- 8:11 AM Margit Halvorsen: `POST /t/{org}/members/invite`
- 8:52 AM Dale Okonkwo: `GET /me`
- 9:20 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Dale here. Honestly I am the security team, and the part I lose sleep over is not our laptops, it is the nine suppliers who each hold a piece of the resident..." [S1:2]
- 1:33 PM Odalys Brennan: `GET /me`
- 1:49 PM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Our policies are in a binder and on the shared drive, last approved by the board in October 2022. I keep the incident register, and most months it has someth..."

### Thu, Sep 9, 2027

- 4:08 PM Pradeep Tathineni: `GET /me`
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which systems hold or reach resident records, and who supplies and supports each?" [S1:2]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who owns each policy, and when was each last approved?"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Sep 10, 2027

- 8:44 AM Dale Okonkwo: `GET /me`
- 8:58 AM Dale Okonkwo: `POST /t/{org}/docs` "systems-and-suppliers-2027.xlsx"
- 8:59 AM Dale Okonkwo: `POST /t/{org}/docs/{doc:sys}/done?p={project:main}`
- 9:22 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:sys}/comments` "Sheet is up. Nine suppliers: Pelican, Tallgrass for payroll, Dunmore for helpdesk and backups, Microsoft, Meridian for donors, Lakeshore for the website, Cas..." [S1:2]

### Tue, Sep 14, 2027

- 9:31 AM Odalys Brennan: `GET /me`
- 9:44 AM Odalys Brennan: `POST /t/{org}/docs` "policy-binder-index-2022.pdf"
- 9:45 AM Odalys Brennan: `POST /t/{org}/docs/{doc:pol}/done?p={project:main}`
- 10:02 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:pol}/comments` "Index of the binder is up: eleven policies, seven of them approved in 2022 and none since. Nobody is named as owner of the incident policy, which in practice..."

### Thu, Sep 16, 2027

- 3:48 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365 tenant, bought and supported through Dunmore" [S1:2]
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dunmore Managed IT: helpdesk, patching and the nightly backup" [S1:2]
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tallgrass Payroll and the HR file for every employee"
- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No resident record is opened, copied or attached here" [S1:1]
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The insurer wants an outside statement by November 30, before renewal on December 1"

### Tue, Sep 21, 2027

- 3:30 PM Pradeep Tathineni: Pradeep spends an afternoon at the Madison office with Odalys and the Maple House night supervisor, who walks through how handover notes and the medication chart pass between shifts. [S1:4]
- 5:09 PM Pradeep Tathineni: `GET /me`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pol}/comments` "Notes from this afternoon. At Maple House the medication chart is on a tablet in the office, the care plan is printed for the night shift, and the printout g..." [S1:4]
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Office visit, Odalys and the Maple House night supervisor, and reading the policy index"

### Thu, Sep 23, 2027

- 9:12 AM Margit Halvorsen: `GET /me`
- 9:26 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Before I take this to Harlan, what size of number are we talking about? Anything over $15,000 needs his signature, and he will want to know I looked at a sma..."

### Fri, Sep 24, 2027

- 12:40 PM Pradeep Tathineni: `GET /me`
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Margit, a review that covers all fourteen areas and the suppliers will land between $17,000 and $23,000, and a paper-only version about half of that. I will ..."

### Tue, Sep 28, 2027

- 8:38 AM Dale Okonkwo: `GET /me`
- 8:55 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:sys}/comments` "Last night I ran the Microsoft user list against Odalys's sheet of people who left this year. Seventeen accounts still sign in for people who are gone, four ..."
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accounts still active for people who have left"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Suppliers with a security document or answer on file" [S1:6]
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Control areas with a named owner and a current document"

### Wed, Sep 29, 2027

- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A supplier never answers the questionnaire" [S1:6]
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evidence arrives with a resident's name on it"

### Mon, Oct 4, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: The paper review: fourteen areas read against your documents, no suppliers" [S1:3]
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: The full review: fourteen areas, how systems are set up, and all nine suppliers" [S1:8]
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Option B, with a recheck of the fixes in April"
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dale's systems sheet, Odalys's policy index, the insurer's form; pricing three options"

### Wed, Oct 6, 2027

- 8:15 AM Margit Halvorsen: `GET /me`
- 8:34 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "A fits under Harlan's line, but it would not tell me whether any of it is true. I would only take A if the committee refuses to go past $15,000."
- 9:20 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Please make sure B covers what Dunmore can reach, not only what I run myself. They have remote tools on every laptop and I have never seen what those tools c..."

### Thu, Oct 7, 2027

- 2:44 PM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I want the outline of an incident response plan inside B. My phone tree is the whole plan today, and I would rather give the board a structure than a promise." [S1:7]

### Mon, Oct 11, 2027

- 10:03 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Harlan will sign B if it is fixed and nothing goes past $19,000 without his written yes. He also asks whether a separate letter for the insurer is in the price."

### Tue, Oct 12, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is fixed at $18,900. The insurer's letter is not in it, because it has to say things the review has not found yet; I can write it as a priced change once t..."
- 6:40 PM Harlan Voss: Harlan emails Margit that evening: the committee approves option B at $18,900 fixed, with any change over $19,000 total coming back to him in writing before work starts.

### Wed, Oct 13, 2027

- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 4:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Oct 14, 2027

- 8:20 AM Margit Halvorsen: `GET /me`
- 8:24 AM Margit Halvorsen: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:38 AM Margit Halvorsen: `POST /t/{org}/agreement/sign`
- 8:52 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 3:48 PM Pradeep Tathineni: `GET /me`
- 3:50 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 3:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 4:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 7:20 PM Joelle Pruitt: `GET /me`
- 7:41 PM Joelle Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Joelle. I can give Pradeep an hour at Maple House and an hour at Birch Lane, and the night leads can do a phone call at the end of their shift. Please nothin..." [S1:4]

### Fri, Oct 15, 2027

- 6:55 AM Renee Castellanos: `GET /me`
- 9:02 AM Margit Halvorsen: `GET /me`
- 9:09 AM Margit Halvorsen: `POST /t/{org}/events` "Margit at her sister's wedding, no email"
- 12:31 PM Pradeep Tathineni: `GET /me`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Documents, first interviews and questionnaires"
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Interviews and system checks"
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Suppliers and the interim summary"
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Report and plan"
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Findings for all fourteen control areas, each with a risk level" [S1:8]
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "An outcome for each of the nine suppliers" [S1:6]
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Outline of an incident response plan" [S1:7]
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A ranked plan the board can fund"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Supplier"
- 1:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Control area"
- 1:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Insurer date"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/events` "Thursday check-in: Margit, Dale, Odalys and Pradeep"

### Mon, Oct 18, 2027

- 9:04 AM Pradeep Tathineni: `GET /me`
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review each of the fourteen control areas: what is there, how risky, what to do" [S1:3]
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Information security policies"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Organization of information security"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Human resource security"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Asset management"
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access control"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cryptography"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Physical and environmental security"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Operations security"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Communications security"
- 10:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "System acquisition, development and maintenance"
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier relationships" [S1:2]
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Information security incident management"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Business continuity"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compliance with the state contract, privacy rules and the insurer's form"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Look at how Microsoft 365, the laptops and the backup are actually set up" [S1:3]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interview ten people who handle resident information" [S1:4]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Incident register counts for the last twelve months, with no resident names" [S1:1]

### Tue, Oct 19, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send the questionnaire to nine suppliers and chase until each has an outcome" [S1:6]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pelican Care Records" [S1:6]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tallgrass Payroll"
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dunmore Managed IT"
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meridian Donor Hub"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore Web Hosting"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cascade Vault Backup"
- 10:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sentinel Door Access"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Harbor Shred"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the outline of an incident response plan" [S1:7]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "The questionnaire is final: 38 questions on one page covering where the data sits, who can reach it, sign-in strength, encryption, breach notice, subcontract..." [S1:6]
- 11:12 AM Odalys Brennan: `GET /me`
- 11:28 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "I counted the binder again and think there may be policies in the 2021 board packet that never made it into the index. I will look Thursday before you grade ..."
- 12:02 PM Dale Okonkwo: `GET /me`
- 12:15 PM Dale Okonkwo: `POST /t/{org}/docs` "m365-admin-security-pages-2027-10-19.pdf"
- 12:16 PM Dale Okonkwo: `POST /t/{org}/docs/{doc:m365}/done?p={project:main}`
- 12:30 PM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "First batch is up, the admin pages with the user names blurred. The sign-in page says second step registered for 100 of 141 accounts, but I cannot tell from ..."

### Wed, Oct 20, 2027

- 8:30 AM Margit Halvorsen: `GET /me`
- 8:52 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "Sent at 8:40 to all nine except Microsoft, with Dale copied and November 3 as the date. Nothing back yet from anyone, which Dale says is normal for the first..."
- 9:20 AM Odalys Brennan: `GET /me`
- 9:34 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:ca9}/comments` "This one says it was due in November 2026, so it sits red at the top of my list. I did not touch it."
- 10:33 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca9}`

### Thu, Oct 21, 2027

- 4:30 PM Priscilla Wen: Priscilla Wen writes to Margit that security questions go to Pelican's compliance team, which answers customers within ten business days. [S1:6]
- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su1}` "Care plans, daily notes and the medication chart for all three homes. Priscilla Wen acknowledged on October 21 and passed the questions to Pelican's complian..." [S1:6]

### Mon, Oct 25, 2027

- 9:10 AM Dale Okonkwo: Tallgrass Payroll's support manager sends its answers and a SOC 2 report to Dale, since Margit is out of the office this week.
- 9:52 AM Pradeep Tathineni: `GET /me`
- 10:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su2}` "Pass. A current SOC 2 report, second step required for every login, bank details masked after entry, breach notice within 72 hours in the contract. Answers c..." [S1:6]

### Tue, Oct 26, 2027

- 1:00 PM Joelle Pruitt: Pradeep spends an hour with Joelle at Maple House, in the office with the tablet, asking who sees the medication chart and what happens when it will not load. [S1:4]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Interview 1, Joelle. The care plan is open on the tablet all day and the screen does not lock for a while. If Pelican is down, staff copy the medication time..." [S1:4]
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Maple House visit, the first interview and reading Tallgrass's report"

### Wed, Oct 27, 2027

- 6:40 AM Pradeep Tathineni: Pradeep phones the Birch Lane night lead at 6:40 in the morning, just off shift, for forty minutes about how a night worker reports a lost key or a wrong-person visit. [S1:4]
- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Interview 2, the Birch Lane night lead. At night she calls Dale's mobile for anything; if he does not pick up she texts Odalys, and last quarter nobody answe..." [S1:4]

### Thu, Oct 28, 2027

- 9:08 AM Odalys Brennan: `GET /me`
- 9:21 AM Odalys Brennan: `POST /t/{org}/docs` "incident-register-oct2026-sep2027.xlsx"
- 9:22 AM Odalys Brennan: `POST /t/{org}/docs/{doc:reg}/done?p={project:main}`
- 9:23 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:reqreg}/comments` "The register is up, sixty-one entries over the year. I can talk you through the types if the file is confusing."
- 11:40 AM Pradeep Tathineni: `GET /me`
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:reqreg}/comments` "Odalys, this is the register itself, not the counts. I opened it to check the columns and saw residents' first names in column D. I am deleting it now and ha..."
- 11:51 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:reg}?p={project:main}`
- 12:30 PM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:reqreg}/comments` "My mistake, I filtered the columns on my laptop and attached the original. I have logged it in the register as a near miss, not reportable, since it went to ..."

### Fri, Oct 29, 2027

- 10:20 AM Dale Okonkwo: Cascade Vault's compliance desk returns the questionnaire with a SOC 2 Type II report and its encryption description, two days after Dale chased the account manager. [S1:6]
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su7}` "Pass. SOC 2 Type II dated August 2027, backups encrypted with keys Cascade Vault cannot read, 30 days kept, restore test offered once a year. Kestrel Hill ha..." [S1:6]

### Mon, Nov 1, 2027

- 8:05 AM 1NEON: `JOB overdue`
- 8:20 AM Margit Halvorsen: `GET /me`
- 8:31 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The reminder is right on paper, but my payment run is the 1st and the 15th and the invoice came due on the 29th. The deposit is in this morning's run by ACH."

### Tue, Nov 2, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Wed, Nov 3, 2027

- 2:38 PM Pradeep Tathineni: `GET /me`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "The reply date has passed and three of nine have answered: Tallgrass, Cascade Vault and Harbor Shred. Written chasers go out today for Pelican, Dunmore, Meri..." [S1:6]
- 3:40 PM Margit Halvorsen: `GET /me`
- 3:52 PM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "Chasers went at 3:40 from my address, Dale copied, with a new date of November 10. I also asked Priscilla for a name at Pelican, because writing to Priscilla..." [S1:6]

### Thu, Nov 4, 2027

- 9:52 AM Odalys Brennan: `GET /me`
- 10:05 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:ca1}/comments` "I found them: two more policies in the 2021 board packet, one on acceptable use and one on mobile devices. Both were approved in 2021 and never reissued, so ..."
- 10:30 AM Gus Lindqvist: Gus Lindqvist phones Pradeep instead of writing: Dunmore will answer in writing by Monday, and says by phone that restores are tested monthly and its own admin logins use a second step. [S1:6]
- 11:35 AM Pradeep Tathineni: `GET /me`
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su3}` "Remote tools on every laptop and server, the helpdesk and the backup. Gus answered by phone on November 4 and promised written answers for Monday. By phone: ..." [S1:6]
- 11:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su4}` "Pass. Read Microsoft's current audit reports and its security documentation against Kestrel Hill's own settings. The supplier side is sound; the weakness is ..." [S1:6]
- 4:10 PM Dale Okonkwo: Sentinel Door Access returns half the answers and says its badge logs are kept for as long as the controller has space. [S1:6]

### Fri, Nov 5, 2027

- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca1}` "Thirteen policies. Nine were approved in 2022 or earlier, none has a named owner, and nobody can say when staff were last told. Risk: medium. Recommend namin..." [S1:8]
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca2}` "Dale reports to Margit and the board hears about security only when something goes wrong. Nobody is written down as Dale's deputy, so Dunmore's helpdesk cove..." [S1:8]
- 12:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca3}` "Checks and references are done for care staff and not for people with admin access. Seventeen leavers still had working accounts, four with mail forwarded ou..." [S1:8]
- 12:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su8}` "Badge readers at the three homes and the office. Half the answers returned on November 4. Still open: how long door logs are kept, who at Sentinel can read t..." [S1:6]

### Mon, Nov 8, 2027

- 11:10 AM Margit Halvorsen: Lakeshore's support lead writes that they do not fill in customer questionnaires, and attaches a SOC 2 summary and a link to their security page. [S1:6]
- 1:42 PM Pradeep Tathineni: `GET /me`
- 1:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su6}` "Qualified pass. No questionnaire, but a SOC 2 summary that covers hosting and backups. It does not cover the contact and volunteer forms, which mail answers ..." [S1:6]
- 2:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:su1}/comments` "Ten business days from October 21 ran out on November 4 and nothing has come. Margit's written chaser went today, and I will phone Priscilla on Wednesday." [S1:6]

### Tue, Nov 9, 2027

- 8:05 AM Dale Okonkwo: `GET /me`
- 8:19 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items` "A payroll mailbox sent a fake file-share link to 212 people"
- 8:41 AM Pradeep Tathineni: `GET /me`
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Dale, leave her sent items as they are and ask Gus for every sign-in to that mailbox, and for any inbox rules created this morning. Attackers usually add a f..."
- 9:06 AM Odalys Brennan: `GET /me`
- 9:14 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I am treating this as a possible exposure of employee data until the logs say otherwise, because the mailbox holds bank details. No resident information was ..."
- 4:00 PM Gus Lindqvist: Gus tells Dale that Dunmore found two inbox rules made at 7:18 from an address in another country, and that its sign-in logs reach back only thirty days.

### Wed, Nov 10, 2027

- 8:12 AM Dale Okonkwo: `GET /me`
- 8:24 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Both rules are gone. The only sign-in from outside the country was at 7:22 and nothing after the reset. I am switching on a required second step account by a..."
- 10:30 AM Priscilla Wen: Pradeep phones Priscilla Wen. She says Pelican's compliance team will share its SOC 2 report only under a mutual NDA, and that nobody had told Margit. [S1:6]
- 2:25 PM Pradeep Tathineni: `GET /me`
- 2:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second sign-in step is registered for 100 accounts and required for none" [S1:8]
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:su1}/comments` "Priscilla says Pelican's compliance team wants a mutual NDA before it shares its SOC 2 report and the answers. Margit, can you sign it when it arrives? It pr..."

### Thu, Nov 11, 2027

- 11:20 AM Odalys Brennan: `GET /me`
- 11:34 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Decision: a notice goes to all 141 staff tomorrow saying one mailbox was misused, what to do if they clicked, and that no bank details are known to have left..."

### Fri, Nov 12, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca4}` "Dunmore's list shows 22 laptops. There are nine tablets at the homes that nobody listed, and printouts of care plans at each home with no register of what is..." [S1:8]
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca10}` "Pelican was chosen in 2023 on price and a demo. No security question was asked and nothing records who approved it. Risk: medium. Recommend a one-page checkl..." [S1:8]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "This is the access-control finding with a date on it. I will put it in the report as high and use Tuesday's mailbox as the evidence, so the board does not ha..."

### Mon, Nov 15, 2027

- 6:51 AM Dale Okonkwo: `GET /me`
- 6:55 AM Dale Okonkwo: `POST /t/{org}/events` "Dale out with the flu"
- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 11:05 AM Margit Halvorsen: Margit signs Pelican's mutual NDA by e-signature at 11:05 after reading it twice, and sends it back to Priscilla.

### Tue, Nov 16, 2027

- 2:00 PM Pradeep Tathineni: Pradeep sits with Tamsin in the payroll office for forty minutes. She is still shaken by last week's mailbox and has eight years of direct-deposit forms in her inbox. [S1:4]
- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Interview 5, payroll. Bank details arrive by email as scanned forms and sit in the inbox for years, and nobody has told her to move them. She would like a pl..." [S1:4]

### Wed, Nov 17, 2027

- 6:40 AM Pradeep Tathineni: Pradeep phones the Cedar Court night lead at 6:40, just off shift. She keeps the door badge in her scrubs and has twice lent it to a relief worker. [S1:4]
- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Interview 7, the Cedar Court night lead. Badges are lent to relief staff because the office is locked when the new person arrives at 10 pm. Two of her staff ..." [S1:4]

### Thu, Nov 18, 2027

- 8:15 AM Margit Halvorsen: `GET /me`
- 8:31 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:su5}/comments` "Third message sent under my name, and I called their main number and left a voicemail. The general mailbox auto-replies with a ticket number and then nothing..." [S1:6]

### Fri, Nov 19, 2027

- 8:20 AM Dale Okonkwo: `GET /me`
- 8:34 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "The second step is now required on all 141 accounts. The seven night staff who share two phones got hardware keys from Dunmore, and I have a note of which ke..."
- 8:36 AM Dale Okonkwo: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 8:52 AM Dale Okonkwo: `POST /t/{org}/docs` "laptop-disk-encryption-report-2027-11-18.pdf"
- 8:53 AM Dale Okonkwo: `POST /t/{org}/docs/{doc:enc}/done?p={project:main}`
- 9:07 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Second batch is up. Disk encryption is on for 13 of 22 laptops, and I disabled eleven of the seventeen leaver accounts this morning; Odalys is checking the o..."
- 12:25 PM Pradeep Tathineni: `GET /me`
- 12:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca5}` "Logins are granted by email to Dale with no record of who approved, three supervisors share one Pelican admin user, and until November 19 the second step was..." [S1:8]
- 12:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca6}` "Disk encryption is on for 13 of 22 laptops and none of the tablets. Mail to the county and to families travels without encryption unless the recipient's serv..." [S1:8]
- 12:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca8}` "Laptops are patched monthly by Dunmore and the file server was last restored in February 2025. The care records live at Pelican and nobody has ever tried to ..." [S1:8]
- 1:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mleft}`
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Five area findings, the encryption and backup exports, and two interview write-ups"

### Mon, Nov 22, 2027

- 11:30 AM Priscilla Wen: Priscilla Wen sends Pelican's answers and, under the NDA, a summary of its SOC 2 audit that is still in progress. The audit covers one data center region and the shared admin user is acknowledged. [S1:6]
- 2:12 PM Pradeep Tathineni: `GET /me`
- 2:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su1}` "Qualified pass, after three chasers, a phone call and an NDA. Encrypted at rest and in transit, one region only, breach notice without undue delay but no num..." [S1:6]
- 2:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su9}` "Pass. Harbor Shred answered by post on November 2 with a certificate of destruction for each month of 2027, and I recorded it late. Locked bins at all four s..." [S1:6]
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Nov 23, 2027

- 2:00 PM Margit Halvorsen: Pradeep takes Margit and Dale through the emerging findings for ninety minutes, area by area, before anything is written into the report. [S1:5]
- 3:45 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Emerging findings talked through with Margit and Dale: eight areas done, three high" [S1:5]

### Wed, Nov 24, 2027

- 8:05 AM Margit Halvorsen: `GET /me`
- 8:18 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "The insurer will not take a promise of a report in January. Can you write them a page that says what you found and what we have already fixed, so the broker ..."
- 8:40 AM Dale Okonkwo: `GET /me`
- 8:55 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "I do not agree with backups being high. We restored the file server in August, Gus ran it and I watched, and I would not call that never tested."
- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "Dale, the August restore is not in any report I was given, and the file server is not the part I rated high. If Gus sends me the ticket I will say in the rep..." [S1:8]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A one-page letter for the insurer, by November 29"
- 7:30 PM Harlan Voss: Harlan emails Margit on Wednesday evening that the committee approves the insurer's letter at $750, bringing the review to $19,650, and asks to see it before it goes to the broker.

### Fri, Nov 26, 2027

- 8:12 AM Margit Halvorsen: `GET /me`
- 8:21 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 8:24 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved. Harlan's yes came Wednesday night. He wants the letter to say plainly what was found and what is being fixed, not that all is well, and he wants to..."

### Mon, Nov 29, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/docs` "interim-summary-2027-11-29.pdf" [S1:5]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:interim}/done?p={project:main}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "letter-for-the-insurer-2027-11-29.pdf"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:letter}/done?p={project:main}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interim summary and the insurer's letter delivered; one supplier never answered" [S1:5]
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 11:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su5}` "Escalated. Three written chasers on November 3, 10 and 18, a voicemail and a call from Margit, and no answer from anyone but an auto-reply. The donor list st..." [S1:6]
- 11:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su3}` "Qualified pass. Written answers came November 15: second step on Dunmore's admin logins, monthly restore tests of its own systems, remote tool logins shared ..." [S1:6]
- 12:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:su8}` "Qualified pass after two chasers. Door logs are kept 18 months and only two Sentinel staff can read them. No written commitment to tell Kestrel Hill about a ..." [S1:6]
- 12:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:msup}`

### Tue, Nov 30, 2027

- 8:20 AM Margit Halvorsen: `GET /me`
- 8:36 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:upd2}/comments` "Harlan read the letter last night and made one change: it now says we found things and are fixing them. The broker has it as of 9:40 this morning and asked r..."

### Wed, Dec 1, 2027

- 9:00 AM Margit Halvorsen: `GET /me`
- 9:12 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:upd2}/comments` "Renewal bound this morning, premium up six percent and one condition: the second step has to be shown as required on every account by January 15. We already ..."

### Thu, Dec 2, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk two group homes to see the paper, the doors and the Wi-Fi" [S1:4]
- 7:20 PM Joelle Pruitt: `GET /me`
- 7:34 PM Joelle Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "You have seen Maple House. Please do Birch Lane, where the office is open all day and the medication binder is on a shelf, and Cedar Court, where the badges ..." [S1:4]

### Mon, Dec 6, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Dec 7, 2027

- 7:40 PM Harlan Voss: Harlan emails Margit on Tuesday night that the committee approves the two home visits at $1,900, taking the review to $21,550, and that anything further goes to the full board.

### Wed, Dec 8, 2027

- 8:10 AM Margit Halvorsen: `GET /me`
- 8:22 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Thu, Dec 9, 2027

- 8:45 AM Odalys Brennan: `GET /me`
- 9:02 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "I filled in your questions. The response team is me, Dale, Joelle and Margit with Renee told within the hour, and the night number should be one on-call mobi..." [S1:7]

### Tue, Dec 14, 2027

- 10:00 AM Joelle Pruitt: Pradeep spends half a day at Birch Lane with its supervisor: the office door, the medication binder on its open shelf, the staff Wi-Fi's reach into the driveway, and the 10 pm shift change.

### Thu, Dec 16, 2027

- 10:00 AM Joelle Pruitt: Pradeep spends the second half day at Cedar Court, watching the evening badge routine and walking the Wi-Fi with a phone while the relief worker waits for someone to let her in.
- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Both visits are done. Birch Lane's office stays open all day with the medication binder on a shelf, and at Cedar Court the guest Wi-Fi and the tablets share ..." [S1:4]
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Birch Lane and Cedar Court walk-throughs, travel and notes"
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Fri, Dec 17, 2027

- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca7}` "Birch Lane's office is open all day and the medication binder sits on a shelf. Cedar Court lends badges to relief staff. The Madison server closet is locked ..." [S1:8]
- 8:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca9}` "Staff and guest Wi-Fi share a network at Cedar Court, remote access to the Madison server uses one shared password, and the mail filter missed the November l..." [S1:8]
- 8:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca11}` "Only Tallgrass has a breach-notice clause with a number of hours. Pelican, Dunmore and Sentinel are qualified, and Meridian never answered. Contracts sit in ..." [S1:8]
- 8:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca12}` "Odalys's register has 61 entries for the year, and she alone decides what is reportable. The night phone tree went unanswered for three hours last quarter. N..." [S1:8]
- 9:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca13}` "Maple House copies medication times to paper each Sunday, which covers a Pelican outage of a day. Nobody has planned for a week without Pelican or for the Ma..." [S1:8]
- 9:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ca14}` "The state contract and the insurer's form both need breach notice, and nobody tracks the deadlines. The November mailbox reached staff within a day, which me..." [S1:8]
- 9:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}` "Outline delivered as a section of the report: response team, first hour, who is told and when, and a one-page checklist for each of the three homes. Odalys h..." [S1:7]

### Tue, Jan 4, 2028

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Jan 5, 2028

- 11:04 AM Pradeep Tathineni: `POST /t/{org}/docs` "kestrel-hill-security-review-draft-2028-01-05.pdf" [S1:8]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:draft}/done?p={project:main}`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Draft report is up for Margit and Dale to check the facts" [S1:5]

### Thu, Jan 6, 2028

- 9:00 AM Odalys Brennan: `GET /me`
- 9:14 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:upd4}/comments` "The summary page lists thirteen areas and the table of contents has fourteen. Compliance is missing from the first table, and Harlan will count."
- 9:40 AM Dale Okonkwo: `GET /me`
- 9:53 AM Dale Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:upd4}/comments` "Gus found the August ticket, restore of the file server on the 12th, and it is now in the backup paragraph. One correction: the second step is required on 14..."
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:upd4}/comments` "Both are my errors and both are fixed in the final: Compliance is in the summary table, and the report says 140 accounts plus one exempt shared mailbox, with..."

### Wed, Jan 12, 2028

- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/docs` "kestrel-hill-security-review-final-2028-01-12.pdf" [S1:8]
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:final}/done?p={project:main}`
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mleft}`

### Fri, Jan 14, 2028

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The audit committee receives the report and the ranked plan on January 18"

### Tue, Jan 18, 2028

- 6:00 PM Harlan Voss: The audit committee meets Tuesday at six. Harlan reads the first page aloud, asks about Pelican and Meridian, and sends the plan to the full board for January 25.

### Wed, Jan 19, 2028

- 8:10 AM Margit Halvorsen: `GET /me`
- 8:22 AM Margit Halvorsen: `PATCH /t/{org}/projects/{project:main}/items/{item:sign}` "The committee received the report on January 18. Harlan asked for decisions on Pelican's shared admin user and on Meridian by the March meeting, and sent the..."

### Thu, Jan 20, 2028

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keeping the review true: what Odalys and Dale check each quarter"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free questions and corrections through February 25, then $140 an hour"
- 3:00 PM Pradeep Tathineni: The last Thursday meeting is the walk-through of the final report: Margit, Dale, Odalys and Joelle go through each finding and the order of the plan, and Renee joins for the first twenty minutes. [S1:8]
- 4:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 4:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsdocs}` "The final report, the ranked plan, the response-plan outline and the quarterly check page are in Files and with Margit. Walked through on January 20 with the..."

### Fri, Jan 21, 2028

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 9:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 9:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:02 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsaccounts}` "No accounts were opened for this review in my name or in a vendor's. The page, its files and the report belong to Kestrel Hill, and Margit and Dale are its a..."
- 10:14 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsadmin}` "Margit and Dale are admins here and Odalys edits. Nothing that Kestrel Hill owns sits under my login."
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hstrained}` "Walked through on January 20 with Margit, Dale, Odalys, Joelle and Renee. Odalys and Dale each ran the quarterly check page once on a copy."
- 10:38 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsolder}` "Nothing replaced. The six leaver accounts that waited on HR were closed on January 12, and the 2022 policy binder is kept as an appendix to the new set."
- 10:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:56 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsaccess}` "My access ends March 3, after the free window closes on February 25. Nothing of Kestrel Hill's is held anywhere else, and no resident record was kept by me."

### Wed, Jan 26, 2028

- 8:05 AM Margit Halvorsen: `GET /me`
- 8:12 AM Margit Halvorsen: `GET /t/{org}/projects/{project:main}/contract` **(gap)** not recorded: contract.opened.
- 8:30 AM Margit Halvorsen: `POST /t/{org}/projects/{project:main}/handover/accept`

### Wed, Feb 2, 2028

- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Thu, Feb 10, 2028

- 9:12 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Pelican's renewal draft arrived with breach notice 'without undue delay' and no number of hours. Is that the wording you meant when you said to ask for 72 ho..."
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Send it back. Ask for a number of hours in writing, 72 if they will give it, and tell them you will not sign the renewal without one. Its absence is in the r..."

### Fri, Mar 3, 2028

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A silent supplier, a register file with names in it, and what I would do first next time"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
