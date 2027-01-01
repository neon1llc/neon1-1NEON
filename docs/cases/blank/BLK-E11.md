# BLK-E11: A trailer pre-trip checklist runs as a Quick list on a free account

Lakeside Rental Co (2 staff, 6 rental trailers), blank, simple, quick_list workflow, 2027-03-01 to 2027-03-03.

A small trailer rental owner signs up for a free account to keep one checklist: what to check before a trailer leaves the lot. She makes it a Quick list, so there are no phases or approvals to read around, adds six checks, ticks them off, and moves the list to Done.

Replay: 17 events, 17 calls. 17 native, 0 workaround, 0 gap, 0 outside 1NEON. 0 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Maria Ortega, Owner | admin | sponsor, decision_maker | Phone at the lot, one hand free. Wants one list and nothing else. |
| Pradeep Tathineni, Engineer | super | lead_engineer |  |

## Sources


## Log

### Mon, Mar 1, 2027

- 8:02 AM Maria Ortega: Maria has the same six checks on a sticky note and wants them where both drivers can tick them off. `POST /auth/signup` "Maria Ortega"
- 8:05 AM Maria Ortega: `GET /me`
- 8:09 AM Maria Ortega: She picks Quick list: one list, then Done. `POST /t/{org}/projects` "Before a trailer leaves the lot"
- 8:14 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Tires: pressure and tread"
- 8:16 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Lights: brake, turn, running"
- 8:18 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Safety chains and coupler latch"
- 8:20 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Brakes and breakaway cable"
- 8:22 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Deck and ramps clear and sound"
- 8:24 AM Maria Ortega: `POST /t/{org}/projects/{project:list}/items` "Photo of the trailer to the customer"
- 9:02 AM Maria Ortega: The list opens on Work with the tasks; the phase bar shows only To do and Done. `GET /t/{org}/projects/{project:list}`

### Tue, Mar 2, 2027

- 2:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c0}`
- 3:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c1}`
- 6:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c2}`
- 7:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c3}`
- 8:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c4}`
- 9:10 AM Maria Ortega: `PATCH /t/{org}/projects/{project:list}/items/{item:c5}`

### Wed, Mar 3, 2027

- 3:00 AM Maria Ortega: Every check is ticked, so she moves the list to Done. No approved option and no reason are asked for. `POST /t/{org}/projects/{project:list}/move`
