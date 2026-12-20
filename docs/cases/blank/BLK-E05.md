# BLK-E05: A 106-person engineering firm replaces a $6,917 timesheet subscription and a 20-hour payroll scramble

Larkfield Engineering Group (106 staff, one Portland office, 18 working from home), blank, involved, established workflow, 2027-01-28 to 2027-07-16.

A civil engineering firm pays $6,917 a year for a timesheet tool and loses about 20 hours every month turning its exports into payroll. A 2023 quote said 300 to 500 hours, so the idea was shelved. Pradeep prices a 50-hour fixed build, payroll and billing files first, then leave, retainers and views by role. A missed 30-day cancellation notice, a payroll file rejected over lost leading zeros, a hole caught in review and a partner's objection to pay visibility shape it. Two approved changes bring it to $8,850.

Replay: 350 events, 342 calls; 338 native, 0 workaround, 4 gap, 8 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Works the build in short evening and lunchtime sittings around other clients. Reads Larkfield's comments the same day, answers within hours. |
| Noreen Pellegrino, Finance and Administration Manager | admin | sponsor | Monday to Thursday, 7:00 to 3:30 Pacific, off Fridays. Payroll file is due at the payroll service by 3 pm on the 28th. Writes in numbers and short sentences. |
| Callum Reyes-Ainsley, Chief Operating Officer | admin | decision_maker | On client sites Tuesday to Thursday and reads on his phone after 5 pm. Signs at his desk on Mondays and Fridays. Asks what a thing costs and what it replaces. |
| Paloma Ibarra, HR Generalist | editor | stakeholder | Tuesday to Friday, 8:00 to 2:30 Pacific. Careful about policy wording, keeps leave in her own workbook. |
| Desmond Achebe, Senior Project Manager, speaks for the account managers | editor | stakeholder | Starts at 6:30 in the site trailer and writes from his phone, short and a little rushed. Back at a desk Mondays. |
| Lowell Tran, IT and Systems Lead | editor | tech_contact | The only in-house IT person. Reads every change before production, Wednesday mornings from 7:30. Out on Fridays. |
| Reva Castellanos, Principal and Partner | viewer | observer | Reads in the evening on her tablet when Callum prods her. Formal, protective of staff pay data. |
| Ansel Dray, Renewals Manager, Tallyclock | outside 1NEON | vendor | Answers by email within a day. The old timesheet vendor. |
| Odile Marchand, Implementation Specialist, PayLane | outside 1NEON | vendor | Runs test imports for PayLane's payroll customers, Tuesday to Thursday. |

## Sources

