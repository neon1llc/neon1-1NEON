# SEC-E09: Cinder Row Finance turns a security review into an owned control program

Cinder Row Finance (54 staff, 1 office and remote workers), security readiness, very involved, custom workflow, 2027-01-19 to 2028-01-25.

A processor renewal and enterprise customer's security review expose gaps in a fintech's evidence. Cinder Row commissions a threat-led assessment and builds its own delivery workflow. A sensitive export, an auditor's rejected sample, an executive departure, and an attempted payment diversion change the work. The client accepts a bounded readiness package with retained risks and takes ownership of recurring checks. This is a fictional engagement inspired by published risk-assessment practice.

Replay: 411 events, 388 calls; 375 native, 2 workaround, 18 gap, 16 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Asha Patel, COO | admin | decision_maker | Fragmented daytime calendar, laptop, needs plain-language decisions. |
| Mateo Ruiz, CEO | admin | sponsor | Travels, reads on phone between meetings, leaves in June. |
| Nia Brooks, Control coordinator | admin | stakeholder | Central time, screen reader for long files, wants dates and evidence owners. |
| Omar Chen, IT lead | editor | tech_contact | Only IT generalist, no personal phone for work, Eastern time. |
| Tara Singh, Payment operations lead | editor | stakeholder | Managed Windows laptop, Friday close, short comments. |
| Lori Bennett, External assurance reviewer | outside 1NEON | observer | Pacific time, receives redacted evidence in firm's portal. |
| Devin Park, Processor risk liaison | outside 1NEON | vendor | Cannot disclose processor logs, answers through supplier portal. |
| Ruth Ellis, Incoming CEO | admin | sponsor | Starts June 21, board packet due monthly. |
| Pradeep Tathineni | super | lead_engineer | Eastern business hours, sole consultant, no on-call incident response. |

## Sources

- **S1** [BAE Systems Digital Intelligence, MCA awards case study](https://www.mca.org.uk/consulting-case-studies/bae-systems-digital-intelligence-with-international-government) (large)
  1. "evidence based threat intelligence"
  2. "physical, technical, people and cyber"
  3. "a prioritised set of activities"
  4. "policy and strategy improvements"
  5. "stakeholders, government bodies and partners"

## Log

### Tue, Jan 19, 2027

- 9:18 AM Asha Patel: Processor renewal and buyer review approach. Asha considered a free account for internal tracking, but opts for a client workspace to manage the funded engagement. [S1:3]
- 11:13 AM Pradeep Tathineni: `GET /me`
- 11:21 AM Pradeep Tathineni: `POST /orgs` "Cinder Row Finance"
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Wed, Jan 20, 2027

- 8:43 AM Asha Patel: `GET /me`
- 8:51 AM Asha Patel: `PUT /t/{org}/workflows` [S1:4]
- 9:09 AM Asha Patel: `POST /t/{org}/projects` "Processor and enterprise security readiness" [S1:3]
- 9:15 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items` "Answer both reviewers with one evidence pack" [S1:5]
- 9:23 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "Mateo can authorize the budget, but I sign the scope. Please put the processor deadline and the buyer deadline side by side before we choose work."
- 11:47 AM Mateo Ruiz: `GET /me`
- 11:51 AM Mateo Ruiz: `GET /t/{org}/projects/{project:main}`
- 12:02 PM Mateo Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "The buyer is forecasting May rather than March now. Get the processor response out first. I can reserve funding if Asha brings a ceiling to the next board call."

### Thu, Jan 21, 2027

- 10:37 AM Nia Brooks: `GET /me`
- 10:42 AM Nia Brooks: `GET /t/{org}/projects/{project:main}`
- 11:06 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "Our shared drive has the access procedure dated April, a different onboarding form from July, and no indication which one was tested. I can index each source..." [S1:1]
- 1:12 PM Omar Chen: `GET /me`
- 1:24 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "The cloud directory covers staff and regular contractors. Two service accounts belong to the processor connector, and door badges are held by the building ma..." [S1:2]

### Fri, Jan 22, 2027

- 9:34 AM Tara Singh: `GET /me`
- 9:49 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "Please do payment interviews before eleven on Fridays. Bank files are released at noon and I cannot interrupt the two releasers during that window." [S1:2]
- 11:14 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:19 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:intake}/triage` [S1:3]
- 11:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:2]
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Redacted identity roster and account ownership" [S1:1]
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two reviewer question lists with exclusions" [S1:5]
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First call, review of questionnaire scope and client setup"

### Mon, Jan 25, 2027

- 11:28 AM Devin Park: Harborline's risk desk confirms it will accept an interim plan but needs dated owner attestations. Full transaction and connector logs cannot leave the processor. [S1:5]

### Tue, Jan 26, 2027

- 12:03 PM Lori Bennett: Lori explains that a policy alone will not satisfy her sample selection. She wants the date and population for any access review and one terminated-user trace. [S1:1]

### Wed, Jan 27, 2027

