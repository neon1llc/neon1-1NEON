# CSW-E01: Smoke test for the replayer (to be replaced)

Cedar Run Veterinary (18 staff, 2 sites), custom software, simple, core workflow, 2027-01-11 to 2027-02-18.

A short run through organization, invite, project, item, comment, and edit, to prove the replayer end to end before real cases are written.

Replay: 8 events, 8 calls; 8 native, 0 workaround, 0 gap, 0 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Mara Ellis, Office manager | admin | sponsor, decision_maker | Clinic hours; phone-first |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources


## Log

### Mon, Jan 11, 2027

- 9:00 AM Pradeep Tathineni: After the first call, Pradeep sets up the clinic's organization. `POST /orgs` "Cedar Run Veterinary"
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:40 PM Mara Ellis: Mara opens the invite on her phone between appointments. `GET /me`

### Tue, Jan 12, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects` "Follow-up board"
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which spreadsheet columns does the front desk use?"
- 4:15 PM Mara Ellis: `GET /t/{org}/projects/{project:main}`
- 4:18 PM Mara Ellis: `POST /t/{org}/projects/{project:main}/items/{item:columns}/comments` "Visit date, call status, and initials. The notes column is mostly empty, so we can drop it."

### Wed, Jan 13, 2027

- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:columns}`