- **S11** [From Poland With Dev, case study](https://frompolandwithdev.com/case-studies/from-a-7k-subscription-to-a-custom-tool-in-50-hours) (mid)
  1. "a software development company with around 105 people tracking time across client projects"
  2. "The subscription cost $6,917 a year, and payroll preparation alone took around 20 hours of manual work every month."
  3. "our Finance team had to review individual records, reconcile exports, and move the data into spreadsheets."
  4. "In 2023, we estimated the project at 300 - 500 hours - too much senior engineering time to take away from client work."
  5. "Instead of spending hundreds of hours building it, we delivered the replacement in just 50."
  6. "HR relied on a separate file to calculate how much time off each person had left."
  7. "Team members had to ask Account Managers how much of a client’s retainer had been used."
  8. "The tool made it difficult to give each team access to the data they needed while keeping sensitive figures restricted."
  9. "Tackled the biggest source of manual work first by building payroll and billing reports directly in Finance’s required formats."
  10. "reviewing every pull request and approving each production release"

## Log

### Thu, Jan 28, 2027

- 3:22 PM Noreen Pellegrino: Noreen sends January's payroll file to the payroll service at 2:40 pm, 22 hours after timesheets locked, and emails neon1 on Lowell's say-so. [S11:2]

### Fri, Jan 29, 2027

- 9:36 AM Pradeep Tathineni: `GET /me`
- 9:49 AM Pradeep Tathineni: Pradeep answers Noreen's email, agrees a call for Monday, and sets up the workspace so she can write the request herself. `POST /orgs` "Larkfield Engineering Group"
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects` "Time tracker to replace the timesheet subscription" [S11:1]

### Mon, Feb 1, 2027

- 7:09 AM Noreen Pellegrino: Noreen opens the invitation at her desk before the Monday finance huddle. `GET /me`
- 7:12 AM Noreen Pellegrino: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 7:31 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items` "Payroll prep takes me two working days a month and I still can't trust the hours" [S11:3]
- 7:44 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Tallyclock costs us $6,917 a year and renews May 1. I have 106 people in it and about 20 hours of my month goes to the file for the payroll service. I'd like..." [S11:2]
- 10:34 AM Pradeep Tathineni: Pradeep and Noreen talk for 40 minutes by phone. She walks him through a month-end from the lock to the file, with Lowell listening in for the sign-in side. [S11:3]
- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Noreen, thanks for the walk-through. Next I need three months of real exports and the payroll service's import template, and the Tallyclock order form so I c..."
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tallyclock exports, the PayLane import template and the Tallyclock order form"
- 12:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tallyclock timesheet subscription, $6,917 a year" [S11:2]
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "PayLane payroll service, monthly import file" [S11:9]

### Tue, Feb 2, 2027

- 8:40 AM Lowell Tran: Lowell opens his invitation between a printer ticket and the Tuesday vendor call. `GET /me`
- 8:55 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For context, in 2023 a contractor quoted us 300 to 500 hours for this and Callum shelved it, which was right at the time. I still have the quote if you want ..." [S11:4]
- 9:20 AM Paloma Ibarra: Paloma opens her invitation after the new-hire paperwork she does on Tuesday mornings. `GET /me`
- 9:36 AM Paloma Ibarra: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Leave lives in my own workbook, one tab per year. When Noreen needs a person's balance she messages me, and at year-end I redo every accrual by hand. I'd lov..." [S11:6]
- 5:50 PM Callum Reyes-Ainsley: Callum finally opens the invitation from a hotel room in Boise, after a day of site walks. `GET /me`
- 6:05 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Last time anyone put a number on this it was 300 to 500 hours, and I'm not spending a quarter of an engineer's year on a timesheet. What does Pradeep think t..." [S11:4]

### Wed, Feb 3, 2027

- 6:41 AM Desmond Achebe: Desmond opens the invitation on his phone in the site trailer before the 7 am crew briefing. `GET /me`
- 6:58 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Every week someone asks me how much of a client's retainer is left, maybe 15 times. I open my sheet, then Tallyclock to be sure, then I guess. Would like tha..." [S11:7]
- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Callum, fair question. You'll get a price, the hours behind it and a smaller first step before you decide anything. What it replaces is the $6,917 and most o..."
- 2:02 PM Noreen Pellegrino: `GET /me`
- 2:09 PM Noreen Pellegrino: Noreen confirms with an emailed code and names the people on the project. `PATCH /t/{org}/projects/{project:main}`

### Thu, Feb 4, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What happens between an hour worked and a paycheck?" [S11:3]
- 2:05 PM Noreen Pellegrino: `GET /me`
- 2:18 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "Rounding is per day, not per entry: I add the day's entries and round to the nearest quarter hour. About eight people a month have an entry for the wrong pro..." [S11:3]
- 2:36 PM Noreen Pellegrino: `POST /t/{org}/docs` "payroll-january-FINAL.xlsx"
- 2:37 PM Noreen Pellegrino: `POST /t/{org}/docs/{doc:wrongfile}/done?p={project:main}`
- 2:41 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "I just uploaded the wrong file. That's the one I send PayLane and it has every salary and hourly rate in it. Deleting it now, and the exports are coming in a..."
- 2:42 PM Noreen Pellegrino: `DELETE /t/{org}/docs/{doc:wrongfile}?p={project:main}`
- 2:53 PM Noreen Pellegrino: `POST /t/{org}/docs` "tallyclock-export-2027-01.csv"
- 2:54 PM Noreen Pellegrino: `POST /t/{org}/docs/{doc:jan}/done?p={project:main}`
- 3:02 PM Noreen Pellegrino: `POST /t/{org}/docs` "paylane-import-sample.csv"
- 3:03 PM Noreen Pellegrino: `POST /t/{org}/docs/{doc:sample}/done?p={project:main}`
- 3:09 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "January export and the PayLane sample are in. The sample is last month's file as I saved it from Excel. December comes Monday, I'm out tomorrow."

### Mon, Feb 8, 2027

- 7:22 AM Noreen Pellegrino: `GET /me`
- 7:31 AM Noreen Pellegrino: `POST /t/{org}/docs` "tallyclock-export-2026-12.csv"
- 7:32 AM Noreen Pellegrino: `POST /t/{org}/docs/{doc:dec}/done?p={project:main}`
- 2:48 PM Pradeep Tathineni: `GET /me`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "Read both exports and the sample. Tallyclock exports hours in tenths and PayLane wants quarters, so the rounding rule matters. 106 people, 31 active project ..." [S11:9]
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leave balances workbook, kept by Paloma" [S11:6]
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer tracker, kept by Desmond" [S11:7]
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365 sign-in and where a new tool would be hosted"

### Tue, Feb 9, 2027

- 8:48 AM Paloma Ibarra: `GET /me`
- 8:57 AM Paloma Ibarra: `POST /t/{org}/docs` "leave-balances-2027.xlsx"
- 8:58 AM Paloma Ibarra: `POST /t/{org}/docs/{doc:leaveb}/done?p={project:main}`
- 9:12 AM Paloma Ibarra: `POST /t/{org}/projects/{project:main}/items/{item:leave}/comments` "That's the 2027 workbook with the names blanked to employee numbers. Accrual depends on years of service, so a person at three years earns faster than one at..." [S11:6]

### Wed, Feb 10, 2027

- 6:30 AM Desmond Achebe: `GET /me`
- 6:39 AM Desmond Achebe: `POST /t/{org}/docs` "retainer-tracker-feb.xlsx"
- 6:40 AM Desmond Achebe: `POST /t/{org}/docs/{doc:ret}/done?p={project:main}`
- 6:52 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:retain}/comments` "31 clients on retainer. 9 are bought as hours and 22 as a dollar amount, and the dollar ones burn at different rates for different people. I update it from i..." [S11:7]
- 7:35 AM Lowell Tran: `GET /me`
- 7:49 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:hosting}/comments` "I can give you a sign-in registration and a slice of our AWS account, as long as the code lives in our repository and I read every change before it goes to p..." [S11:10]
- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who may see which numbers?" [S11:8]
- 6:10 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "Simple version. Finance sees everything. Principals see everything. Project managers see hours and billing rates on their own projects but no pay. HR sees le..." [S11:8]