- 10:11 AM Omar Chen: `GET /me`
- 10:24 AM Omar Chen: `POST /t/{org}/docs` "directory-counts-2027-01-27.csv" [S1:1]
- 10:25 AM Omar Chen: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`
- 10:37 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:roster}/comments` "54 employees, six named contractors, two connector identities. Four employee accounts have elevated directory roles. Seven humans lack enforced MFA, includin..." [S1:1]
- 10:45 AM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:roster}` **(gap)** not recorded: file_request.updated.

### Thu, Jan 28, 2027

- 11:52 AM Nia Brooks: `GET /me`
- 12:07 PM Nia Brooks: `POST /t/{org}/docs` "review-question-crosswalk.txt"
- 12:08 PM Nia Brooks: `POST /t/{org}/docs/{doc:questions}/done?p={project:main}`
- 12:19 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:questions}/comments` "Twenty-six questions came from the buyer, fourteen from Harborline. Nine share a source document. I marked the separate delivery channels so no one sends the..." [S1:5]
- 12:34 PM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:questions}` **(gap)** not recorded: file_request.updated.

### Fri, Jan 29, 2027

- 10:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Threat paths and control population" [S1:2]
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privileged account compromise exposes payment operations" [S1:3]
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bank detail changes accepted through compromised mail" [S1:2]
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Named humans missing enforced MFA" [S1:1]
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privileged humans lacking enforced MFA" [S1:1]
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Control evidence can be reproduced by its owner" [S1:4]
- 12:05 PM Pradeep Tathineni:  **(gap)** Store dated control definitions linked to owners, evidence editions, review results and reviewer-specific question IDs..

### Mon, Feb 1, 2027

- 9:21 AM Asha Patel: `GET /me`
- 9:33 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:threat}/comments` "Start with the identities that can authorize cash movement. We can document the office controls in parallel, but I do not want a full office redesign in this..." [S1:3]

### Tue, Feb 2, 2027

- 12:19 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:3]
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Questionnaire and immediate risk advice"
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Control assessment, remediation coordination and repeatable evidence" [S1:4]
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Feb 3, 2027

- 11:38 AM Mateo Ruiz: `GET /me`
- 11:54 AM Mateo Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:program}/comments` "Board reserved $68,000 for consulting. Keep this engagement below the proposed cap unless Asha returns with a change. Licenses go on Omar's budget, audit fee..."

### Thu, Feb 4, 2027

- 9:46 AM Asha Patel: `GET /me`
- 9:58 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 10:14 AM Asha Patel: `POST /t/{org}/projects/{project:main}/move`
- 10:23 AM Asha Patel: `POST /t/{org}/projects/{project:main}/move`
- 10:29 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:program}/comments` "The board lane will wait until the terms are signed. I have another meeting now and will review the agreement when our attorney returns the scope note."

### Thu, Feb 11, 2027

- 1:14 PM Asha Patel: `GET /me`
- 1:27 PM Asha Patel: `GET /t/{org}/agreement`
- 1:49 PM Asha Patel: `POST /t/{org}/agreement/sign`
- 1:56 PM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:program}/approve` [S1:3]

### Fri, Feb 12, 2027

- 11:28 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:deposit}` **(gap)** not recorded: invoice.updated.
- 11:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/issue`

### Tue, Feb 16, 2027

- 10:36 AM Tara Singh: Treasury queues the deposit for ACH after the federal holiday. Settlement is expected on Friday; payment confirmation remains in the bank system.

### Fri, Feb 19, 2027

- 11:18 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/payments`
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:3]

### Mon, Feb 22, 2027

- 9:17 AM Pradeep Tathineni: `GET /me`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privileged MFA and recovery pilot" [S1:3]
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Match office badges to current personnel" [S1:2]
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier bank change verification and dual approval" [S1:4]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff, owner matrix, privileged account threat scenarios"

### Tue, Feb 23, 2027

- 10:14 AM Omar Chen: `GET /me`
- 10:21 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Four keys ordered against the IT budget. One admin is a contractor using a managed workstation but his own phone; I will arrange a desk-side test before remo..."
- 3:52 PM Pradeep Tathineni: `GET /me`
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Directory configuration walkthrough, factor recovery design and owner review"

### Wed, Feb 24, 2027

- 10:51 AM Nia Brooks: `GET /me`
- 11:07 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:badges}/comments` "Building manager can give issued counts by tenant but not individual swipes. I have asked HR to witness reconciliation at the desk instead." [S1:2]
- 4:16 PM Pradeep Tathineni: `GET /me`
- 4:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Physical access walkthrough and badge reconciliation method"

### Thu, Feb 25, 2027

- 9:38 AM Tara Singh: `GET /me`
- 9:51 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:callback}/comments` "Our AP supervisor approves within the payment app, but the supplier change arrives in email. No independent callback field exists. I can keep the call result..." [S1:2]
- 4:35 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payment release interview, callback procedure and simulated review"

### Fri, Feb 26, 2027

