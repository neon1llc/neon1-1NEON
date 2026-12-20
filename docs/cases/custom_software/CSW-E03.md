# CSW-E03: A jewelry shop tries to fix its 47-tab workbook before paying for a four-screen console

Aldous & Daughter Jewelers (Owner, 3 staff, 1 part-time bookkeeper, 1 shop), custom software, simple, established workflow, 2027-03-19 to 2027-07-27.

A family jewelry shop in Portland, Maine runs on one 47-tab workbook. A deleted commission formula goes unnoticed for three weeks and the file freezes on Saturdays. The owner signs up free, weighs locking the workbook against a small console, and tries the cheap fix first. Mother's Day Saturday ends that. After promotion she signs and approves a fixed-price four-screen console, which Pradeep builds, hands over, and looks after through the defect period.

Replay: 149 events, 138 calls; 124 native, 0 workaround, 14 gap, 11 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Delphine Aldous, Owner | admin | sponsor, decision_maker | Shop is closed Sunday and Monday. Monday is her desk day at home, 9 to 4. Tuesday to Saturday she is on the floor 10 to 6 and writes after 7:30 at night. Away Friday May 21 to Sunday May 23 for her niece's graduation. |
| Rafael Quintero, Sales lead | editor | tech_contact, process_owner | Tuesday to Saturday 10 to 6 on the floor with the counter iPad. Types in short bursts between customers and never at night. Out sick June 8 and 9. |
| Noor Haddad, Bench jeweler | editor | tech_contact, process_owner | Tuesday to Saturday 9 to 5 at the bench PC. Writes carefully and at length at lunch, around 12:15. Never on her phone. |
| Vera Lindqvist, Bookkeeper (part-time) | outside 1NEON | stakeholder | Wednesday mornings in the shop, 8 to 12. Runs payroll every other Thursday from her own office and needs the commission statement final by noon that day. Never on 1NEON; Delphine passes on what she needs. |
| Tamsin Rowe, Sales associate | outside 1NEON | stakeholder | Started January 11. Tuesday to Saturday 10 to 6. Not on 1NEON: Delphine keeps her off a page about her own mistake until the console is live. |
| Wes Prentiss, Delphine's cousin, built the workbook in 2021 | outside 1NEON | stakeholder | Hospital IT shift, evenings free. Owns the shop's mailbox and domain login without having handed them over. |
| Pradeep Tathineni, Engineer | super | lead_engineer |  |

## Sources