### Thu, Feb 11, 2027

- 9:06 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "That works for me. One more rule: the payroll file never gets built or downloaded by anyone but me, and if someone else tries, I want to see who."

### Fri, Feb 12, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours Finance spends preparing the monthly payroll file" [S11:2]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Yearly cost of the timesheet subscription" [S11:2]
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer balance questions answered by hand each week" [S11:7]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A payroll file the payroll service accepts without Noreen editing it" [S11:9]
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pay rates and salaries are seen only by the people Callum named" [S11:8]
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Time entry that works on a phone in a site trailer"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leave balances shown beside hours" [S11:6]
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer used and left, for each client, visible to account managers" [S11:7]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An email to the account manager when a retainer passes 80 percent used"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Timesheets lock at 5 pm on the 26th and the payroll file is due at PayLane by 3 pm two business days later"

### Wed, Feb 17, 2027

- 7:12 AM Noreen Pellegrino: The Monday holiday is over and Noreen is back at her desk by 7 am. `GET /me`
- 7:20 AM Noreen Pellegrino: `POST /t/{org}/docs` "tallyclock-order-form-2026.pdf"
- 7:21 AM Noreen Pellegrino: `POST /t/{org}/docs/{doc:order}/done?p={project:main}`
- 7:28 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "Order form is the one Callum signed last April. Nobody here has read it since, so tell me if there's anything in it I should know."
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:order}/download?p={project:main}` [S11:2]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tallyclock renews on May 1 for twelve months and needs 30 days' written notice" [S11:2]
- 3:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The cancellation notice is missed and Larkfield pays for another year"

### Thu, Feb 18, 2027

- 8:10 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Understood. I'd rather not cancel something I can't replace yet, so I'll send the notice when I've seen one payroll come out right. Is that going to be befor..."
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Probably not. The first payroll the tool could run on its own is March's, and that is checked after the 26th, which is late. The date can't move, so the choi..."
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/events` "Decide: send Tallyclock the cancellation notice or not"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/events` "Last day for 30 days' written notice to Tallyclock"

### Mon, Feb 22, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: payroll and billing files from the Tallyclock exports, and nothing else" [S11:9]
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: replace Tallyclock with a tool Larkfield owns: time, payroll, billing, leave, retainers and roles" [S11:5]

### Tue, Feb 23, 2027

- 9:12 AM Noreen Pellegrino: `GET /me`
- 9:30 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Payroll file first, please. If something has to be late, I'd rather get the PayLane file in April and the entry screen in May than the other way round." [S11:9]
- 10:05 AM Paloma Ibarra: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Will the leave part use my accrual by years of service, or does it just subtract hours taken from a starting number? The second would be wrong for everyone w..." [S11:6]
- 11:20 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "$140 a month in our AWS account is fine. My question is who gets the call if it's down at 2 pm on the 28th, because I'm the only person here who could look a..."

### Wed, Feb 24, 2027

- 6:02 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "With A my crews still type their hours into Tallyclock on their phones and that's the bit they hate. So I'd still be paying $6,900 for something nobody likes."
- 6:20 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is $4,200 more than A. What do I get for that, and why is it 50 hours when I was told 300 to 500?" [S11:4]

### Thu, Feb 25, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Callum, the 2023 quote priced a custom login system, a permissions engine and a separate app for phones. B uses your Microsoft sign-in, a standard web framew..." [S11:5]
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "On the arithmetic: B is $7,500 once. You stop paying $6,917 a year, and Noreen gets back about 16 of her 22 hours each month. At the loaded rate Noreen gave ..." [S11:2]

### Mon, Mar 1, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 3, 2027

- 7:40 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Read the proposal this morning. Hosting in our account, code in our repository, and my review before every release is the arrangement I wanted. One correctio..." [S11:10]
- 4:41 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "If you get hit by a bus, who can change this a year from now? I've been burned by a tool only one person understood."

### Thu, Mar 4, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Fair. The code is in Larkfield's own repository and Lowell owns it from day one. The handover includes a written runbook, a restore test, and an hour with Lo..."

### Fri, Mar 5, 2027

- 11:21 AM Callum Reyes-Ainsley: Callum is at his desk on a Friday for once and clears the things he has been carrying. `GET /me`
- 11:26 AM Callum Reyes-Ainsley: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 11:41 AM Callum Reyes-Ainsley: `POST /t/{org}/agreement/sign`
- 11:52 AM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:16 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 5:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`