- 3:17 PM Pradeep Tathineni: `GET /me`
- 3:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Risk ranking and interim processor evidence response"

### Mon, Mar 1, 2027

- 10:27 AM Omar Chen: `GET /me`
- 10:39 AM Omar Chen: Before the upload, Omar notices employee mobile numbers in the raw directory report and leaves the original in the restricted identity folder. [S1:1]
- 10:46 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:roster}/comments` "The follow-up export includes recovery telephone numbers even with my usual filter. I have withheld it. I'll rerun the aggregate query and have Nia check the..."
- 11:11 AM Nia Brooks: `GET /me`
- 11:26 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}`
- 11:51 AM Nia Brooks:  **(gap)** Flag the sensitive-data discovery with affected file inventory, classification history and restriction on recipient access; review all earlier attachments for accidental inclusion.. [S1:1]
- 12:08 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:roster}/comments` "I compared the first aggregate file with the column manifest. No phone numbers were present. Future uploads must have the separate review step; the raw expor..."
- 4:42 PM Pradeep Tathineni: `GET /me`
- 4:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Export field review, minimization decision and privileged pilot safeguards"

### Tue, Mar 2, 2027

- 11:47 AM Omar Chen: `GET /me`
- 12:02 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Three keys tested. The fourth contractor cannot enroll from the restricted browser; Friday's planned recovery rehearsal needs to move to Monday after his man..." [S1:3]
- 12:15 PM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:pilot}`
- 4:26 PM Pradeep Tathineni: `GET /me`
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privileged pilot observation and blocked enrollment investigation"

### Wed, Mar 3, 2027

- 4:13 PM Pradeep Tathineni: `GET /me`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Managed-profile compatibility notes and recovery drill preparation"

### Thu, Mar 4, 2027

- 11:33 AM Devin Park: Risk liaison accepts a dated interim response with the blocked contractor enrollment named, provided Cinder Row supplies closure evidence at renewal review. [S1:5]
- 4:49 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Processor interim response, review of contractor exception and board briefing"

### Mon, Mar 8, 2027

- 10:19 AM Omar Chen: `GET /me`
- 10:38 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "All four privileged humans now use hardware factors. Contractor enrollment succeeded in the managed browser. Recovery was exercised on the spare admin with t..." [S1:1]
- 10:54 AM Omar Chen: `POST /t/{org}/docs` "privileged-mfa-witness-2027-03-08.txt"
- 10:55 AM Omar Chen: `POST /t/{org}/docs/{doc:pilot}/done?p={project:main}`
- 11:12 AM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:pilot}`
- 4:04 PM Pradeep Tathineni: `GET /me`
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:priv}` [S1:1]
- 4:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Witnessed enrollment and recovery, processor closure note"

### Tue, Mar 9, 2027

- 3:43 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Remaining user cohorts and service identity exception assessment"

### Wed, Mar 10, 2027

- 11:09 AM Nia Brooks: `GET /me`
- 11:24 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:badges}/comments` "HR and the building manager counted 42 active staff badges and two facilities passes. One former worker's badge was still assigned; facilities disabled it wh..." [S1:2]
- 11:42 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:badges}`
- 4:08 PM Pradeep Tathineni: `GET /me`
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Badge exception evaluation and physical access evidence criteria"

### Thu, Mar 11, 2027

- 4:07 PM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review identity leaver workflow and source comparison with HR"

### Mon, Mar 15, 2027

- 10:22 AM Tara Singh: `GET /me`
- 10:37 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:callback}/comments` "Tested a fictitious supplier change this morning. The checker rejected the number in the new email and called the registered number instead. Releaser could s..." [S1:4]
- 10:56 AM Tara Singh: `PATCH /t/{org}/projects/{project:main}/items/{item:callback}`
- 4:44 PM Pradeep Tathineni: `GET /me`
- 4:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payment drill, separation of duties evidence and corrective policy edit"

### Thu, Mar 18, 2027

- 1:24 PM Nia Brooks: `GET /me`
- 1:39 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:badges}/comments` "The manager provided a signed count with one deletion and 43 remaining passes. No swipe history leaves their system. I filed the receipt in our evidence driv..." [S1:1]
- 1:53 PM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:badges}`

### Mon, Mar 29, 2027

- 3:28 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Collect March milestone attestations and reconcile time with owner logs"
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March milestone: privilege closed, payment and badge evidence ready" [S1:3]

### Tue, Mar 30, 2027

- 11:16 AM Pradeep Tathineni: `GET /me`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:march}/issue`

### Fri, Apr 2, 2027

