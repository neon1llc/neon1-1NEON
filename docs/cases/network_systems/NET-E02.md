# NET-E02: A law office writes down why its internet keeps dropping before spending a dollar

Oshiro Law Office (3 staff, 2 part-time law clerks, 8 computers, 1 suite), network systems, simple, core workflow, 2027-04-06 to 2027-06-18.

A Honolulu attorney's internet drops mid-motion and only unplugging a gray router fixes it. She signs up for a free account and keeps one shared page with her paralegal and receptionist: a log, a cable-company visit that misses its window, and a client's name on a screenshot. After seven weeks she buys a fixed-price assessment. A week of logging finds overloaded backups and a switch loop.

Replay: 150 events, 145 calls; 137 native, 0 workaround, 8 gap, 5 outside 1NEON; 3 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Kimberly Oshiro, Attorney and owner | admin | sponsor, decision_maker | In the office 8 to 5:30 Honolulu time, Monday to Friday; Mondays are paperwork days and Tuesday to Thursday mornings are often in court. Writes whole, careful sentences and wants things in writing. In jury trial May 10 to 21. |
| Daryl Matsumoto, Paralegal | editor | tech_contact | At his desk 7:30 to 4:00, Monday to Friday. The person who unplugs the gray box. Keeps a paper notebook, writes in times and short flat sentences. Out May 17 to 21 in Maui. |
| Pua Kahale, Legal assistant and receptionist | editor | stakeholder | Front desk 8 to 4:30, on the reception PC between calls. Warm and quick, writes from the client's side of the phone. Cousin of Nate. |
| Nate Villanueva, Part-time IT helper | outside 1NEON | records | Pua's cousin; installed the gray router last November. Works days at a shipyard, answers texts after his shift, and has never seen a router log. |
| Gerald Tamashiro, Building engineer | outside 1NEON | stakeholder | Controls the riser closet and the cable company's box on the fourth floor. Needs a day's notice, answers email in the afternoon, not on 1NEON. |
| Alana Medeiros, Business support representative, Islandwide Cable | outside 1NEON | stakeholder | Books the cable company's technicians and phones back in the afternoon; not on 1NEON. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. Says plainly what a limit is and what the ways around it cost. |

## Sources