### Mon, Mar 8, 2027

- 11:35 AM Pradeep Tathineni: `GET /me`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Time in" [S11:9]
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Payroll and billing out" [S11:9]
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Leave, retainers and roles" [S11:8]
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Live and watched"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Everyone's hours in one place"
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Payroll and billing files without hand work" [S11:9]
- 12:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Leave, retainers and who sees what"
- 12:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "May payroll from the tool alone"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Payroll"
- 1:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Access"
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365 app registration for sign-in" [S11:10]
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load clients, accounts and projects from the Tallyclock export"
- 1:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Time entry: a day's hours against a project, weekly submit" [S11:9]
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone layout that keeps what was typed when the signal drops"
- 2:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot: twelve of Desmond's people enter in both tools"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll file in PayLane's layout, tested against March" [S11:9]
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Client billing report by project" [S11:3]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everyone moves over: two training sessions and the first week" [S11:1]
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leave balances by years of service" [S11:6]
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer used and left, for each client" [S11:7]
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Views by role, in the screens and in every export" [S11:8]
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April payroll from the tool, checked against a manual recount of 20 people"
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "May payroll from the tool alone"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook, a restore test, and the code and hosting handed to Lowell" [S11:10]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Mar 9, 2027

- 8:30 AM Lowell Tran: `GET /me`
- 8:41 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "I'll register it this week and limit it to the all-staff group, so contractors can't sign in. Redirect addresses go in the registration, and the identifiers ..." [S11:10]

### Thu, Mar 11, 2027

- 2:15 PM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 2:21 PM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Done. The identifiers are in the password manager under Time Tracker, and the registration allows the staging address you sent plus the production one we agr..."

### Fri, Mar 12, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Database, sign-in against Larkfield's registration, clients and projects loaded from the January export"

### Mon, Mar 15, 2027

- 12:28 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Day grid, project picker, and weekly submit on staging"
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3a}/comments` "Staging is up at the address I sent Lowell. Desmond, could you enter one day from your phone in the trailer and tell me what's in the way? Use a real project..."

### Tue, Mar 16, 2027

- 7:41 AM Desmond Achebe: `GET /me`
- 7:55 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t3a}/comments` "Did Monday from the trailer. Layout is ok but hours wants 7.5 and my crew thinks in 7:30. Also lost everything I typed when the signal dropped for a second, ..."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3a}/comments` "Both are mine to fix. Hours will take 7.5 or 7:30, and the day saves on the phone as you type, then sends when the signal comes back. Should be on staging by..."
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone layout, hours as 7:30 or 7.5, day saved on the phone until the signal returns"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 1: sign-in, clients and projects, time entry and weekly submit, read by Lowell" [S11:10]

### Wed, Mar 17, 2027

- 8:12 AM Lowell Tran: `GET /me`
- 8:34 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel1}/comments` "Not approving this one. The time-entry address takes the person's id from the page link. I changed it to Desmond's id while signed in as myself and read his ..." [S11:10]
- 8:38 AM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel1}`
- 4:24 PM Pradeep Tathineni: `GET /me`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rel1}/comments` "Reproduced it in ten minutes, and you're right, that is the kind of hole this review is for. The route now ignores the id in the link and uses whoever is sig..."