- **S1** [JMS Dev Lab (John Moore), developer's case write-up](https://dev.to/jms_dev_lab/i-replaced-a-clients-47-tab-spreadsheet-with-a-custom-app-heres-what-i-learned-5hd0) (solo)
  1. "47 tabs. Vlookups nested inside vlookups."
  2. "A new employee accidentally deleted a formula that cascaded through the commission tab."
  3. "Nobody noticed for three weeks."
  4. "Google Sheets started timing out because the workbook was too large."
  5. "What decision does this data help you make?"
  6. "Turns out, about 60% of the spreadsheet was legacy."
  7. "Instead I built 4 screens that covered 95% of daily operations."
  8. "Dates in three formats."
  9. "Build cost: Mid four figures (fixed price, no hourly billing)"
  10. "Time saved: Estimated 8-10 hours per week across the team"

## Log

### Fri, Mar 19, 2027

- 6:40 PM Rafael Quintero: At closing Rafael adds up his week on the back of a receipt and comes out $412.60 over what the Commission tab says he earned. He tells Delphine he'll bring the receipt in Saturday. [S1:3]

### Sat, Mar 20, 2027

- 11:41 AM Noor Haddad: Saturday rush: the workbook takes nine minutes to open at the repair counter. Noor writes four intakes on envelopes by hand and keys them in on Tuesday. [S1:4]
- 7:12 PM Tamsin Rowe: After closing Tamsin tells Delphine she tidied the Commission tab in late February and deleted a column of formulas to clear an error. Nobody had checked that tab since. [S1:2]

### Mon, Mar 22, 2027

- 10:06 AM Delphine Aldous: Monday is Delphine's desk day with the shop dark. Wes, the cousin who built the workbook, is on shift at the hospital, so she looks for someone who builds small tools and signs up between two calls. `POST /auth/signup` "Delphine Aldous" [S1:1]
- 10:10 AM Delphine Aldous: `GET /me`
- 10:34 AM Delphine Aldous: `POST /t/{org}/projects` "Replace the master workbook" [S1:2]
- 10:52 AM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items` "Keep the shop running when the workbook freezes, and pay the right commission" [S1:4]
- 11:30 AM Delphine Aldous: `POST /t/{org}/docs` "aldous-master-export-0322.xlsx"
- 11:31 AM Delphine Aldous: `POST /t/{org}/docs/{doc:book}/done?p={project:main}`
- 11:58 AM Delphine Aldous: `POST /t/{org}/members/invite`
- 7:24 PM Pradeep Tathineni: `GET /me`
- 7:27 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:41 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Delphine, Pradeep at neon1. The account is free: three people, 50 items in a project, 10 files, and nothing is built or billed until you and I agree on it..."

### Wed, Mar 24, 2027

- 12:18 PM Noor Haddad: Noor eats lunch at the bench and opens her invitation on the bench PC. `GET /me`
- 12:31 PM Noor Haddad: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Repairs, special orders and the valuation certificates are mine. Every repair gets an envelope number I type by hand from the last one in the Repairs tab, so..." [S1:4]
- 8:00 PM Pradeep Tathineni: First evening on video with Delphine, going down the export tab by tab and asking of each one what decision it helps her make. An hour, and they get through the first twenty. [S1:5]

### Thu, Mar 25, 2027

- 8:03 PM Pradeep Tathineni: Second evening: the other tabs are 2021 holiday sales, a ring price grid pasted from a supplier PDF, and three that Wes used for testing. Nineteen tabs are live. Pradeep keeps the list as they talk. [S1:6]

### Fri, Mar 26, 2027

- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 47 tabs does anyone use?" [S1:6]
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tabs}/comments` "The project is now marked as holding personal data: names, phones and appraisal values stay in files here, not in email. Delphine, which of the 19 live tabs ..." [S1:5]
- 12:21 PM Noor Haddad: `GET /me`
- 12:24 PM Noor Haddad: `POST /t/{org}/docs` "valuation-certificate-sample.pdf"
- 12:24 PM Noor Haddad: `POST /t/{org}/docs/{doc:valbad}/done?p={project:main}`
- 6:41 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:valbad}?p={project:main}`
- 6:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tabs}/comments` "Noor, I deleted that file. The black box sits on top of the name, but the name is still in the PDF text and can be selected. Please print the certificate to ..."
- 8:48 PM Delphine Aldous: `GET /me`
- 8:52 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:tabs}/comments` "Repairs, Customers, Commission and Valuations. I could live without Special Orders for a week because I keep the paper ticket, and Layaway is eleven customer..." [S1:6]
- 9:05 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items` "Commission formulas deleted in February, three weekly statements wrong" [S1:3]

### Sat, Mar 27, 2027

- 2:08 PM Rafael Quintero: Saturday afternoon is slow for twenty minutes; Rafael opens the invitation Delphine sent him last Monday on the counter iPad. `GET /me`
- 2:15 PM Rafael Quintero: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "That's my tally on the back of the Friday receipt, line by line. 31 joint sales and I split every one 50/50 by hand. Tamsin never saw her own number or she w..."

### Mon, Mar 29, 2027

- 9:08 PM Pradeep Tathineni: `GET /me`
- 9:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lock down the workbook you have"
- 9:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A four-screen console for the counter and the bench" [S1:9]
- 10:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Subscribe to jewelry-store software"
- 10:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "If you want my vote, do A first. It costs you a day, it stops the kind of mistake Tamsin made, and if Saturdays still freeze afterwards you will know exactly..."

### Tue, Mar 30, 2027

- 12:09 PM Noor Haddad: `GET /me`
- 12:16 PM Noor Haddad: `POST /t/{org}/projects/{project:main}/items/{item:tabs}/comments` "I would rather describe it than send another file with a name in it. The certificate is one page: customer, a description of the piece, metal and weight, the..."

### Wed, Mar 31, 2027

- 8:20 PM Delphine Aldous: `GET /me`
- 8:35 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "$5,400 is more than I had in my head. Is that everything, including the old tabs, or one piece of it? And if I say yes, what does Saturday look like for Noor..." [S1:9]
- 8:41 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I sat through one of these demos in November. It could not split a sale three ways and the appraisal letter looked like a utility bill. I would be paying eve..."

### Thu, Apr 1, 2027

- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "It is the four things that run the counter and the bench, and the last three years of repairs and customers come across. Gold Buying Log, layaway and gift ca..." [S1:7]

### Fri, Apr 2, 2027

