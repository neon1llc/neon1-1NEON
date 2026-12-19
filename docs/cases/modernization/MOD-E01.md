# MOD-E01: A locked rack for the yard office and a slow fuel ledger

Shale Brook Excavating (14 staff, one yard), modernization, simple, core workflow, 2027-01-04 to 2027-02-12.

Shale Brook wanted the switch off an open shelf before winter deliveries picked up. A single visit put the office on a protected rack. Fuel entries still stalled over the tunnel. A separate remote test traced the delay to one workstation setting. Dispatch kept its cloud connection and took over the port map.

Replay: 81 events, 81 calls; 64 native, 0 workaround, 17 gap, 0 outside 1NEON; 5 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Jo Dunley, Owner and dispatcher | admin | decision_maker | Phone in the yard, desktop for bills. Brief replies once trucks leave at eight. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern weekdays, laptop on site. Reports test conditions before changing settings. |

## Sources

- **S1** [Mass IT Pro Solution, case study](https://massitpro.com/project/excavation-company-network-infrastructure-upgrade/) (small)
  1. "open wall shelf"
  2. "traced and tested RJ45 cabling"
  3. "24-port TP-Link Omada switch"
  4. "UPS power protection"
  5. "isolated SMB Multichannel"
  6. "application performance returned to normal"

## Log

### Mon, Jan 4, 2027

- 8:41 AM Pradeep Tathineni: `GET /me`
- 8:43 AM Pradeep Tathineni: `POST /orgs` "Shale Brook Excavating"
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:08 AM Jo Dunley: `GET /me`
- 9:09 AM Jo Dunley: `GET /t/{org}/projects`
- 9:14 AM Jo Dunley: `POST /t/{org}/projects` "Yard office rack" [S1:1]
- 9:17 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items` "Move the shelf gear into our new cabinet this week" [S1:1]
- 9:20 AM Jo Dunley: `POST /t/{org}/docs` "before.json" [S1:1]
- 9:20 AM Jo Dunley: `PUT /dev-files/t%2F{org}%2F{p:yard}%2F{d:before}%2Fbefore.json` [S1:1]
- 9:20 AM Jo Dunley: `POST /t/{org}/docs/{d:before}/done?p={p:yard}`
- 9:37 AM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}` **(gap)** not recorded: project.viewed.
- 9:38 AM Pradeep Tathineni: `GET /t/{org}/docs/{d:before}/download?p={p:yard}`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items/{i:move}/triage`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Will the 24-port switch fit with the door shut?" [S1:3]
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items/{i:depth}/comments` "Measure from the front rail back to the wall. Leave room for the power plug."

### Tue, Jan 5, 2027

- 8:53 AM Jo Dunley: Jo borrows a tape from the shop foreman. `GET /me`
- 8:54 AM Jo Dunley: `GET /t/{org}/projects/{p:yard}/items/{i:depth}/comments`
- 8:56 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:depth}/comments` "Sixteen inches clear. Switch is nine deep. Cabinet's bolted up." [S1:3]
- 8:58 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:move}/comments` "Friday between 9 and noon works. Need load slips by lunch."
- 10:19 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}/items/{i:depth}/comments` **(gap)** not recorded: item.viewed.
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{p:yard}/items/{i:depth}`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Trace and label the existing drops only" [S1:2]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Trace the drops and move dispatch to the protected rack" [S1:4]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/proposals`

### Wed, Jan 6, 2027

- 9:47 AM Jo Dunley: `GET /me`
- 9:48 AM Jo Dunley: `GET /t/{org}/projects/{p:yard}`
- 9:50 AM Jo Dunley: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:06 AM Jo Dunley: `POST /t/{org}/agreement/sign`
- 10:08 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:rack}/approve`

### Thu, Jan 7, 2027

- 2:28 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 2:29 PM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}` **(gap)** not recorded: project.viewed.
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/move`
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Trace six copper drops and switch dispatch over" [S1:2]
- 2:37 PM Pradeep Tathineni: The calendar landed one Friday late. `PATCH /t/{org}/projects/{p:yard}/items/{i:trace}`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Printer may lose its address"

### Fri, Jan 8, 2027