### Fri, Mar 19, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Weekly submit, the lock, and the fix for the other-people's-hours hole with its test"
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "Desmond, the pilot can't start Monday as planned because Lowell has to approve release 1 first and he reads on Wednesdays. If he passes it on the 24th, the p..."

### Mon, Mar 22, 2027

- 7:35 AM Desmond Achebe: `GET /me`
- 7:50 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "Two days is fine, they'd rather not do both tools for a week anyway. Twelve people: my Hood River bridge crew of eight and four from the Portland office who ..." [S11:1]

### Wed, Mar 24, 2027

- 8:05 AM Lowell Tran: `GET /me`
- 8:34 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel1}/comments` "Read the new change and the test. I asked for three other people's weeks and got a refusal each time, and the log shows who asked. Approved for the pilot, an..."
- 8:36 AM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel1}`
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot accounts for the twelve, release 1 deployed to the pilot group"
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`
- 4:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3a}`

### Thu, Mar 25, 2027

- 4:02 PM Pradeep Tathineni: `GET /me`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Today is the day on the calendar to decide about the Tallyclock notice. The last day to send it is a week from today, and a late one renews all 106 seats for..." **(gap)** no email to callum. [S11:2]
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 25: time entry is in the pilot, one date I can't move"

### Fri, Mar 26, 2027

- 8:20 AM Desmond Achebe: `GET /me`
- 8:36 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "All twelve entered yesterday, 11 today. Two of the Portland people couldn't find a project they use because it's closed in the new list but Tallyclock still ..."
- 4:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`

### Mon, Mar 29, 2027

- 8:12 AM Noreen Pellegrino: `GET /me`
- 8:26 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "I texted Callum on Thursday and again this morning about the Tallyclock notice. He was on site Thursday and I can't send a cancellation for the company witho..."
- 1:44 PM Callum Reyes-Ainsley: `GET /me`
- 1:52 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Not sending it this week. I want one payroll out of the new tool before we cancel anything, and in twenty years no vendor has held me to a notice date. If Ta..." [S11:2]
- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Understood, Callum, it's your call and it's written down here. The order form does let them hold you to twelve months, and only Ansel can say otherwise. Apri..."
- 4:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Tue, Mar 30, 2027

- 8:35 AM Noreen Pellegrino: `GET /me`
- 8:52 AM Noreen Pellegrino: `POST /t/{org}/docs` "tallyclock-export-2027-03.csv"
- 8:53 AM Noreen Pellegrino: `POST /t/{org}/docs/{doc:marexp}/done?p={project:main}`
- 8:59 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "This is March's export. I send PayLane the file at two today, and March took me 19 hours, the lightest month this year because nobody had leave carryover to ..." [S11:2]
- 4:50 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "PayLane accepts a test import of the new file" [S11:9]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A pay rate shows on a screen or in an export for someone who should not see it" [S11:8]

### Wed, Mar 31, 2027

- 3:48 PM Pradeep Tathineni: `GET /me`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March back-test: the tool's payroll file against the one Noreen sent PayLane" [S11:3]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "First run: 98 of 106 match. Six differ by a quarter hour because I rounded each entry and then added them, where Noreen adds the day and then rounds. Two hav..."
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll file builder in the layout of Noreen's sample, first run against March"

### Thu, Apr 1, 2027

- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "April 1, the last day on paper. Nothing has gone to Tallyclock. I'm not going to argue it again, but I want it noted that today is the date." [S11:2]

### Fri, Apr 2, 2027

- 11:30 AM Pradeep Tathineni: At lunch Pradeep runs a half-hour demo on a video call. 61 of the 106 join, Desmond's crews from two trailers on a phone, and nobody asks about leave. [S11:1]
- 12:12 PM Callum Reyes-Ainsley: `GET /me`
- 12:20 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/stream` "From Monday, April 5, enter your hours in the new Larkfield time tool, not in Tallyclock. Sign in with your usual Microsoft 365 account. If it won't let you ..."
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rounding per day, overtime flags, leave as PTO rows, March re-run: 106 of 106 match"

### Mon, Apr 5, 2027