- 8:31 PM Delphine Aldous: `GET /me`
- 8:44 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Let's do A, and I'll do it myself Monday on my desk day. I'm not saying no to B. I want to find out whether the Saturdays survive once the file is lighter, a..."

### Mon, Apr 5, 2027

- 4:40 PM Delphine Aldous: `GET /me`
- 4:58 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Done today. Locked the Commission columns, archived the 28 old tabs, built Rafael and Tamsin an entry sheet, and cut Repairs to two years. The file is 3.4 MB..." [S1:1]

### Mon, Apr 12, 2027

- 10:55 AM Delphine Aldous: `GET /me`
- 11:02 AM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Two Saturdays now: the file opens in about 90 seconds and Rafael's number matched both weeks. I'm calling that good enough while I get through taxes. I'll wr..."

### Tue, Apr 27, 2027

- 6:30 PM Pradeep Tathineni: `POST /t/{org}/chat` "No rush, Delphine. The page stays as it is, with the three options and your notes. If Saturdays are holding there is nothing to decide. If they stop holding,..." **(gap)** no email to delphine.

### Tue, May 4, 2027

- 5:01 AM 1NEON: `JOB quiet`
- 8:50 PM Delphine Aldous: Tuesday night she finds the email saying the free account will be deleted, under three supplier invoices, and presses the button that keeps it. `GET /me`
- 8:55 PM Delphine Aldous: `POST /t/{org}/keep`

### Sat, May 8, 2027

- 12:05 PM Noor Haddad: Mother's Day Saturday: the workbook freezes twice before noon, fourteen minutes the second time. Noor and Rafael write 23 repairs on paper tickets, and two get the same number. [S1:4]

### Mon, May 10, 2027

- 9:48 AM Delphine Aldous: `GET /me`
- 9:55 AM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items` "Mother's Day Saturday: two freezes, 23 paper tickets, one watch in the wrong pile" [S1:4]
- 10:31 AM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Saturday was the end of it for me. How soon could you start if I say yes, and what do I have to do first? I also want the commission rules written down this ..."
- 10:35 AM Delphine Aldous: `POST /t/{org}/requests`
- 7:15 PM Pradeep Tathineni: `POST /t/{org}/chat` "I read Saturday's incident. Tomorrow at 8 works. Before then, think about the commission exceptions: returns after a statement has gone out, house accounts, ..." **(gap)** no email to delphine.

### Tue, May 11, 2027

- 8:05 PM Pradeep Tathineni: On the call Delphine says yes in principle. They settle the four screens: repairs, customers, commissions, certificates. Gold log, layaway and gift cards stay in the workbook for now. [S1:7]
- 9:30 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 9:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 10:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, May 12, 2027

- 7:55 PM Delphine Aldous: `GET /me`
- 7:58 PM Delphine Aldous: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:15 PM Delphine Aldous: `POST /t/{org}/agreement/sign`
- 8:24 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` [S1:9]
- 8:40 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed. Rafael, please read this page before Friday and tell me if the four screens are the right four. Vera will want the commission statement final by noon..."

### Thu, May 13, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the hosting account in the shop's name"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the commission rules down, Delphine and Rafael together"
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Returns after the weekly statement has gone out"
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Repairs and special-order board, with envelope numbers made by the system"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wes owns the shop's mailbox and domain login"

### Mon, May 17, 2027

- 10:30 AM Delphine Aldous: `GET /me`
- 10:41 AM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:host}/comments` "I tried the hosting signup three times. It sends its code to shop@aldousjewelers.com and I can't read that mailbox, because Wes made it on his own Google acc..."

### Wed, May 19, 2027

- 7:40 PM Wes Prentiss: Wes answers Delphine's text from the hospital break room. He'll make her owner of the shop mailbox after Thursday's shift, but the registrar login is on an old Gmail he has to recover first.

### Thu, May 20, 2027

- 10:05 AM 1NEON: `JOB overdue`
- 1:10 PM Pradeep Tathineni: The check arrives in the afternoon mail at neon1, three days after it was posted. `GET /me`
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 9:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hosting plan, database, and repair records with envelope numbers made by the system"

### Mon, May 24, 2027

- 9:34 PM Pradeep Tathineni: Pradeep tells Delphine he will show the repairs board before the long weekend and pulls its date in. `PATCH /t/{org}/projects/{project:main}/items/{item:board}`

### Tue, May 25, 2027

- 9:15 AM Pradeep Tathineni: Reading the calendar over coffee he sees that Monday May 31 is Memorial Day: the shop is dark and so is he. `PATCH /t/{org}/projects/{project:main}/items/{item:board}`

### Wed, May 26, 2027

- 8:25 PM Delphine Aldous: `GET /me`
- 8:27 PM Delphine Aldous: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:35 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:host}/comments` "Wes made me owner of the mailbox and the registrar this afternoon and took himself off both. It slipped a week because he had to recover an old Gmail first. ..."
- 8:49 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:rules}/comments` "Rafael and I went through these on the phone Sunday night, from my sister's driveway after the graduation, and we agree. A joint sale is entered by whoever r..."

### Thu, May 27, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:host}`