- 10:37 AM Tara Singh: `GET /me`
- 10:56 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:march}/comments` "The invoice includes the workshop day when our controller was out. I see eight hours logged, but five should have been covered by the reschedule. Can Asha pu..."

### Mon, Apr 5, 2027

- 9:48 AM Asha Patel: `GET /me`
- 10:02 AM Asha Patel: `POST /t/{org}/projects/{project:main}/invoices/{invoice:march}/dispute`
- 10:16 AM Pradeep Tathineni: `GET /me`
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:march}/comments` "Those hours were spent preparing and reviewing the replacement drill, and remain in the log. I agreed to absorb five hours for the calendar disruption. I'll ..."
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:credit}/issue`
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:march}/dispute/resolve`
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest employee and contractor sign-in after policy change" [S1:1]
- 11:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Issue staff policy and track acknowledgment in training system" [S1:4]
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "MFA cohort design, policy owner workshop and control criteria"

### Tue, Apr 6, 2027

- 10:23 AM Asha Patel: `GET /me`
- 10:39 AM Asha Patel: `POST /t/{org}/projects/{project:main}/invoices/{invoice:march}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says..
- 10:51 AM Asha Patel: Corporate card issuer rejects the attempted settlement. Asha authorizes an ACH transfer instead and sends Tara to confirm the amount with the bank.
- 11:09 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:march}/comments` "The card did not clear. Treasury will pay exactly $7,585 against the March number. Please confirm receipt once it shows in your bank, so we do not repeat the..."
- 4:44 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training material review and MFA rollout preparation"

### Wed, Apr 7, 2027

- 11:43 AM Omar Chen: `GET /me`
- 12:01 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:cohorts}/comments` "Both connector identities are restricted to the reconciliation job. Provider cannot enforce human MFA on them. I need a vendor statement confirming rotation ..." [S1:1]
- 12:19 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items` "Processor connector rotation and permission evidence" [S1:5]
- 5:16 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Connector threat model and workforce access rollout review"

### Thu, Apr 8, 2027

- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:march}/payments`
- 5:19 PM Pradeep Tathineni: `GET /me`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workforce enrollment exception procedure and training review"

### Thu, Apr 15, 2027

- 12:32 PM Nia Brooks: `GET /me`
- 12:50 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:policy}/comments` "The policy has six sections and a plain-text equivalent. The screen reader skips the screenshot labels in the training attachment; I will replace them with n..." [S1:4]
- 1:04 PM Nia Brooks:  **(gap)** Track policy edition acknowledgment by staff and contractor cohort, due dates, exceptions and completion without storing private learner data in shared files..

### Tue, Apr 20, 2027

- 1:32 PM Devin Park: Harborline can provide a statement of scoped connector roles but requires change-window approval for rotation and will not provide raw processor access events. [S1:5]

### Wed, Apr 21, 2027

- 10:54 AM Omar Chen: `GET /me`
- 11:14 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:connector}/comments` "Their approval window is June 12, after reconciliation. Until then alerts for unusual connector use will go to our IT mailbox; I have asked for a dated role ..." [S1:5]

### Thu, Apr 29, 2027

- 12:19 PM Nia Brooks: `GET /me`
- 12:33 PM Nia Brooks: `POST /t/{org}/docs` "policy-v1-plain-text.txt"
- 12:34 PM Nia Brooks: `POST /t/{org}/docs/{doc:policy}/done?p={project:main}`
- 12:46 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:policy}/comments` "Published edition 1 in the training system. All links have text alternatives, and the procedure now has headings the reader can navigate. Acknowledgments wil..."

### Mon, May 10, 2027

- 4:14 PM Pradeep Tathineni: `GET /me`
- 4:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evidence crosswalk review and training accessibility verification"

### Tue, May 11, 2027

- 11:29 AM Lori Bennett: Lori rejects the first access review sample: account disabled date is visible, termination date is missing. Her signed rejection remains in the audit firm's portal. [S1:1]
- 12:08 PM Nia Brooks: `GET /me`
- 12:24 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items` "Reopen leaver finding: match HR date to identity disable" (workaround) Reviewer finding and signed rejection remain in assurance portal; task holds remediation and reference.. [S1:1]
- 12:43 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:leaver}/comments` "The reviewer asked for the population selection, not another screenshot. I'll record the 12 leavers in the restricted index and share only the sampled alias ..."
- 4:38 PM Pradeep Tathineni: `GET /me`
- 4:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rejected sample analysis, leaver evidence design and reviewer response"

### Fri, May 14, 2027

- 2:27 PM Devin Park: Processor liaison misses the promised statement because the commercial team is renewing its own supplier schedule; revised date May 24.

### Mon, May 17, 2027

- 11:14 AM Omar Chen: `GET /me`
- 11:27 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:connector}/comments` "Friday's deadline passed. I cannot attest that both processor roles are least privilege without their statement. Keep the vendor item open, and do not descri..."
- 11:39 AM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:connector}`

### Wed, May 19, 2027

- 1:22 PM Nia Brooks: `GET /me`
- 1:38 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:policy}/comments` "56 of 60 workers acknowledged edition 1. Two are on leave until June and two contractors have not received the training-system invitation. I will keep those ..."
- 1:51 PM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:policy}`

### Mon, May 24, 2027