- **S1** [Cowabunga Computers, case study](https://www.smartcows.com/blog/how-we-fixed-a-law-firms-network-that-kept-dropping-out/) (small)
  1. "That was a regular Tuesday for one Oahu law firm before they called us."
  2. "When the internet would randomly drop during the workday, the only fix was rebooting the firewall."
  3. "They even replaced the firewall entirely, hoping that would solve it. It didn't."
  4. "They couldn't tell if the drops happened once a week or five times a day."
  5. "Their equipment didn't keep detailed logs or offer any real monitoring."
  6. "The firm was running consumer-grade networking equipment, the kind you'd pick up at a big box store for your house."
  7. "The network closet itself was a tangle of cables plugged into old 10/100 switches."
  8. "new managed switches (which let us see exactly what's happening on each port)"
  9. "A reorganized network closet with clean cable runs, proper labeling, and a layout that makes future troubleshooting straightforward"
  10. "This firm runs about eight computers."

## Log

### Tue, Apr 6, 2027

- 11:58 AM Kimberly Oshiro: Tuesday, 10:41. The internet drops while Kimberly is uploading a motion due at noon. Daryl walks to the closet and cycles the gray box twice before it holds, at 10:58. The motion is filed at 11:52. [S1:1]
- 12:46 PM Kimberly Oshiro: Lunch at her desk. Kimberly searches for why a law office's internet keeps dropping in Honolulu and finds neon1's free account instead of another phone number. `POST /auth/signup` "Kimberly Oshiro" [S1:2]
- 12:51 PM Kimberly Oshiro: `GET /me`
- 1:24 PM Kimberly Oshiro: `POST /t/{org}/projects` "Why the office internet keeps dropping" [S1:2]
- 1:58 PM Kimberly Oshiro: She writes the read-me while the morning is still in her head, so Daryl and Pua can read it before they add anything. `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated. [S1:2]
- 2:21 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "Tuesday April 6: out 10:41 to 10:58, motion filed at 11:52" [S1:2]
- 2:36 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "The gray router that Nate put in last November" [S1:3]
- 2:52 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "How often does it really go out?" [S1:4]
- 3:15 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "A court filing misses its deadline because the internet is down"
- 4:48 PM Pradeep Tathineni: Pradeep reads the new sign-up after his own day and answers in the chat hours a free account gets, about 10:50 at night his time. `POST /t/{org}/chat` "Hi Kimberly, Pradeep at neon1. The account is free and stays free: three people, 50 items in a project, 10 files. Your Tuesday item is the clearest thing on ..."

### Wed, Apr 7, 2027

- 8:11 AM Kimberly Oshiro: Wednesday morning, before her first call. She opens the account to see whether anyone answered. `GET /me`
- 8:14 AM Kimberly Oshiro: `GET /t/{org}/chat`
- 8:26 AM Kimberly Oshiro: `POST /t/{org}/members/invite`
- 8:34 AM Kimberly Oshiro: `POST /t/{org}/docs` "islandwide-bill-march.pdf"
- 8:34 AM Kimberly Oshiro: `POST /t/{org}/docs/{doc:bill}/done?p={project:net}`
- 9:04 AM Daryl Matsumoto: Daryl opens the invitation on his desktop a few minutes after his 7:30 start, with a coffee and the day's calendar. `GET /me`
- 9:09 AM Daryl Matsumoto: `GET /t/{org}/projects/{project:net}`
- 9:17 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:apr6}/comments` "Out 10:41, back 10:58. I unplugged the gray box at 10:47 and had to do it a second time at 10:52. When I looked, the second switch was flickering much faster..." [S1:2]
- 9:45 AM Kimberly Oshiro: Kimberly gives Daryl the log to keep. She types the date she means as a month out and gets the month wrong. `POST /t/{org}/projects/{project:net}/items` "Write down every drop: time out, time back, and what fixed it"
- 9:58 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:logtask}/comments` "This says April 13, which is next Tuesday. Do you want the log finished then, or kept going for a month? A week is not going to show anything."
- 10:31 AM Kimberly Oshiro: She meant May 13. She fixes it between a client call and a deposition outline. `PATCH /t/{org}/projects/{project:net}/items/{item:logtask}`
- 11:06 AM Pua Kahale: Pua checks her email at the front desk after the lunch rush and opens the invitation on the reception PC. `GET /me`
- 11:12 AM Pua Kahale: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Hi! I can only tell you how it looks from the front desk. The phones go quiet at the same time the web does, so it is not just the computers. I will write do..."

### Thu, Apr 8, 2027

- 8:47 AM Daryl Matsumoto: Daryl gets to the closet before the 8 o'clock phones and photographs the gray box, front and back, with his phone. `POST /t/{org}/docs` "gray-router-label.jpg" [S1:6]
- 8:48 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:routerpic}/done?p={project:net}`
- 8:52 AM Daryl Matsumoto: `POST /t/{org}/docs` "closet-before-1.jpg" [S1:7]
- 8:52 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:closet1}/done?p={project:net}`
- 8:53 AM Daryl Matsumoto: `POST /t/{org}/docs` "closet-before-2.jpg" [S1:7]
- 8:53 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:closet2}/done?p={project:net}`
- 9:20 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items` "Two small switches in the closet, both stamped 10/100" [S1:7]
- 9:34 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:router}/comments` "The label says Dual Band and nothing else useful. Pua says Nate paid about $119 for it at the electronics store. The only person with the login is Nate, and ..." [S1:6]

### Fri, Apr 9, 2027

