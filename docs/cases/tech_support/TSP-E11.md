# TSP-E11: A printer quick fix grows into a print server replacement

Juniper Ridge Dental (11 staff, 1 office), tech support, simple, core workflow, 2027-03-01 to 2027-03-26.

A dental office asks for a printer fix. Pradeep quotes a capped quick fix and the office manager signs it. Four hours in, the real fault is a failing, unsupported print server. Instead of a new project, Pradeep grows the quick fix into a project in place, revises the quote's terms to a replacement, and the office manager approves revision 2. The hours already logged count toward the new terms, and one handover closes it.

Replay: 32 events, 30 calls. 30 native, 0 workaround, 0 gap, 2 outside 1NEON. 0 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Whitlock, Office Manager | admin | sponsor, decision_maker | In the office 7:30 to 4:30, signs on the front-desk PC between patients |
| Lee Arroyo, Front Desk Lead | editor | tech_contact | Front desk 8 to 5, writes short |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources


## Log

### Mon, Mar 1, 2027

- 8:10 AM Lee Arroyo: Lee emails neon1: the front desk printer stopped printing from the two operatories over the weekend.
- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:05 AM Pradeep Tathineni: `POST /orgs` "Juniper Ridge Dental"
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects` "Front desk printer won't print from the operatories"
- 9:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:20 AM Lee Arroyo: `GET /me`
- 10:24 AM Lee Arroyo: `POST /t/{org}/projects/{project:main}/items` "Operatory 1 and 2 can't print to the front desk printer"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/quote` "Get the operatories printing again"

### Tue, Mar 2, 2027

- 7:05 AM Dana Whitlock: `GET /me`
- 7:07 AM Dana Whitlock: `GET /t/{org}/agreement`
- 7:15 AM Dana Whitlock: `POST /t/{org}/agreement/sign`
- 7:18 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:fix}/approve`

### Wed, Mar 3, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Printer driver reinstalled on both operatories; jobs still die in the print server queue"

### Thu, Mar 4, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Print server logs: the disk is failing, and Windows Server 2012 is out of support"
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Four of the five hours are used. The printer is fine; the old print server's disk is failing and its Windows is past support. A fix inside this quote would o..."
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/grow`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replace the print server (revised)"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Mar 5, 2027

- 7:02 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}`
- 7:06 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:server}/comments` "Does the 16 to 24 include the four hours you already did, or is that on top?"
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:server}/comments` "Included. The same hours count toward the new terms, so the most this can come to is 24 hours, $3,360."
- 8:41 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:server}/approve`

### Mon, Mar 8, 2027

- 8:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Set up direct printing and retire the old print server"

### Tue, Mar 9, 2027

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "New print setup built and tested after hours"

### Thu, Mar 11, 2027

- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Operatories and front desk moved over; old server shut down"

### Mon, Mar 15, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A week of watching the queues; one tray setting fixed"
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:swap}`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:handover}`

### Tue, Mar 16, 2027

- 8:30 AM Lee Arroyo: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "Both operatories printed all morning. No vanished jobs."
- 9:02 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/handover/accept`
- 9:30 AM Pradeep Tathineni: The final invoice drafts at 20 hours: the 4 under the quote and 16 under the revised terms, inside the 24-hour cap.