- 2:43 PM Devin Park: Harborline sends role descriptions and approved annual rotation window. It withholds last-use records for its service principals under its customer separation rules. [S1:5]

### Tue, May 25, 2027

- 12:27 PM Omar Chen: `GET /me`
- 12:46 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:leaver}/comments` "R-04 was disabled 19 working hours after HR's effective date. The written process allows eight working hours; the employee left Friday after lunch and HR sen..." [S1:1]
- 1:03 PM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:leaver}`

### Wed, May 26, 2027

- 1:19 PM Asha Patel: `GET /me`
- 1:41 PM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:leaver}/comments` "HR must tell Omar before the scheduled separation and confirm the account is disabled within eight working hours. If a person leaves unexpectedly, the HR lea..." [S1:4]

### Mon, Jun 14, 2027

- 4:18 PM Pradeep Tathineni: `GET /me`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leaver drill, connector rotation witness and evidence pack revisions"

### Tue, Jun 15, 2027

- 12:07 PM Omar Chen: `GET /me`
- 12:18 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:connector}/comments` "Rotation Saturday succeeded in their window and the reconciliation run matched. Provider role statement dated May 24 is on file. Last-use records remain with..." [S1:1]
- 12:42 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:leaver}/comments` "Two staged leaver cases now completed in one and three working hours. HR sends the notice directly to IT, and the backup admin receives it if I do not acknow..."
- 12:59 PM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:leaver}`
- 3:47 PM Pradeep Tathineni: `GET /me`
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor exception review and preparation of June milestone bill"

### Wed, Jun 16, 2027

- 11:29 AM Pradeep Tathineni: `GET /me`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:june}/issue`

### Thu, Jun 17, 2027

- 11:21 AM Mateo Ruiz: `GET /me`
- 11:37 AM Mateo Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:program}/comments` "Today is my last day before the holiday. Ruth Ellis starts Monday with the board's delegated spending authority. Asha retains the signature responsibility; R..." [S1:5]
- 1:46 PM Asha Patel: `GET /me`
- 2:07 PM Asha Patel: `POST /t/{org}/members/invite`
- 2:23 PM Asha Patel: `PATCH /t/{org}/members/{member:mateo}`

### Mon, Jun 21, 2027

- 9:42 AM Ruth Ellis: `GET /me`
- 9:56 AM Ruth Ellis: `GET /t/{org}/projects/{project:main}`
- 10:16 AM Ruth Ellis: `POST /t/{org}/projects/{project:main}/items/{item:program}/comments` "I have the June board minute and the signed option from February. Asha can continue authorizing within the existing cap. For any increase I need the revised ..."
- 10:51 AM Asha Patel: `GET /me`
- 11:04 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}`
- 11:18 AM Asha Patel:  **(gap)** Link the board's dated delegation decision to sponsor succession, retain predecessor authority and show which approval remains in force..
- 4:49 PM Pradeep Tathineni: `GET /me`
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sponsor briefing, decision history and revised risk forecast"

### Tue, Jun 22, 2027

- 10:35 AM Tara Singh: `GET /me`
- 10:49 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items` "Fraudulent supplier payment-change email intercepted" (workaround) Incident task tracks coordination; original evidence and chain of custody remain in restricted mailbox.. [S1:2]
- 11:08 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:scam}/comments` "AP held the payment batch yesterday. This morning I called the supplier's number from the register; their treasurer confirmed no change. I have told the rele..."
- 11:47 AM Omar Chen: `GET /me`
- 12:03 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:scam}/comments` "Message trace shows the lookalike domain and no forwarding rule changes in Tara's mailbox. I blocked that domain and searched for matching messages in author..." [S1:1]
- 12:19 PM Omar Chen:  **(gap)** Maintain immutable incident evidence references, timestamps, custody transfers and restricted recipient exports without copying raw mail into the workspace..
- 1:42 PM Asha Patel: `GET /me`
- 2:07 PM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:scam}/comments` "Our insurer's response desk advises holding the source message and tracing the supplier's confirmation. Counsel will assess reporting obligations if new fact..."
- 4:56 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Incident coordination during office hours, threat update and evidence boundary"

### Wed, Jun 23, 2027

- 10:21 AM Tara Singh: Treasury sends a $5,000 wire against the June bill after verifying existing payment instructions by callback. The balance is queued for Monday.
- 11:38 AM Pradeep Tathineni: `GET /me`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:june}/payments`
- 12:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:callback}/comments` "The callback control prevented the attempted change. Add an alternate contact when the named supplier officer is absent, and record who authorized release af..." [S1:4]
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payment incident follow-up, callback policy update and financial review"

### Thu, Jun 24, 2027

- 1:02 PM Nia Brooks: `GET /me`
- 1:19 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:policy}/comments` "All four outstanding acknowledgments are now in the training system, 60 of 60 against the May cohort. Anyone joining after May is enrolled separately. The ca..." [S1:4]
- 1:41 PM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:policy}`
- 4:47 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training completion reconciliation, incident debrief and versioned policy notes"

### Mon, Jun 28, 2027

- 11:36 AM Pradeep Tathineni: `GET /me`
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:june}/payments`