- 10:08 AM Daryl Matsumoto: Friday, ten in the morning, between the mail run and an exhibit list. He copies his notebook onto the page. `GET /me`
- 10:19 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated. [S1:5]
- 10:36 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items` "Eight computers and who sits at each" [S1:10]

### Mon, Apr 12, 2027

- 8:09 AM Pua Kahale: Monday, the phones are quiet before nine. Pua draws the suite from memory and then scans the building's own floor plan instead. `GET /me`
- 8:15 AM Pua Kahale: `POST /t/{org}/docs` "suite-412-floorplan.pdf"
- 8:16 AM Pua Kahale: `POST /t/{org}/docs/{doc:plan}/done?p={project:net}`
- 8:33 AM Pua Kahale: `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated.
- 9:10 AM Pua Kahale: `POST /t/{org}/projects/{project:net}/items` "Five desk phones that ride on the same internet line"
- 12:05 PM Kimberly Oshiro: Monday is her paperwork day: no hearings, the door closed, a legal pad for the afternoon's calls. `GET /me`
- 12:09 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:phones}/comments` "Pua, thank you for writing this down. I had not understood that clients were reaching voicemail, not just failing to load a page, and I would like to know ho..."
- 12:31 PM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "Ask Nate exactly what he changed in November" [S1:3]

### Tue, Apr 13, 2027

- 3:05 PM Daryl Matsumoto: Tuesday afternoon he finally writes up the day: two drops, the second one while a client was in the conference room. `POST /t/{org}/projects/{project:net}/items` "Tuesday April 13: out 10:37 to 10:44, and again 2:12 to 2:30" [S1:2]

### Wed, Apr 14, 2027

- 7:58 AM Kimberly Oshiro: Wednesday, 7:58. She reads Daryl's incident on her phone in the parking structure before the elevator. `GET /me`
- 8:04 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:apr13}/comments` "Two in one day, and one of them while a client was signing documents in our conference room. I do not want to hear that again from the client's side of the t..."
- 8:20 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "Open a ticket with Islandwide and book a technician"
- 9:12 AM Pua Kahale: `POST /t/{org}/projects/{project:net}/items/{item:ticket}/comments` "Done. Their business line took 25 minutes to answer. Alana opened a ticket and the technician is booked for tomorrow, 8 to 12. Someone has to be here to let ..."
- 9:40 AM Kimberly Oshiro: Kimberly remembers that the closet is not entirely theirs: the riser cable and the cable company's box belong to the building. `POST /t/{org}/projects/{project:net}/items` "Building engineer's OK to open the riser closet down the hall"

### Thu, Apr 15, 2027

- 9:18 AM Gerald Tamashiro: Gerald answers Kimberly's email from the lobby desk: yes to one person with the technician, any day this month, and no one with a drill or a ladder in the riser closet.
- 11:02 AM Kimberly Oshiro: `PATCH /t/{org}/projects/{project:net}/items/{item:riser}` "The Islandwide demarcation box is in a locked riser closet that the building controls, not inside our suite. Gerald Tamashiro said yes by email on April 15: ..."
- 1:10 PM Alana Medeiros: Alana phones Pua back at 1:10 with the new window. The technician went to the building desk, found no one expecting him at the riser closet, and logged a no-access without calling the suite.
- 1:40 PM Pua Kahale: Thursday: Daryl waits at the closet until noon. Nobody from Islandwide comes or calls. At 12:30 Pua phones Alana, who says the ticket shows the visit as a no-access. `POST /t/{org}/projects/{project:net}/items/{item:ticket}/comments` "No one came. Alana says the technician marked it as no access, but Daryl was standing right there with the door open. She moved us to Tuesday April 20, betwe..."

### Fri, Apr 16, 2027

- 3:05 PM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Adding Friday: out 2:40 to 2:51 pm. That makes six I have written down since April 5, and I know I missed at least one while I was at lunch." [S1:2]

### Sun, Apr 18, 2027

- 7:52 PM Nate Villanueva: Nate texts Kimberly back on Sunday evening after his shift: same kind of router as the first, Wi-Fi name and password changed, nothing else touched, and he has never opened a log. [S1:3]

### Mon, Apr 19, 2027

