# API routes

Generated from `apps/api/src/routes` by `npm run api:doc`.

| Method | Path | Who may call it | Body fields | Audit action(s) written |
|---|---|---|---|---|
| GET | `/all/projects` | neon1 | - | none detected |
| GET | `/archives` | neon1, confirmed | - | none detected |
| POST | `/archives/:tid/:stamp/restore` | neon1, confirmed | on, note | none detected |
| POST | `/auth/appeal` | Anyone | none detected | none detected |
| GET | `/auth/callback` | Anyone | - | none detected |
| POST | `/auth/keep` | Anyone | none detected | none detected |
| GET | `/auth/login` | Anyone | - | none detected |
| POST | `/auth/logout` | Anyone | none detected | none detected |
| POST | `/auth/not-me` | Anyone | none detected | none detected |
| GET | `/auth/signup` | Anyone | - | none detected |
| POST | `/auth/signup` | Anyone | none detected | none detected |
| POST | `/auth/step` | Anyone | none detected | none detected |
| POST | `/billing/stripe` | Anyone | none detected | agreement.opened, agreement.signed |
| POST | `/bug` | Anyone | none detected | none detected |
| POST | `/bug/:ref/:token/image` | Anyone | none detected | none detected |
| GET | `/chat/inbox` | neon1 | - | none detected |
| POST | `/check/address` | Anyone | email | code |
| GET | `/check/challenge/:action` | Anyone | - | code |
| POST | `/check/code` | Anyone | email, check | code |
| POST | `/check/confirm` | Anyone | email, code, ticket | none detected |
| GET | `/clients` | neon1 | - | none detected |
| POST | `/clients/bulk` | neon1, confirmed | on, note, until | none detected |
| GET | `/clients/search` | neon1 | - | none detected |
| POST | `/contact` | Anyone | none detected | none detected |
| GET | `/dev-files/:key` | Anyone | - | none detected |
| PUT | `/dev-files/:key` | Anyone | none detected | none detected |
| POST | `/feedback` | Anyone | none detected | none detected |
| GET | `/me` | Anyone signed in, for their own account | - | member.joined |
| PATCH | `/me` | Anyone signed in, for their own account | none detected | none detected |
| GET | `/me/ai-credit` | Anyone signed in, for their own account | - | none detected |
| POST | `/me/confirm` | Anyone signed in, for their own account | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/confirm/email` | Anyone signed in, for their own account | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/confirm/text` | Anyone signed in, for their own account | code, via, "text", "email"]).default("app") | none detected |
| GET | `/me/credits` | Anyone signed in, for their own account | - | none detected |
| POST | `/me/credits/checkout` | Anyone signed in, for their own account | none detected | none detected |
| GET | `/me/credits/quote` | Anyone signed in, for their own account | - | none detected |
| POST | `/me/deletion-request` | Anyone signed in, for their own account | note | none detected |
| GET | `/me/export` | Anyone signed in, for their own account | - | none detected |
| POST | `/me/passkey/finish` | Anyone signed in, for their own account | credential, z.unknown()) | none detected |
| POST | `/me/passkey/start` | Anyone signed in, for their own account | credential, z.unknown()) | none detected |
| DELETE | `/me/passkeys/:id` | Anyone signed in, for their own account | none detected | none detected |
| POST | `/me/phone/confirm` | Anyone signed in, for their own account | code | none detected |
| POST | `/me/phone/verify` | Anyone signed in, for their own account | code | none detected |
| GET | `/me/security` | Anyone signed in, for their own account | - | none detected |
| DELETE | `/me/security/devices/:id` | Anyone signed in, for their own account | none detected | none detected |
| POST | `/me/security/signout-all` | Anyone signed in, for their own account | none detected | none detected |
| DELETE | `/me/text-factor` | Anyone signed in, for their own account | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/text-factor` | Anyone signed in, for their own account | code, via, "text", "email"]).default("app") | none detected |
| DELETE | `/me/totp` | Anyone signed in, for their own account | none detected | none detected |
| POST | `/me/totp/confirm` | Anyone signed in, for their own account | code | none detected |
| POST | `/me/totp/start` | Anyone signed in, for their own account | code | none detected |
| POST | `/orgs` | neon1, confirmed | none detected | org.created |
| POST | `/orgs/:tid/archive` | neon1, confirmed | on, note | none detected |
| POST | `/orgs/:tid/downgrade` | neon1, confirmed | keep | account.recommissioned |
| POST | `/orgs/:tid/hold` | neon1, confirmed | on, note | none detected |
| POST | `/orgs/:tid/keep` | neon1, confirmed | keep | account.recommissioned |
| POST | `/orgs/:tid/members/:uid/off` | neon1, confirmed | none detected | none detected |
| POST | `/orgs/:tid/members/:uid/on` | neon1, confirmed | on, note, until | none detected |
| POST | `/orgs/:tid/members/:uid/recommission` | neon1, confirmed | none detected | account.recommissioned |
| POST | `/orgs/:tid/members/:uid/suspend` | neon1, confirmed | none detected | account.recommissioned |
| PATCH | `/orgs/:tid/meta` | neon1, confirmed | tags, test | none detected |
| POST | `/orgs/:tid/off` | neon1, confirmed | none detected | none detected |
| POST | `/orgs/:tid/on` | neon1, confirmed | none detected | none detected |
| POST | `/orgs/:tid/recommission` | neon1, confirmed | keep | account.recommissioned |
| POST | `/orgs/:tid/reset` | neon1, confirmed | on, note | none detected |
| POST | `/orgs/:tid/suspend` | neon1, confirmed | keep | account.recommissioned |
| GET | `/platform` | neon1 | - | none detected |
| PUT | `/platform/pause` | neon1, confirmed | on, note, until | none detected |
| GET | `/prospects` | neon1 | - | none detected |
| POST | `/prospects/:tid/delete` | neon1, confirmed | confirm | prospect.kept |
| POST | `/prospects/:tid/hold` | neon1, confirmed | confirm | none detected |
| POST | `/prospects/:tid/promote` | neon1, confirmed | note | none detected |
| POST | `/prospects/:tid/release` | neon1, confirmed | confirm | prospect.kept |
| POST | `/prospects/:tid/resume` | neon1, confirmed | confirm | none detected |
| POST | `/prospects/:tid/suspend` | neon1, confirmed | note | none detected |
| POST | `/recommissions/:tid/:rid/dismiss` | neon1, confirmed | none detected | recommission.requested |
| PUT | `/signup` | neon1, confirmed | paused | prospect.kept |
| PUT | `/signup/allowed-domain` | neon1, confirmed | paused | prospect.kept |
| GET | `/status` | Anyone | - | none detected |
| GET | `/suspensions` | neon1 | - | recommission.requested |
| GET | `/t/:tid` | Members | - | org.profile, org.stages |
| GET | `/t/:tid/activity` | Members | - | none detected |
| GET | `/t/:tid/agreement` | Members | - | agreement.opened, agreement.signed, agreement.choices |
| PUT | `/t/:tid/agreement/choices` | The organization's own admins | none detected | agreement.choices |
| POST | `/t/:tid/agreement/sign` | The organization's own admins | none detected | agreement.signed, agreement.choices |
| GET | `/t/:tid/billing/details` | Members | - | billing.details |
| PUT | `/t/:tid/billing/details` | Editors and admins | hash, consent, back | billing.details |
| DELETE | `/t/:tid/billing/method` | The organization's own admins | none detected | billing.method_removed, invoice.autopay_off |
| GET | `/t/:tid/billing/method` | Members | - | none detected |
| POST | `/t/:tid/billing/method/confirm` | The organization's own admins | saved | billing.method_removed |
| POST | `/t/:tid/billing/method/setup` | The organization's own admins | hash, consent, back | billing.method_removed |
| GET | `/t/:tid/calendar` | Members | - | calendar.created |
| GET | `/t/:tid/chat` | Members | - | none detected |
| POST | `/t/:tid/chat` | Members (their own, where it changes something) | text, private, to, requestId | none detected |
| PATCH | `/t/:tid/chat/:mid` | Members (their own, where it changes something) | text | none detected |
| POST | `/t/:tid/chat/:mid/report` | Members (their own, where it changes something) | state, "banned"]), hours, reason | none detected |
| DELETE | `/t/:tid/chat/block/:uid` | neon1 | none detected | none detected |
| POST | `/t/:tid/chat/block/:uid` | neon1 | state, "banned"]), hours, reason | none detected |
| GET | `/t/:tid/chat/unread` | Members | - | none detected |
| GET | `/t/:tid/docs` | Members | - | none detected |
| POST | `/t/:tid/docs` | Members (their own, where it changes something) | none detected | none detected |
| DELETE | `/t/:tid/docs/:did` | Members (their own, where it changes something) | none detected | doc.deleted |
| PATCH | `/t/:tid/docs/:did` | Members (their own, where it changes something) | none detected | doc.moved, doc.deleted |
| POST | `/t/:tid/docs/:did/done` | Members (their own, where it changes something) | none detected | file.opened, doc.moved, doc.deleted |
| GET | `/t/:tid/docs/:did/download` | Members | - | file.opened, doc.moved, doc.deleted |
| POST | `/t/:tid/events` | Editors and admins | none detected | calendar.created, calendar.updated, calendar.deleted |
| DELETE | `/t/:tid/events/:eid` | Editors and admins | none detected | calendar.deleted |
| PATCH | `/t/:tid/events/:eid` | Editors and admins | none detected | calendar.updated, calendar.deleted |
| GET | `/t/:tid/export/history` | Admins, confirmed | - | none detected |
| GET | `/t/:tid/export/trash` | Admins, confirmed | - | none detected |
| GET | `/t/:tid/export/trash/:pid/docs/:did/download` | Admins, confirmed | - | none detected |
| GET | `/t/:tid/insights` | Members | - | none detected |
| GET | `/t/:tid/keep` | Members | - | prospect.kept |
| POST | `/t/:tid/keep` | Editors and admins | none detected | prospect.kept |
| GET | `/t/:tid/members` | Members | - | none detected |
| PATCH | `/t/:tid/members/:uid` | The organization's admins and neon1 | none detected | member.updated, project.updated |
| POST | `/t/:tid/members/:uid/resend` | The organization's admins and neon1 | none detected | member.updated, project.updated |
| POST | `/t/:tid/members/invite` | The organization's admins and neon1 | none detected | member.updated |
| POST | `/t/:tid/neon1/remove` | The organization's own admins | none detected | none detected |
| POST | `/t/:tid/neon1/restore` | The organization's own admins | none detected | none detected |
| GET | `/t/:tid/notifications` | Members | - | none detected |
| POST | `/t/:tid/notifications/:id/read` | Members | none detected | none detected |
| POST | `/t/:tid/notifications/read-all` | Members | none detected | none detected |
| PUT | `/t/:tid/profile` | Editors and admins | version, stages | org.profile, org.stages |
| GET | `/t/:tid/projects` | Members | - | none detected |
| POST | `/t/:tid/projects` | Editors and admins | none detected | none detected |
| DELETE | `/t/:tid/projects/:pid` | Admins, confirmed | version, confirm | project.trashed |
| GET | `/t/:tid/projects/:pid` | Members | - | project.opened_sensitive, project.updated |
| PATCH | `/t/:tid/projects/:pid` | Editors and admins | none detected | project.updated, project.limit_changed, project.decider_changed |
| GET | `/t/:tid/projects/:pid/contract` | Members | - | none detected |
| GET | `/t/:tid/projects/:pid/dates` | Members | - | request.triaged, item.archived, item.restored |
| GET | `/t/:tid/projects/:pid/deliverables` | Members | - | deliverable.created, deliverable.updated, deliverable.deleted, part.created |
| POST | `/t/:tid/projects/:pid/deliverables` | neon1 | none detected | deliverable.created, deliverable.updated, deliverable.deleted, part.created, part.updated |
| DELETE | `/t/:tid/projects/:pid/deliverables/:did` | neon1 | none detected | deliverable.deleted, part.created, part.updated, part.deleted |
| PATCH | `/t/:tid/projects/:pid/deliverables/:did` | neon1 | none detected | deliverable.updated, deliverable.deleted, part.created, part.updated |
| POST | `/t/:tid/projects/:pid/edits` | Editors and admins | recordId | project.moved |
| DELETE | `/t/:tid/projects/:pid/edits/:recordId` | Members | none detected | project.moved |
| POST | `/t/:tid/projects/:pid/end` | neon1 | none detected | invoice.disputed, invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/end-notice` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/grow` | neon1 | none detected | project.grown, project.moved |
| POST | `/t/:tid/projects/:pid/handover` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/handover/accept` | Members named to approve | recordId | handoff.accepted |
| POST | `/t/:tid/projects/:pid/invoices` | neon1 | none detected | invoice.drafted |
| PATCH | `/t/:tid/projects/:pid/invoices/:iid` | neon1 | none detected | invoice.updated |
| POST | `/t/:tid/projects/:pid/invoices/:iid/autopay/charge` | neon1 | none detected | invoice.autopay_set |
| POST | `/t/:tid/projects/:pid/invoices/:iid/autopay/off` | Editors and admins | none detected | invoice.autopay_off, invoice.autopay_set |
| POST | `/t/:tid/projects/:pid/invoices/:iid/dispute` | Members | none detected | invoice.disputed, invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/invoices/:iid/dispute/resolve` | neon1 | none detected | invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/invoices/:iid/issue` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/invoices/:iid/pay` | Members | none detected | billing.details |
| POST | `/t/:tid/projects/:pid/invoices/:iid/payments` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/invoices/:iid/sent` | neon1 | version, method, "ach", "check", "zelle", "wire", "other"]), ref, sentOn | invoice.money_sent |
| POST | `/t/:tid/projects/:pid/invoices/:iid/void` | neon1 | version, method, "ach", "check", "zelle", "wire", "other"]), ref, sentOn | invoice.voided |
| POST | `/t/:tid/projects/:pid/items` | Members (their own, where it changes something) | none detected | none detected |
| DELETE | `/t/:tid/projects/:pid/items/:iid` | Editors and admins | none detected | none detected |
| PATCH | `/t/:tid/projects/:pid/items/:iid` | Editors and admins | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/accept` | Members named to approve | none detected | handoff.accepted |
| POST | `/t/:tid/projects/:pid/items/:iid/agree` | Members named to approve | none detected | purchase.agreed, change.agreed |
| POST | `/t/:tid/projects/:pid/items/:iid/approve` | Members named to approve | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/approve-change` | Members named to approve | none detected | change.agreed, handoff.accepted |
| POST | `/t/:tid/projects/:pid/items/:iid/archive` | neon1 | none detected | item.archived, item.restored |
| GET | `/t/:tid/projects/:pid/items/:iid/comments` | Members | - | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/comments` | Members (their own, where it changes something) | body | none detected |
| DELETE | `/t/:tid/projects/:pid/items/:iid/comments/:cid` | Members (their own, where it changes something) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/duplicate` | Editors and admins | none detected | item.duplicated |
| POST | `/t/:tid/projects/:pid/items/:iid/move` | Editors and admins | none detected | item.moved |
| GET | `/t/:tid/projects/:pid/items/:iid/relations` | Members | - | relation.created, relation.deleted, deliverable.created |
| POST | `/t/:tid/projects/:pid/items/:iid/triage` | Members named to approve | none detected | request.triaged, item.archived, item.restored |
| POST | `/t/:tid/projects/:pid/items/:iid/unarchive` | neon1 | none detected | item.restored, item.moved |
| GET | `/t/:tid/projects/:pid/labels` | Members | - | label.created, label.updated, label.deleted |
| POST | `/t/:tid/projects/:pid/labels` | Editors and admins | none detected | label.created, label.updated, label.deleted |
| DELETE | `/t/:tid/projects/:pid/labels/:lid` | Editors and admins | none detected | label.deleted, relation.created, relation.deleted |
| PATCH | `/t/:tid/projects/:pid/labels/:lid` | Editors and admins | none detected | label.updated, label.deleted, relation.created |
| POST | `/t/:tid/projects/:pid/move` | Editors and admins | none detected | project.moved, project.updated |
| GET | `/t/:tid/projects/:pid/parts` | Members | - | part.created, part.updated, part.deleted |
| POST | `/t/:tid/projects/:pid/parts` | neon1 | none detected | part.created, part.updated, part.deleted |
| DELETE | `/t/:tid/projects/:pid/parts/:sid` | neon1 | none detected | part.deleted, request.triaged |
| PATCH | `/t/:tid/projects/:pid/parts/:sid` | neon1 | none detected | part.updated, part.deleted |
| POST | `/t/:tid/projects/:pid/pause` | neon1 | none detected | invoice.disputed |
| POST | `/t/:tid/projects/:pid/pay-notice` | neon1 | none detected | none detected |
| GET | `/t/:tid/projects/:pid/progress` | Members | - | request.triaged, item.archived, item.restored |
| POST | `/t/:tid/projects/:pid/proposals` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/proposals/:iid/refresh` | Members named to approve | none detected | proposal.refresh_asked |
| POST | `/t/:tid/projects/:pid/quote` | neon1 | none detected | option.quoted, project.moved |
| GET | `/t/:tid/projects/:pid/relations` | Members | - | relation.created, relation.deleted, deliverable.created |
| POST | `/t/:tid/projects/:pid/relations` | Editors and admins | none detected | relation.created, relation.deleted, deliverable.created, deliverable.updated |
| DELETE | `/t/:tid/projects/:pid/relations/:rid` | Editors and admins | none detected | relation.deleted, deliverable.created, deliverable.updated, deliverable.deleted |
| POST | `/t/:tid/projects/:pid/resume` | neon1 | none detected | invoice.disputed, invoice.dispute_resolved |
| GET | `/t/:tid/projects/:pid/stream` | Members | - | none detected |
| POST | `/t/:tid/projects/:pid/stream` | Members (their own, where it changes something) | body, requestId | none detected |
| DELETE | `/t/:tid/projects/:pid/stream/:cid` | Members (their own, where it changes something) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/waiting` | neon1 | none detected | none detected |
| POST | `/t/:tid/projects/:pid/waiting/clear` | neon1 | none detected | none detected |
| GET | `/t/:tid/recommission` | Members | - | recommission.requested |
| POST | `/t/:tid/recommission` | Members | none detected | recommission.requested |
| GET | `/t/:tid/requests` | Members | - | request.saved, request.withdrawn |
| POST | `/t/:tid/requests` | Editors and admins | none detected | request.call |
| DELETE | `/t/:tid/requests/assessment` | Editors and admins | none detected | request.withdrawn, request.call |
| PUT | `/t/:tid/requests/assessment` | Editors and admins | none detected | request.withdrawn, request.call |
| PUT | `/t/:tid/stages` | Admins, confirmed | version, stages | org.stages |
| POST | `/t/:tid/trin` | Members | none detected | none detected |
| GET | `/t/:tid/upcoming` | Members | - | none detected |
| GET | `/t/:tid/views` | Members | - | none detected |
| POST | `/t/:tid/views` | neon1 | none detected | none detected |
| DELETE | `/t/:tid/views/:vid` | neon1 | none detected | none detected |
| PATCH | `/t/:tid/views/:vid` | neon1 | none detected | none detected |
| PUT | `/t/:tid/workflows` | Admins, confirmed | none detected | org.stages, project.moved |
| GET | `/t/:tid/workspace` | Members | - | pay, answer, issue, accept |