### Fri, May 28, 2027

- 10:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:returns}`
- 10:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rules}`

### Tue, Jun 1, 2027

- 8:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:board}`

### Thu, Jun 3, 2027

- 12:40 PM Pradeep Tathineni: First demo on the bench PC at lunch, the repairs board and customer lookup only. Noor drives, Rafael watches over her shoulder and asks whether a customer can be found by first name. [S1:7]
- 1:05 PM Noor Haddad: `GET /me`
- 1:07 PM Noor Haddad: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:12 PM Noor Haddad: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "The board is right and I like that the number appears by itself. Three things: the promised date lands on a Sunday when we are closed, the tag prints too sma..."
- 7:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "Fixing all three: promised dates skip Sunday and Monday, the tag prints at double size, and weight gets its own field on intake. First-name search for custom..."

### Mon, Jun 7, 2027

- 9:02 PM Pradeep Tathineni: `GET /me`
- 9:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clean up three date formats and duplicate customers before the import" [S1:8]
- 9:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, June 7: import is a week behind"

### Wed, Jun 9, 2027

- 8:26 PM Delphine Aldous: `GET /me`
- 8:33 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change`

### Thu, Jun 10, 2027

- 12:12 PM Noor Haddad: `GET /me`
- 12:20 PM Noor Haddad: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "I went through the 31 at lunch. 24 are the same person, 5 are a mother and daughter at one address, and 2 I can't tell. Leave those two as separate people an..."
- 3:35 PM Rafael Quintero: `GET /me`
- 3:37 PM Rafael Quintero: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 3:44 PM Rafael Quintero: `POST /t/{org}/projects/{project:main}/items/{item:rules}/comments` "Back from the flu today. I ran the last two weeks through the statement screen and my number matches my receipt to the cent, and Tamsin's no longer has my sa..."

### Mon, Jun 21, 2027

- 10:22 AM Delphine Aldous: Monday desk day and go-live. At nine she turns the old workbook read-only and puts a note on each of the 19 live tabs saying where the console took over. `GET /me`
- 10:24 AM Delphine Aldous: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.

### Tue, Jun 22, 2027

- 8:30 AM Pradeep Tathineni: Training at the shop at 8:30, before opening: Delphine, Rafael and Noor on the live console, the counter iPad and the bench PC. Tamsin joins for the last twenty minutes to enter a sale of her own.

### Wed, Jun 23, 2027

- 12:14 PM Noor Haddad: `GET /me`
- 12:16 PM Noor Haddad: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:23 PM Noor Haddad: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "Twelve repairs on the board since yesterday morning and I haven't typed an envelope number once. One thing: when a customer exists twice, the older phone num..."

### Thu, Jun 24, 2027

- 10:35 AM Pradeep Tathineni: `GET /me`
- 10:37 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/docs` "console-admin-guide.pdf"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:main}`
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 11:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 11:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 11:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 11:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`

### Fri, Jun 25, 2027

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through July 25"

### Mon, Jun 28, 2027

- 8:40 PM Delphine Aldous: `GET /me`
- 8:43 PM Delphine Aldous: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:58 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:10]

### Tue, Jun 29, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric}` [S1:10]
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Jul 1, 2027

- 12:05 PM Vera Lindqvist: Vera runs Thursday payroll from the weekly statement and finds it $88 under her own count: a joint sale rung after 8 on Saturday night landed in the following week. She phones Delphine.
- 8:50 PM Delphine Aldous: `GET /me`
- 8:56 PM Delphine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Vera says last week's statement was $88.00 short on Rafael's side. A joint sale he entered at 8:40 on Saturday night turned up on the following week's statem..."

### Fri, Jul 2, 2027

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Found it. The console closed each week at midnight UTC, which is 8 o'clock at night in Portland, so anything entered after 8 on a Saturday fell into the next..."
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week now ends at midnight in Portland, not UTC; last week's statement regenerated for Vera"

### Thu, Jul 8, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Jul 27, 2027

- 10:35 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