- 12:14 PM Kimberly Oshiro: Nate answered her text on Sunday night after his shift: he bought the same model as the first one and changed only the wireless name. `POST /t/{org}/projects/{project:net}/items/{item:asknate}/comments` "Nate wrote back last night. He bought the same kind of router the first one was, set up the Wi-Fi name and password, and left everything else as it came out ..." [S1:3]
- 12:20 PM Kimberly Oshiro: `PATCH /t/{org}/projects/{project:net}/items/{item:asknate}`

### Tue, Apr 20, 2027

- 3:31 PM Daryl Matsumoto: Tuesday, 3:31. The technician got to the riser closet at 1:20, spent 40 minutes there and at the modem, and left a sheet with signal numbers. Daryl signs in at the end of his day to write it up. `GET /me`
- 3:44 PM Daryl Matsumoto: `POST /t/{org}/docs` "modem-signal-levels.png"
- 3:45 PM Daryl Matsumoto: `POST /t/{org}/docs/{doc:modem}/done?p={project:net}`
- 3:52 PM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:ticket}/comments` "He says the line is clean: power and signal levels are inside the range on both channels, no errors in his counters. He plugged his own laptop straight into ..."
- 3:58 PM Daryl Matsumoto: `PATCH /t/{org}/projects/{project:net}/items/{item:ticket}`

### Thu, Apr 22, 2027

- 8:42 AM Daryl Matsumoto: Thursday, just after 8:15 and before anyone else is in. It goes out for seven minutes while he is the only person using it. `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Thursday 8:15 to 8:22 am, and I was the only one in the office. So it is not about how many people are using it, or at least not only that." [S1:4]

### Fri, Apr 23, 2027

- 11:36 AM Daryl Matsumoto: `POST /t/{org}/docs` "outage-log-through-apr23.xlsx"
- 11:37 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:log1}/done?p={project:net}`

### Mon, Apr 26, 2027

- 2:15 PM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Monday 2:05 to 2:17 pm. Same pattern as before: every light on, nothing loads, ten seconds unplugged and it comes back."

### Wed, Apr 28, 2027

- 8:52 PM Kimberly Oshiro: Wednesday evening, after the court's 5:00 cutoff, at the kitchen table. She wants it on the page while it is fresh. `POST /t/{org}/projects/{project:net}/items` "Wednesday April 28: reply brief upload froze at 4:47, filed at 4:58" [S1:2]
- 8:58 PM Kimberly Oshiro: She attaches the screen as it looked when the page froze, without looking closely at what else is on it. `POST /t/{org}/docs` "efiling-frozen-screen.png"
- 8:58 PM Kimberly Oshiro: `POST /t/{org}/docs/{doc:efile}/done?p={project:net}`

### Thu, Apr 29, 2027

- 7:46 AM Daryl Matsumoto: Thursday morning. Daryl opens the screenshot to see what the page said and finds a client's full name and case number across the top. `GET /me`
- 7:52 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:apr28}/comments` "The screenshot you attached shows the client's name and case number at the top of the e-filing window. That should not be sitting in a shared project, even a..."
- 8:31 AM Kimberly Oshiro: Kimberly reads Daryl's comment between her 8:30 call and a hearing. She takes the file down herself before anyone else opens it. `DELETE /t/{org}/docs/{doc:efile}?p={project:net}`
- 8:35 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:apr28}/comments` "Thank you, Daryl. You are right. It is deleted, and from now on any screenshot of the court's site gets cropped before it goes anywhere near this page."
- 9:24 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated. [S1:2]

### Mon, May 3, 2027

- 11:20 AM Daryl Matsumoto: Monday's drop was the longest in a month. Daryl walks back from the closet at 11:15 and writes it down while the coffee goes cold. `GET /me`
- 11:25 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Monday 10:52 to 11:03 am. Eleven minutes, the longest since April 6. I held the plug out for thirty seconds this time and it still took two tries."
- 12:12 PM Kimberly Oshiro: Monday paperwork day. Kimberly wants to know whether the other two are really reading the page before she asks them to write on it every day. `GET /t/{org}/activity`
- 12:20 PM Kimberly Oshiro: `POST /t/{org}/chat` "Is there any way for me to see whether Pua and Daryl have opened the page, and not just added to it? Pua says she reads it and I believe her, but I am about ..."
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/chat` "Not today. The page shows who is on it right now and who last wrote in it, but it doesn't keep a list of who opened it. I would rather say that than guess fo..."