### Tue, Jun 29, 2027

- 2:19 PM Lori Bennett: Lori confirms the leaver retest sample meets the revised eight-working-hour standard. Her report retains the original exception and the new test method. [S1:1]

### Thu, Jul 1, 2027

- 12:35 PM Nia Brooks: `GET /me`
- 12:52 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:leaver}/comments` "Lori's acceptance dated June 29 is indexed as R-04 retest. The May rejection remains in the same folder. I've added a monthly sample of both planned and unex..."

### Mon, Jul 12, 2027

- 10:41 AM Omar Chen: `GET /me`
- 10:59 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:cohorts}/comments` "Latest count is 59 enrolled of 60 in the original cohort. The remaining contractor lost his key and has a supervised recovery enrollment booked for Thursday...." [S1:1]
- 11:13 AM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:cohorts}`
- 4:38 PM Pradeep Tathineni: `GET /me`
- 4:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cohort reconciliation and recovery exception risk assessment"

### Tue, Jul 13, 2027

- 11:46 AM Pradeep Tathineni: `GET /me`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore synthetic export in isolated recovery environment" [S1:3]
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Isolated export restore duration" [S1:1]
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backup recovery design, isolated fixture selection and exception documentation"

### Fri, Jul 16, 2027

- 11:09 AM Omar Chen: `GET /me`
- 11:32 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:cohorts}/comments` "Replacement key passed managed workstation sign-in Thursday. All original cohort members enforce MFA today. New hires have been checked separately, no unappr..." [S1:1]
- 11:49 AM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:cohorts}`
- 12:13 PM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:mfa}` [S1:1]

### Mon, Aug 2, 2027

- 12:20 PM Ruth Ellis: `GET /me`
- 12:34 PM Ruth Ellis: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Buyer has asked for recovery proof before its September risk committee. Can this exercise establish the actual production recovery time? I want the limitatio..." [S1:3]
- 1:03 PM Pradeep Tathineni: `GET /me`
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "It establishes recovery of the isolated export and steps by your operators. Full transaction service recovery needs the processor and application teams in an..."

### Fri, Aug 27, 2027

- 2:46 PM Pradeep Tathineni: `GET /me`
- 3:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "August milestone review and accepted reviewer response reconciliation"
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:august}/issue`

### Tue, Sep 7, 2027

- 10:19 AM Omar Chen: `GET /me`
- 10:42 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Initial restore stalled at key access. My usual admin account could list the encrypted backup but could not decrypt it; the recovery role was granted to a de..." [S1:1]
- 11:11 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items` "Recovery role assigned to a departed engineer"
- 4:42 PM Pradeep Tathineni: `GET /me`
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Failed recovery drill, key-role analysis and backup access review"

### Wed, Sep 8, 2027

- 11:17 AM Pradeep Tathineni: `GET /me`
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:august}/payments`
- 12:03 PM Asha Patel: `GET /me`
- 12:22 PM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:recoveryrisk}/comments` "Approved removal of the departed account after HR verifies the identity. Omar and the backup finance systems admin will hold recovery authority. Both need to..." [S1:3]
- 4:56 PM Pradeep Tathineni: `GET /me`
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recovery access approval, least-privilege test and reconciliation"

### Thu, Sep 9, 2027

- 11:24 AM Omar Chen: `GET /me`
- 11:39 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Both approved recovery roles tested in staging. The old identity was disabled in the directory and removed from the key policy. Tomorrow's retry will start w..." [S1:1]
- 4:45 PM Pradeep Tathineni: `GET /me`
- 4:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest preparation, isolated destination and recovery instructions"

### Fri, Sep 10, 2027

- 1:46 PM Omar Chen: `GET /me`
- 2:02 PM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "Retry restored 2,000 synthetic records in 86 minutes, digest matched the fixture manifest. The second custodian followed the instructions without my session...." [S1:1]
- 2:16 PM Omar Chen: `POST /t/{org}/docs` "isolated-restore-result-2027-09-10.txt"
- 2:17 PM Omar Chen: `POST /t/{org}/docs/{doc:restore}/done?p={project:main}`
- 2:31 PM Omar Chen: `PATCH /t/{org}/projects/{project:main}/items/{item:restore}`
- 4:38 PM Pradeep Tathineni: `GET /me`
- 4:54 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rto}` [S1:1]
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Witnessed restore retest, digest verification and scope limits"

### Mon, Sep 13, 2027

- 10:57 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:3]
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Processor monitoring and full transaction recovery remain outside Cinder Row's evidence" [S1:5]
- 4:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Residual risk register, evidence pack review and supplier obligations"

### Tue, Sep 14, 2027

- 12:23 PM Lori Bennett: Reviewer asks for the first failed restore alongside the successful retry and the date of removal for the recovery role. A passing screenshot alone is insufficient. [S1:1]
- 12:49 PM Nia Brooks: `GET /me`
- 1:06 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:restore}/comments` "The September 7 blocked attempt is in the recovery folder, then September 9 role reconciliation and September 10 retry. I'll send those three references to L..."
- 4:52 PM Pradeep Tathineni: `GET /me`
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reviewer response and failed-versus-passing restore evidence check"