- 6:55 AM Desmond Achebe: `GET /me`
- 6:58 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items` "Hood River crew can't sign in, the page goes round and round"
- 7:20 AM Lowell Tran: `GET /me`
- 7:36 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Found it. Our sign-in policy needs a managed device for any new app, and personal phones aren't managed. The pilot people were on company phones, which is wh..."
- 8:05 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Exception is in and I tried it from my own phone on mobile data. Desmond, please have two of the crew retry."
- 8:21 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "In. All eight entered by 8:30 and the bridge crew's lunch break didn't even move. Thanks Lowell."
- 8:30 AM Desmond Achebe: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 10:50 AM Callum Reyes-Ainsley: `GET /me`
- 10:55 AM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "First morning went better than I expected, 94 people in by noon. Noreen, send Tallyclock the notice now."
- 11:34 AM Noreen Pellegrino: Noreen emails Tallyclock written notice to cancel, four days after the date on the order form. [S11:2]

### Tue, Apr 6, 2027

- 9:10 AM Ansel Dray: Ansel Dray replies that notice arrived April 5, after the April 1 cutoff, so the plan renews May 1 for twelve months and the $6,917 invoice goes out April 24. [S11:2]
- 9:48 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Tallyclock says we missed it by four days and renewed us for twelve months. I should have sent the notice on the 1st and let Callum object afterwards. I'm so..."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Noreen, it was a decision and Callum made it with the risk written in front of him, so it isn't yours to carry. What helps now is that 94 people were working..."
- 5:35 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "I'll phone Ansel tomorrow. If I'm paying for the mistake I'd like to pay for two months, not twelve."

### Wed, Apr 7, 2027

- 3:50 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: Pradeep emails Odile at PayLane a test file built from March's data in the layout of Noreen's sample. She runs imports Tuesday to Thursday. `POST /t/{org}/projects/{project:main}/items/{item:paysign}/comments` "Test file for March went to Odile this afternoon. Her answer is the condition for the second payment, and I'll post it here as soon as I have it." [S11:9]
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Client billing report: first pass by project and month, billing rates in the Finance and manager views"

### Thu, Apr 8, 2027

- 9:05 AM Ansel Dray: Ansel emails the offer in writing: May and June month to month at $720 each, to be signed by April 20, then Larkfield's plan ends. [S11:2]
- 2:15 PM Odile Marchand: Odile runs the test import. PayLane rejects 98 of 106 rows: its own template pads employee IDs to six digits, and the sample file Noreen saved from Excel had them as 417 and 52. [S11:9]
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:paysign}/comments` "PayLane rejected the test: employee IDs must be six digits, 000417, and the sample I built from had lost its zeros on the way through Excel. That is my miss...."
- 5:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:paysign}`

### Mon, Apr 12, 2027

- 8:20 AM Noreen Pellegrino: `GET /me`
- 8:31 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:paysign}/comments` "No harm done. I never knew the IDs were padded because I only ever see them through Excel. I'm uploading the template from PayLane's own portal now, the real..."
- 8:40 AM Noreen Pellegrino: `POST /t/{org}/docs` "paylane-official-template.csv"
- 8:41 AM Noreen Pellegrino: `POST /t/{org}/docs/{doc:offtemp}/done?p={project:main}`
- 10:35 AM Desmond Achebe: `GET /me`
- 10:50 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "Went through the billing report for the Hood River bridge and the Boise apron. Proposal support hours show as billable and they shouldn't, and the apron reta..."
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Employee IDs padded to six digits from PayLane's own template, test file rebuilt. My miss, not billed"

### Tue, Apr 13, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billing report: non-billable codes split out, retainer rates shown, Desmond's two projects re-checked"
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 2: payroll file and client billing report, read by Lowell" [S11:10]
- 5:50 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:renew}/comments` "Ansel's offer is in my inbox: May and June month to month at $720 each, signed by the 20th, against $6,917 for the year. I'm taking it, and it ends on June 3..." [S11:2]

### Wed, Apr 14, 2027

- 8:05 AM Lowell Tran: `GET /me`
- 8:21 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel2}/comments` "The payroll file and its test are fine. The billing report's CSV export has a column called cost rate, which comes from pay. A project manager exporting thei..." [S11:10]
- 8:24 AM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel2}`
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rel2}/comments` "Taken out of the report, the CSV and the page behind it, and I added the check to my role-by-export test so it fails if the column ever comes back. Staging h..."
- 12:41 PM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel2}/comments` "Exported as a manager and as Finance. The column is gone for one and the file for Noreen has no rates at all. Approved."
- 12:43 PM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel2}`
- 2:30 PM Odile Marchand: Odile runs the rebuilt file: all 106 rows import and PayLane's totals match Noreen's March file to the cent. She writes back that it's accepted. [S11:9]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:paysign}`
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}`
- 3:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`