### Tue, May 4, 2027

- 3:35 PM Pua Kahale: Tuesday, 3:35. The Zoom mediation with the Fujimoto family dropped at 2:41 and took the main line with it. Pua writes it up as soon as the mediator's office stops emailing. `POST /t/{org}/projects/{project:net}/items/{item:phones}/comments` "Kimberly was in the video mediation with the Fujimoto family when it went out at 2:41, and I could hear her through the door. Eight minutes. The mediator's o..."

### Thu, May 6, 2027

- 9:30 AM Daryl Matsumoto: `GET /me`
- 9:41 AM Daryl Matsumoto: He lines up the notebook and counts it for the first time, because Kimberly keeps asking whether it is five times a week or fifteen. `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated. [S1:4]
- 9:58 AM Daryl Matsumoto: `POST /t/{org}/docs` "outage-log-through-may5.xlsx"
- 9:58 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:log2}/done?p={project:net}`
- 11:02 AM Pua Kahale: Pua logs into the phone company's portal and exports the voicemail list for the main number between April 6 and May 5, then marks the ones that came in during a drop. `GET /me`
- 11:11 AM Pua Kahale: `POST /t/{org}/docs` "voicemails-during-outages-apr6-may5.csv"
- 11:11 AM Pua Kahale: `POST /t/{org}/docs/{doc:vm}/done?p={project:net}`
- 11:19 AM Pua Kahale: `POST /t/{org}/projects/{project:net}/items/{item:phones}/comments` "14 voicemails came in during a drop between April 6 and May 5. I called back all of them, and six of those people said they had already tried twice. One new ..."

### Fri, May 7, 2027

- 7:18 AM Daryl Matsumoto: Friday before he leaves for Maui. He stands on a chair in the closet with the door open and photographs the switch ports one by one. `POST /t/{org}/docs` "closet-switch-ports.jpg" [S1:7]
- 7:19 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:ports}/done?p={project:net}`
- 7:34 AM Daryl Matsumoto: `PATCH /t/{org}/projects/{project:net}/items/{item:switches}` "One has eight ports and one has sixteen. The eight-port one connects the sixteen-port one to the gray box, and a yellow cable I cannot account for runs from ..." [S1:7]
- 7:41 AM Daryl Matsumoto: `POST /t/{org}/events` "Daryl out: Maui with family"
- 10:10 AM Kimberly Oshiro: Friday before the trial. She pushes the last of her briefs out and blocks two weeks on the calendar. `POST /t/{org}/events` "Kimberly in jury trial, Circuit Court"

### Fri, May 14, 2027

- 11:05 AM 1NEON: Seven days with nobody changing anything: Kimberly is in trial, Daryl is packing for Maui. The first check-in email goes to all three people on the account. `JOB quiet`

### Fri, May 21, 2027

- 11:05 AM 1NEON: Fourteen quiet days. The second check-in goes out. The trial verdict came in Thursday night and Kimberly is asleep on the couch. `JOB quiet`

### Mon, May 24, 2027

- 7:29 AM Kimberly Oshiro: Monday after the trial. She has two weeks of mail and two emails from neon1 about the account being deleted if nothing changes. `GET /me`
- 7:36 AM Kimberly Oshiro: `GET /t/{org}/chat`
- 7:47 AM Daryl Matsumoto: Back from Maui with a sunburn. Pua tells him the box went out twice while he was gone and she restarted it both times. `GET /me` [S1:4]
- 7:55 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Pua says it went out Wednesday May 19 around 10:45 and Friday May 21 around 2:10, and she restarted the box both times. Nobody wrote it down, so those times ..."
- 8:05 AM Kimberly Oshiro: With the trial over she sits down with everything on the page and writes where it stands. `POST /t/{org}/projects/{project:net}/pages/main/sync` "Why the internet at our office keeps dropping Several times a week the internet in Suite 412 stops in the middle of the workday. The only thing that brings i..." **(gap)** not recorded: page.updated.
- 8:27 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items` "May 24: 13 drops in seven weeks, the cable company cleared, and no log anywhere"
- 8:52 AM Kimberly Oshiro: She wants her list of June filing deadlines on the page to show how tight the risk is. The account refuses the file. `POST /t/{org}/docs` "filing-deadlines-june.pdf" **(gap)** expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tech, and we'll make room once we're working together..
- 9:01 AM Kimberly Oshiro: `POST /t/{org}/chat` "It would not let me attach my June filing deadlines, something about ten files. More to the point: the cable company says it is not the line, Nate says his b..."
- 9:14 AM Kimberly Oshiro: `GET /t/{org}/projects/{project:net}`
- 9:21 AM Kimberly Oshiro: She presses the button on Home that asks neon1 for an assessment. It sends half an hour after her last change. `PUT /t/{org}/requests/assessment`
- 9:58 AM 1NEON: Thirty minutes pass with no edit, so the request goes to neon1. `JOB requests`
- 2:20 PM Pradeep Tathineni: Pradeep reads the assessment request Monday evening his time, then the page, both logs and the closet photos. `POST /t/{org}/chat` "I've read the page, Daryl's two logs and the closet photos. The assessment is paid work, but small enough to price as one fixed number, and I'd rather not gu..."