- 9:02 AM Pradeep Tathineni: The last salt truck clears the scale. `GET /me` **(gap)** not recorded: member.signedin.
- 9:03 AM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}/items/{i:trace}/comments` **(gap)** not recorded: item.viewed.
- 9:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{p:yard}/items/{i:trace}` [S1:2]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items/{i:trace}/comments` "Six runs pass. The jack marked Scale goes to the break room. I've corrected both ends." [S1:2]
- 10:29 AM Pradeep Tathineni: Pradeep moves the firewall and modem beside the new 24-port switch and locks the rack. `PATCH /t/{org}/projects/{p:yard}/items/{i:trace}` [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Battery self-test passed with the network gear connected" [S1:4]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/move`
- 10:41 AM Jo Dunley: `GET /me`
- 10:42 AM Jo Dunley: `GET /t/{org}/projects/{p:yard}/items/{i:print}/comments`
- 10:45 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:print}/comments` "Got both slips. Cloud tickets open too."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{p:yard}/items/{i:print}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/docs` "rack.json" [S1:4]
- 10:58 AM Pradeep Tathineni: `PUT /dev-files/t%2F{org}%2F{p:yard}%2F{d:map}%2Frack.json` [S1:2]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/docs/{d:map}/done?p={p:yard}`

### Mon, Jan 11, 2027

- 9:26 AM Jo Dunley: Jo posts Friday's fuel figures after the weekend plow shift. `GET /me`
- 9:27 AM Jo Dunley: `GET /t/{org}/projects/{p:yard}`
- 9:30 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items` "Use the remote hour on fuel entry"
- 9:32 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:fuel}/approve-change`
- 10:17 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}/items/{i:fuel}/comments` **(gap)** not recorded: item.viewed.
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items/{i:fuel}/comments` "Only East uses SMB Multichannel. I'll compare the same ticket with that setting off and put it back if nothing changes." [S1:5]
- 10:53 AM Pradeep Tathineni: Re-enabling the second channel brings back the delay. Jo agrees to leave it off on East. `POST /t/{org}/projects/{p:yard}/items` "Replay one ticket after restart with VPN connected" [S1:5]
- 10:56 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:fuel}/comments` "Back to normal here. Still in the cloud folder." [S1:6]
- 10:59 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{p:yard}/items/{i:fuel}` [S1:6]
- 11:01 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{p:yard}/items/{i:move}`
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/move`
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Locate the scale jack and repeat the fuel check"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/handover`

### Tue, Jan 12, 2027

- 8:39 AM Jo Dunley: `GET /me`
- 8:40 AM Jo Dunley: `GET /t/{org}/docs/{d:map}/download?p={p:yard}`
- 8:47 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:key}/accept` [S1:6]
- 8:50 AM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{i:key}/comments` "Skip a monthly plan. I'll check the battery light Fridays."
- 11:26 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:27 AM Pradeep Tathineni: Pradeep checks the $540 closing draft against the remote allowance. `GET /t/{org}/projects/{p:yard}` **(gap)** not recorded: invoice.opened.
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/invoices/{bill:end}/issue`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/items` "Jo checks the battery indicator each Friday" [S1:4]

### Thu, Jan 14, 2027

- 3:16 PM Jo Dunley: `GET /me`
- 3:16 PM Jo Dunley: Jo opens the bill at her desk before printing checks. `GET /t/{org}/projects/{p:yard}/items/{bill:end}/comments` **(gap)** not recorded: invoice.opened.
- 3:22 PM Jo Dunley: `POST /t/{org}/projects/{p:yard}/items/{bill:end}/comments` "Mailing $540 with today's checks."

### Wed, Jan 20, 2027

- 1:26 PM Pradeep Tathineni: The envelope arrives after the holiday weekend. `GET /me` **(gap)** not recorded: member.signedin.
- 1:27 PM Pradeep Tathineni: `GET /t/{org}/projects/{p:yard}/items/{bill:end}/comments` **(gap)** not recorded: invoice.opened.
- 1:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/invoices/{bill:end}/payments`

### Fri, Feb 12, 2027

- 9:14 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:15 AM Pradeep Tathineni: Thirty days have passed without a defect report. `GET /t/{org}/projects/{p:yard}/contract` **(gap)** not recorded: page.viewed.
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{p:yard}/move`