### Tue, Sep 21, 2027

- 12:42 PM Ruth Ellis: `GET /me`
- 1:01 PM Ruth Ellis: `POST /t/{org}/projects/{project:main}/items/{item:residual}/comments` "Board accepts the explicitly limited recovery and monitoring evidence for now. I own the joint recovery proposal, due March 31 next year, and will bring it t..." [S1:3]
- 1:14 PM Ruth Ellis:  **(gap)** Record residual risk acceptance as a signed, expiring decision linked to the risk, independent of task completion..

### Mon, Oct 18, 2027

- 11:52 AM Nia Brooks: `GET /me`
- 12:07 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:evidence}/comments` "Lori accepted the restore chronology October 12. Her evidence list needs a source date and expiry on every row. I'm changing our practice to quarterly attest..." [S1:4]
- 12:19 PM Nia Brooks:  **(gap)** Schedule recurring control attestations and evidence expiry reminders with owner changes and overdue exceptions; the external evidence index remains authoritative.. [S1:4]
- 4:41 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review expiry intervals and sampling method with control owners"

### Tue, Oct 19, 2027

- 1:11 PM Nia Brooks: `GET /me`
- 1:28 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:connector}/comments` "Dated role statement is in the supplier folder. The last-use omission now has a separate board exception, so I can close the request for available evidence a..."
- 1:42 PM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:connector}`
- 5:03 PM Pradeep Tathineni: `GET /me`
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier evidence limits, risk register and review schedule reconciliation"

### Mon, Nov 15, 2027

- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Owner evidence retrieval and payment-hold exercise" [S1:4]
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evidence index, owner runbook and training exercise preparation"

### Tue, Nov 16, 2027

- 11:18 AM Tara Singh: `GET /me`
- 11:34 AM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:scam}/comments` "Two AP staff repeated the changed-number and unavailable-contact scenarios. Both held release until an independently verified alternate confirmed. Insurer cl..."
- 11:49 AM Tara Singh: `PATCH /t/{org}/projects/{project:main}/items/{item:scam}`
- 3:51 PM Pradeep Tathineni: `GET /me`
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback exercise retest, owner signoff criteria and evidence revisions"

### Thu, Dec 2, 2027

- 9:37 AM Pradeep Tathineni: `GET /me`
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Extend cap for second reviewer pack and operational rehearsal" [S1:3]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:change}/comments` "The separate supplier pack and failed restore chronology took longer than forecast. I have paused extra work until your decision. The current 304 hours cost ..."
- 11:42 AM Ruth Ellis: `GET /me`
- 11:57 AM Ruth Ellis: `POST /t/{org}/projects/{project:main}/items/{item:change}/comments` "Board approved the amended ceiling of $70,520 this morning. The $68,000 reservation was increased accordingly. Asha may sign this specific extension, with ve..."

### Fri, Dec 3, 2027

- 9:29 AM Asha Patel: `GET /me`
- 9:47 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:change}/approve-change`
- 9:59 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}`

### Tue, Dec 7, 2027

- 10:33 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:december}/issue`

### Wed, Dec 8, 2027

- 10:17 AM Asha Patel: `GET /me`
- 10:36 AM Asha Patel: `PUT /t/{org}/workflows` [S1:4]
- 10:49 AM Asha Patel: `POST /t/{org}/projects/{project:main}/items/{item:evidence}/comments` "I've changed our evidence lane completion wording following Lori's two rejected samples. Keep the first failed result in the package and record a later retes..."

### Mon, Dec 13, 2027

- 10:13 AM Nia Brooks: `GET /me`
- 10:38 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:evidence}/comments` "The buyer receives 26 answers, the processor 14. Nine share evidence sources. Both packs contain dated limitations and their own question references, with no..." [S1:5]
- 10:57 AM Nia Brooks: `POST /t/{org}/docs` "control-evidence-index-december.txt"
- 10:58 AM Nia Brooks: `POST /t/{org}/docs/{doc:index}/done?p={project:main}`
- 3:49 PM Pradeep Tathineni: `GET /me`
- 4:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Separate reviewer evidence packs and issue-by-issue crosswalk validation"

### Tue, Dec 14, 2027