### Tue, May 25, 2027

- 7:40 AM Kimberly Oshiro: `GET /me`
- 7:52 AM Kimberly Oshiro: `POST /t/{org}/chat` "The modem is in our suite closet, next to the gray box. What is in the riser closet is the building's, and Gerald has said he will not let anyone touch it. D..."
- 3:20 PM Pradeep Tathineni: Tuesday evening his time. He promotes the account so there is somewhere to put a price, and so that Daryl's photos stop counting against ten files. `POST /prospects/{org}/promote`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "A: a week of logging on the real network, and a written plan" [S1:5]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "B: replace the gray box with a business router now, without the data" [S1:3]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/proposals`

### Wed, May 26, 2027

- 8:41 AM Kimberly Oshiro: `GET /me`
- 8:52 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:optb}/comments` "If B is the cheaper one, why are you not recommending it? I am asking as someone who will be asked by her bookkeeper why I paid $540 to be told what is wrong."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items/{item:optb}/comments` "Nate's box is the same kind of router the first one was, and the first one failed the same way. A new router that fails the same way costs you $450 and a sec..." [S1:6]

### Thu, May 27, 2027

- 9:02 AM Kimberly Oshiro: Thursday, 9:02. Kimberly signs the agreement at her desk between a client call and the 10 o'clock. `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:21 AM Kimberly Oshiro: `POST /t/{org}/agreement/sign`
- 9:30 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:opta}/approve`
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/move`
- 12:27 PM Pradeep Tathineni: The logger is a small fanless box with a power brick and two patch cables. Pradeep boxes it with a return label and sends it priority to Honolulu from the post office. `POST /t/{org}/projects/{project:net}/items` "Logger box on its way to Daryl, plug it in at the closet on Tuesday June 1"

### Fri, May 28, 2027