### Thu, Apr 15, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S11:9]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 3:40 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "I ran March through the tool myself this morning and it took 11 minutes. It's the first time in four years I haven't felt sick on the 30th."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 15: payroll file accepted by PayLane, everyone on the tool for ten days"

### Tue, Apr 20, 2027

- 9:05 AM Paloma Ibarra: `GET /me`
- 9:20 AM Paloma Ibarra: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "Writing the real rules down for you, because the workbook hides them in formulas. Four tiers by years of service, part-timers accrue on hours worked, 80 hour..." [S11:6]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leave accrual with four tiers, part-time proration, the carryover cap and the floating holiday"
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ch1}/comments` "Callum, this is the first change against your $7,500, and I'm asking before doing the work as you said. Without it, leave shows a simple balance that would b..."
- 6:15 PM Callum Reyes-Ainsley: `GET /t/{org}/projects/{project:main}/items/{item:ch1}/comments`
- 6:22 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:ch1}/comments` "If the old workbook is the only place those rules exist, then yes, get them out of Paloma's head and into the tool. $900 and a week is cheaper than her redoi..."
- 6:40 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:ch1}/approve-change`

### Thu, Apr 22, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t8}`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leave balances beside hours: accrued, taken and left, first rule"

### Fri, Apr 23, 2027

- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 1: four accrual tiers, part-time proration and the floating holiday"

### Sun, Apr 25, 2027

- 6:30 PM Reva Castellanos: On Sunday evening Reva opens the invitation Callum has been pressing her about, on her tablet after dinner. `GET /me`
- 6:52 PM Reva Castellanos: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "I've only now read Callum's rule that principals see everything. That means I would see every employee's pay and the other partners' draws, and I don't think..." [S11:8]

### Mon, Apr 26, 2027

- 8:48 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "Finance needs the individual rates to do payroll, but I agree with Reva about the partners. In four years not one of them has asked me for a salary."
- 6:10 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "Reva is right and I was wrong in February. Principals see project cost, hours and margin, never a named person's rate or salary. Pradeep, does that cost us a..."

### Tue, Apr 27, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "No. It narrows what I show, so it's no charge and no new date. I'll change the principal view to project totals, add Reva's case to the role tests, and Lowel..."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 1: carryover cap and the year-end roll, tested on Paloma's twelve sample people"

### Wed, Apr 28, 2027

- 9:20 AM Noreen Pellegrino: `GET /me`
- 9:34 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "Built April's file from the tool yesterday at 7:40 and it took 14 minutes. I recounted 20 people by hand and 19 match. One is short 1.5 hours: a crew member'..." [S11:3]
- 9:48 AM Desmond Achebe: `GET /me`
- 9:55 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "That's mine. One of the crew texted me a Friday he forgot and the tool let me add it, no warning that the week was locked. I'd have sent it to Noreen instead."
- 12:02 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "Rebuilt with the 1.5 hours and sent to PayLane at 11:52, three hours before the deadline. Counting the recount, April took me 5 hours 20 minutes. January too..." [S11:9]
- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "The lock bug is mine: it stopped people editing their own week after 5 pm on the 26th but not a manager editing someone else's. A locked week now refuses eve..."
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Locked weeks refuse managers too, with a message, and Finance can reopen. Part of the lock I priced, not billed"

### Thu, Apr 29, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhours}` [S11:2]
- 3:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t11}`

### Fri, Apr 30, 2027

- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer used and left for each client, hours or dollars, from the time already in the tool" [S11:7]

### Mon, May 3, 2027

- 10:40 AM Desmond Achebe: `GET /me`
- 10:52 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "The tool says the Boise apron retainer has $3,100 left and my sheet says $4,600. I've been giving the account manager the sheet number for weeks. Which one i..." [S11:7]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "The tool is right. Your sheet missed two March invoices for the apron, $1,500 together, and I matched the total against what Noreen billed. The other three c..."
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Views by role: Finance, principals as project totals only, managers, HR, everyone else, and the export tests"

### Tue, May 4, 2027

- 8:05 AM Desmond Achebe: `POST /t/{org}/projects/{project:main}/items/{item:r6}/comments` "Now the balance is right I'd like the 80 percent email. I opened the retainer page four times yesterday to see whether the Hood River one had passed it, and ..."
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An email to the account manager when a retainer passes 80 percent used"
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 3: leave rules, retainer used and left, and views by role"

### Wed, May 5, 2027

- 8:10 AM Lowell Tran: `GET /me`
- 8:50 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel3}/comments` "I went through every role against every export, including Reva's. The principal view shows project totals and no rate anywhere, and the leave rules match Pal..." [S11:10]
- 8:52 AM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel3}`
- 6:35 PM Reva Castellanos: `POST /t/{org}/projects/{project:main}/items/{item:t10}/comments` "Signed in as myself tonight. I see project cost, hours and margin and nothing about any person's pay. Thank you for changing it, and I'm sorry I was late to ..." [S11:8]
- 6:50 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/items/{item:ch3}/approve-change`