- 9:36 AM Pradeep Tathineni: `GET /me`
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:december}/payments`
- 12:29 PM Lori Bennett: Reviewer confirms receipt of dated evidence pack and closure of sampled issues. Her observation letter excludes processor internals and full production recovery; it does not certify Cinder Row. [S1:5]
- 3:46 PM Pradeep Tathineni: `GET /me`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reviewer feedback, exception signoff and evidence pack correction"

### Wed, Dec 15, 2027

- 10:48 AM Devin Park: Processor accepts the customer-side renewal response with the ongoing annual connector role attestation and joint recovery exercise on its next review agenda. [S1:5]
- 11:27 AM Nia Brooks: `GET /me`
- 11:43 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:evidence}/comments` "Both delivery receipts are in our evidence index. The observation letter and supplier renewal responses are separate records. I can find each source and repr..."
- 11:57 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:evidence}`
- 3:43 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Owner retrieval rehearsal and processor closure questions"

### Thu, Dec 16, 2027

- 10:22 AM Omar Chen: `GET /me`
- 10:39 AM Omar Chen: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Backup admin found the short recovery checklist, verified permitted scope and located the digest manifest without my help. Nia identified the obsolete identi..."
- 12:12 PM Tara Singh: `GET /me`
- 12:31 PM Tara Singh: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Second releaser used the supplier register to find the independent contact and refused the fictitious change before release. We have the escalation route for..."
- 3:53 PM Pradeep Tathineni: `GET /me`
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Observed owner exercises and revisions to operating instructions"

### Fri, Dec 17, 2027

- 10:09 AM Nia Brooks: `GET /me`
- 10:26 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:training}`
- 10:39 AM Nia Brooks: `GET /t/{org}/projects/{project:main}`
- 10:51 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:docs-hand}` "Cinder Row holds final plain-text control index, dated exceptions, recovery instructions and payment procedure; owners completed retrieval and walkthrough De..."
- 11:13 AM Nia Brooks: `GET /t/{org}/projects/{project:main}`
- 11:29 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:trained-hand}` "Nia, Omar, backup finance admin and Tara ran their respective evidence, recovery and callback scenarios; onboarding training stays with Cinder Row."

### Mon, Dec 20, 2027

- 9:34 AM Asha Patel: `GET /me`
- 9:41 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 9:55 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}/items/{item:accounts-hand}` "Identity, training, evidence drive and processor contracts are Cinder Row's. No neon1-held credentials, test keys or billing accounts remain."
- 10:07 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 10:22 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}/items/{item:admin-hand}` "Omar and backup custodian demonstrated recovery authority. Asha and Nia administer portal; Ruth holds board sponsorship. Pradeep held no client admin credent..."
- 10:37 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 10:51 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}/items/{item:legacy-hand}` "Obsolete checklist marked superseded and retained for decision history. Existing provider, training and audit systems remain authoritative; no tools retired ..."
- 11:09 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 11:26 AM Asha Patel: `PATCH /t/{org}/projects/{project:main}/items/{item:access-hand}` "No external customer-system access remains. Portal support access retained for agreed defect period; Asha will remove it after closure on January 25."

### Wed, Dec 22, 2027

- 10:13 AM Pradeep Tathineni: `GET /me`
- 11:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final financial reconciliation and acceptance packet"
- 12:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:change}`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:change}/comments` "Final productive time 337.5 hours, 6.5 below the amended ceiling. Gross $69,187.50 less goodwill credit $1,025; received to date $61,295. Balance $6,867.50. ..."

### Thu, Dec 23, 2027

- 9:32 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:17 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 11:48 AM Asha Patel: `GET /me`
- 11:59 AM Asha Patel: `GET /t/{org}/projects/{project:main}`
- 12:18 PM Asha Patel: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:4]
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect follow-up and scheduled control-owner checks"
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Jan 4, 2028

- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Tue, Jan 11, 2028

- 11:32 AM Nia Brooks: `GET /me`
- 11:49 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "During January attestation, the runbook's evidence index link for the September failure pointed to the obsolete folder. I can locate the file by the referenc..."
- 12:08 PM Nia Brooks: `POST /t/{org}/projects/{project:main}/items` "Repair wrong failed-restore reference in owner runbook"

### Wed, Jan 12, 2028

- 10:11 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect}/triage`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Replaced the stale reference with the retained September 7 evidence location and updated the plain-text index. The retest should start from the new owner ins..."
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Correct and retest evidence index reference"

### Thu, Jan 13, 2028

- 11:28 AM Nia Brooks: `GET /me`
- 11:44 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Retrieved the correct blocked attempt via the heading list and keyboard. The failed file and passing result both read correctly. I have replaced the old runb..."
- 11:58 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:defect}`

### Tue, Jan 25, 2028

- 9:23 AM Nia Brooks: `GET /me`
- 9:39 AM Nia Brooks: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "January sample completed. No stale human account found among the four separations; the three monthly artifacts were collected. Next quarterly supplier and re..."
- 9:51 AM Nia Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:care}`
- 10:17 AM Pradeep Tathineni: `GET /me`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness review closeout"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:16 AM Asha Patel: `GET /me`
- 11:29 AM Asha Patel: `GET /t/{org}/export/history` **(gap)** not recorded: export.downloaded.
- 11:47 AM Asha Patel: `POST /t/{org}/neon1/remove`