- 12:44 PM Daryl Matsumoto: Friday afternoon. The box arrives with the afternoon mail and Pua signs for it. `GET /me`
- 12:51 PM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:ship}/comments` "It came at 12:40 today, undamaged, and Pua put it in the closet on the shelf. I will not touch the cables. Monday is Memorial Day so I am planning for Tuesda..."

### Tue, Jun 1, 2027

- 7:48 AM Daryl Matsumoto: Tuesday, 7:48, the suite is empty and the hall lights are still on their early timer. He signs in on his phone and props the closet door open for the call. `GET /me`
- 8:00 AM Pradeep Tathineni: The video call runs 40 minutes. Daryl points his phone at the closet while Pradeep names each cable and asks him to read the labels on both switches and the ends of the yellow cable. [S1:7]
- 8:34 AM Daryl Matsumoto: `POST /t/{org}/docs` "yellow-cable-both-ends.jpg" [S1:9]
- 8:34 AM Daryl Matsumoto: `POST /t/{org}/docs/{doc:yellow}/done?p={project:net}`
- 8:41 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:ship}/comments` "Logger is in and its light is green. The yellow cable goes from the little switch to the big one, and so does the gray one. Pradeep says leave both exactly a..."
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "Page, logs and photos read; option and fixed price written; video call with Daryl at the closet"

### Wed, Jun 2, 2027

- 10:55 AM Daryl Matsumoto: Wednesday. The morning drop comes at 10:31 and Daryl does what the plan told him: nothing, and a note of the time. `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Wed Jun 2, 10:31 to 10:39 am. I did not touch the box this time, just wrote the time down, and it came back by itself eight minutes later. First time I have ..." [S1:2]

### Tue, Jun 8, 2027

- 7:55 AM Daryl Matsumoto: Tuesday morning, a week after the logger went in. Daryl catches up the log with Monday's drop, which came before any backup would have started. `GET /me`
- 8:04 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:often}/comments` "Monday Jun 7, 9:12 to 9:19 am, and nothing was scheduled that I know of. That is a different one from the 10:30 and 2:00 ones, and it came back while I was w..."
- 11:36 AM Pradeep Tathineni: Pradeep has the box's data in front of him Tuesday evening his time: six workdays of pings, DNS timings and broadcast counts every five seconds. `POST /t/{org}/projects/{project:net}/items` "June 8: what the logger recorded in six workdays" [S1:5]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "Move the backup start times to 6:30 pm, then pull the yellow cable" [S1:6]
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "Six days of logger data read, episodes matched to the backup schedule, the broadcast storm traced to the second cable"

### Wed, Jun 9, 2027

- 8:20 AM Daryl Matsumoto: Wednesday, 8:20. Eight machines, the backup agent on each, and a chair that keeps rolling away from the closet. `GET /me`
- 9:46 AM Daryl Matsumoto: `POST /t/{org}/projects/{project:net}/items/{item:fixnow}/comments` "All eight are on 6:30 pm now. I pulled the yellow cable at 9:41 after photographing both ends. The conference room Wi-Fi blinked once and has been fine since..."
- 9:48 AM Daryl Matsumoto: `PATCH /t/{org}/projects/{project:net}/items/{item:fixnow}`

### Thu, Jun 10, 2027

- 9:26 AM Pradeep Tathineni: Thursday his afternoon. The plan is written: what the fix would be, in order, and what each part costs, for a different job Kimberly may or may not buy. `POST /t/{org}/docs` "network-assessment-and-plan.pdf" [S1:8]
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plan2}/done?p={project:net}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "The assessment and the plan: cause, two interim changes, and the fix priced in three parts" [S1:9]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/items` "Written plan: cause, interim changes, parts list and installer estimate for the closet rebuild"
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:net}/items/{item:handover}`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/handover`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/invoices`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/invoices/{bill:final}/issue`

### Mon, Jun 14, 2027

- 7:44 AM Kimberly Oshiro: Monday after the holiday weekend. She opens the plan on the big monitor and prints the last page for the file. `GET /me`
- 8:07 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:handover}/comments` "I have read it twice. I understand the cause and I am relieved it was not the building. I will not decide on the $3,600 to $4,400 until the first week of Jul..."
- 8:21 AM Kimberly Oshiro: `POST /t/{org}/projects/{project:net}/items/{item:handover}/accept`

### Thu, Jun 17, 2027

- 11:35 AM Pradeep Tathineni: Thursday. The bookkeeper mailed a check Monday and it reached the post office box Thursday morning. `POST /t/{org}/projects/{project:net}/invoices/{bill:final}/payments`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:net}/move`