### Tue, May 11, 2027

- 3:35 PM Pradeep Tathineni: `GET /me`
- 3:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t8}`
- 3:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t9}`
- 3:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t10}`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 2: the 80 percent email to the account manager on each client's record"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release 4: the 80 percent retainer email" [S11:10]

### Wed, May 12, 2027

- 8:18 AM Lowell Tran: `GET /me`
- 8:40 AM Lowell Tran: `POST /t/{org}/projects/{project:main}/items/{item:rel4}/comments` "Approved. It sends only to the account manager named on the client record, never to a list, and the test went to me and not to Desmond. Ask me again if it ev..." [S11:10]
- 8:42 AM Lowell Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:rel4}`

### Mon, May 17, 2027

- 8:07 AM 1NEON: The weekly sweep finds the April invoice two days past its May 15 due date. `JOB overdue`

### Tue, May 18, 2027

- 8:30 AM Noreen Pellegrino: `GET /me`
- 8:41 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{invoice:prog}/comments` "Sorry about the reminder, it isn't forgotten. Accounts payable held it because there was no PO number on it, and anything over $2,500 needs one. I got LEG-22..."

### Mon, May 24, 2027

- 8:20 AM Noreen Pellegrino: `GET /me`
- 8:34 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:t12}/comments` "Timesheets locked on Friday and I built the May file at 7:40 this morning. 9 minutes, no spreadsheet, and the leave rows are right for the part-timers for th..." [S11:3]
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhours}` [S11:2]
- 5:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t12}`

### Wed, May 26, 2027

- 8:25 AM Lowell Tran: `GET /me`
- 9:10 AM Lowell Tran: Lowell and Pradeep restore last night's backup into a clean copy on a video call, Pradeep typing nothing and Lowell following the runbook draft. `POST /t/{org}/projects/{project:main}/items/{item:t13}/comments` "Restored last night's backup into an empty copy by following the draft runbook, 14 minutes. It stopped at one step: the sign-in redirect address has to be ty..." [S11:10]

### Thu, May 27, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Month-end, a new hire, a rate change, an unlocked week and a restore" [S11:10]
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance and HR walk through the month-end and the leave rules, 90 minutes. Managers on retainers and billing, 60"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The code, the hosting and the sign-in registration are Larkfield's, and Lowell holds the keys" [S11:10]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/docs` "time-tracker-runbook.pdf"
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Watching April and May payroll, the lock fix in production, questions from Noreen and Desmond"
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook written, restore test with Lowell, both training sessions"

### Tue, Jun 1, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Wed, Jun 2, 2027

- 8:35 AM Noreen Pellegrino: `GET /me`
- 8:52 AM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "I checked May's file, the retainer balances and Paloma's leave for twelve people against what I know, and all of it holds. I can close a month, change a rate..." [S11:5]
- 6:12 PM Callum Reyes-Ainsley: `GET /me`
- 6:21 PM Callum Reyes-Ainsley: `POST /t/{org}/projects/{project:main}/handover/accept` [S11:5]

### Fri, Jun 4, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes free through July 2, then by the hour when you ask"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Jun 17, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Jun 30, 2027

- 3:20 PM Noreen Pellegrino: `GET /me`
- 3:34 PM Noreen Pellegrino: `POST /t/{org}/projects/{project:main}/items/{item:msub}/comments` "Tallyclock confirmed this afternoon that our plan ended today. We paid $1,440 for May and June instead of $6,917 for the year. June's payroll took me 2 hours..." [S11:2]

### Thu, Jul 1, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:msub}` [S11:2]

### Tue, Jul 6, 2027

- 9:10 AM Paloma Ibarra: `GET /me`
- 9:24 AM Paloma Ibarra: `POST /t/{org}/projects/{project:main}/items` "New hires from the offer-letter sheet instead of one at a time" [S11:6]

### Wed, Jul 7, 2027

- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask2}/triage`

### Fri, Jul 9, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What I'd do the same and what I'd change"

### Tue, Jul 13, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
