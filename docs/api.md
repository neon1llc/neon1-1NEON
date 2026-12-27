# API routes

Generated from `apps/api/src/routes` by `npm run api:doc`.

| Method | Path | Who may call it | Body fields | Audit action(s) written |
|---|---|---|---|---|
| GET | `/all/projects` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/archives` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/archives/:tid/:stamp/restore` | Signed-in tenant member (route permission applies) | on, note | none detected |
| POST | `/auth/appeal` | Public or signed-in flow | none detected | none detected |
| GET | `/auth/callback` | Public or signed-in flow | - | none detected |
| POST | `/auth/keep` | Public or signed-in flow | none detected | none detected |
| GET | `/auth/login` | Public or signed-in flow | - | none detected |
| POST | `/auth/logout` | Public or signed-in flow | none detected | none detected |
| POST | `/auth/not-me` | Public or signed-in flow | none detected | none detected |
| GET | `/auth/signup` | Public or signed-in flow | - | none detected |
| POST | `/auth/signup` | Public or signed-in flow | none detected | none detected |
| POST | `/auth/step` | Public or signed-in flow | none detected | none detected |
| POST | `/billing/stripe` | Signed-in tenant member (route permission applies) | none detected | agreement.opened, agreement.signed |
| POST | `/bug` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/bug/:ref/:token/image` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/chat/inbox` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/check/address` | Public or signed-in flow | email | code |
| GET | `/check/challenge/:action` | Public or signed-in flow | - | code |
| POST | `/check/code` | Public or signed-in flow | email, check | code |
| POST | `/check/confirm` | Public or signed-in flow | email, code, ticket | none detected |
| GET | `/clients` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/clients/bulk` | Signed-in tenant member (route permission applies) | on, note, until | none detected |
| GET | `/clients/search` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/contact` | Public or signed-in flow | none detected | none detected |
| GET | `/dev-files/:key` | Signed-in tenant member (route permission applies) | - | none detected |
| PUT | `/dev-files/:key` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/feedback` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/me` | Signed-in tenant member (route permission applies) | - | member.joined, member.signedin |
| PATCH | `/me` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/me/ai-credit` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/me/confirm` | Signed-in tenant member (route permission applies) | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/confirm/email` | Signed-in tenant member (route permission applies) | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/confirm/text` | Signed-in tenant member (route permission applies) | code, via, "text", "email"]).default("app") | none detected |
| GET | `/me/credits` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/me/credits/checkout` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/me/credits/quote` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/me/monitoring` | Signed-in tenant member (route permission applies) | - | status |
| POST | `/me/monitoring` | Signed-in tenant member (route permission applies) | action, explicit | none detected |
| POST | `/me/passkey/finish` | Signed-in tenant member (route permission applies) | credential, z.unknown()) | none detected |
| POST | `/me/passkey/start` | Signed-in tenant member (route permission applies) | credential, z.unknown()) | none detected |
| DELETE | `/me/passkeys/:id` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/me/phone/confirm` | Signed-in tenant member (route permission applies) | code | none detected |
| POST | `/me/phone/verify` | Signed-in tenant member (route permission applies) | code | none detected |
| GET | `/me/security` | Signed-in tenant member (route permission applies) | - | none detected |
| DELETE | `/me/security/devices/:id` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/me/security/signout-all` | Signed-in tenant member (route permission applies) | none detected | none detected |
| DELETE | `/me/text-factor` | Signed-in tenant member (route permission applies) | code, via, "text", "email"]).default("app") | none detected |
| POST | `/me/text-factor` | Signed-in tenant member (route permission applies) | code, via, "text", "email"]).default("app") | none detected |
| DELETE | `/me/totp` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/me/totp/confirm` | Signed-in tenant member (route permission applies) | code | none detected |
| POST | `/me/totp/start` | Signed-in tenant member (route permission applies) | code | none detected |
| POST | `/orgs` | Signed-in tenant member (route permission applies) | none detected | org.created |
| POST | `/orgs/:tid/archive` | Signed-in tenant member (route permission applies) | on, note | none detected |
| POST | `/orgs/:tid/downgrade` | Signed-in tenant member (route permission applies) | keep | account.recommissioned |
| POST | `/orgs/:tid/hold` | Signed-in tenant member (route permission applies) | on, note | none detected |
| POST | `/orgs/:tid/keep` | Signed-in tenant member (route permission applies) | keep | account.recommissioned |
| POST | `/orgs/:tid/members/:uid/off` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/orgs/:tid/members/:uid/on` | Signed-in tenant member (route permission applies) | on, note, until | none detected |
| POST | `/orgs/:tid/members/:uid/recommission` | Signed-in tenant member (route permission applies) | none detected | account.recommissioned |
| POST | `/orgs/:tid/members/:uid/suspend` | Signed-in tenant member (route permission applies) | none detected | account.recommissioned |
| PATCH | `/orgs/:tid/meta` | Signed-in tenant member (route permission applies) | tags, test | none detected |
| POST | `/orgs/:tid/off` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/orgs/:tid/on` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/orgs/:tid/recommission` | Signed-in tenant member (route permission applies) | keep | account.recommissioned |
| POST | `/orgs/:tid/reset` | Signed-in tenant member (route permission applies) | on, note | none detected |
| POST | `/orgs/:tid/suspend` | Signed-in tenant member (route permission applies) | keep | account.recommissioned |
| GET | `/platform` | Signed-in tenant member (route permission applies) | - | none detected |
| PUT | `/platform/pause` | Signed-in tenant member (route permission applies) | on, note, until | none detected |
| GET | `/prospects` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/prospects/:tid/delete` | Signed-in tenant member (route permission applies) | confirm | prospect.kept |
| POST | `/prospects/:tid/hold` | Signed-in tenant member (route permission applies) | confirm | none detected |
| POST | `/prospects/:tid/promote` | Signed-in tenant member (route permission applies) | note | none detected |
| POST | `/prospects/:tid/release` | Signed-in tenant member (route permission applies) | confirm | prospect.kept |
| POST | `/prospects/:tid/resume` | Signed-in tenant member (route permission applies) | confirm | none detected |
| POST | `/prospects/:tid/suspend` | Signed-in tenant member (route permission applies) | note | none detected |
| POST | `/recommissions/:tid/:rid/dismiss` | Signed-in tenant member (route permission applies) | none detected | recommission.requested |
| PUT | `/signup` | Public or signed-in flow | paused | prospect.kept |
| PUT | `/signup/allowed-domain` | Public or signed-in flow | paused | prospect.kept |
| GET | `/status` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/suspensions` | Signed-in tenant member (route permission applies) | - | recommission.requested |
| GET | `/t/:tid` | Signed-in tenant member (route permission applies) | - | org.profile, org.stages |
| GET | `/t/:tid/activity` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/agreement` | Signed-in tenant member (route permission applies) | - | agreement.opened, agreement.signed, agreement.choices |
| PUT | `/t/:tid/agreement/choices` | Signed-in tenant member (route permission applies) | none detected | agreement.choices |
| POST | `/t/:tid/agreement/sign` | Signed-in tenant member (route permission applies) | none detected | agreement.signed, agreement.choices |
| GET | `/t/:tid/billing/details` | Signed-in tenant member (route permission applies) | - | billing.details |
| PUT | `/t/:tid/billing/details` | Signed-in tenant member (route permission applies) | hash, consent, back | billing.details |
| DELETE | `/t/:tid/billing/method` | Signed-in tenant member (route permission applies) | none detected | billing.method_removed, invoice.autopay_off |
| GET | `/t/:tid/billing/method` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/billing/method/confirm` | Signed-in tenant member (route permission applies) | saved | billing.method_removed |
| POST | `/t/:tid/billing/method/setup` | Signed-in tenant member (route permission applies) | hash, consent, back | billing.method_removed |
| GET | `/t/:tid/calendar` | Signed-in tenant member (route permission applies) | - | calendar.created |
| GET | `/t/:tid/chat` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/chat` | Signed-in tenant member (route permission applies) | text, private, to, requestId | none detected |
| PATCH | `/t/:tid/chat/:mid` | Signed-in tenant member (route permission applies) | text | none detected |
| POST | `/t/:tid/chat/:mid/report` | Signed-in tenant member (route permission applies) | state, "banned"]), hours, reason | none detected |
| DELETE | `/t/:tid/chat/block/:uid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/chat/block/:uid` | Signed-in tenant member (route permission applies) | state, "banned"]), hours, reason | none detected |
| GET | `/t/:tid/chat/unread` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/docs` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/docs` | Signed-in tenant member (route permission applies) | none detected | none detected |
| DELETE | `/t/:tid/docs/:did` | Signed-in tenant member (route permission applies) | none detected | doc.deleted |
| PATCH | `/t/:tid/docs/:did` | Signed-in tenant member (route permission applies) | none detected | doc.moved, doc.deleted |
| POST | `/t/:tid/docs/:did/done` | Signed-in tenant member (route permission applies) | none detected | file.opened, doc.moved, doc.deleted |
| GET | `/t/:tid/docs/:did/download` | Signed-in tenant member (route permission applies) | - | file.opened, doc.moved, doc.deleted |
| POST | `/t/:tid/events` | Signed-in tenant member (route permission applies) | none detected | calendar.created, calendar.updated, calendar.deleted |
| DELETE | `/t/:tid/events/:eid` | Signed-in tenant member (route permission applies) | none detected | calendar.deleted |
| PATCH | `/t/:tid/events/:eid` | Signed-in tenant member (route permission applies) | none detected | calendar.updated, calendar.deleted |
| GET | `/t/:tid/export/history` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/export/trash` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/export/trash/:pid/docs/:did/download` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/insights` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/keep` | Signed-in tenant member (route permission applies) | - | prospect.kept |
| POST | `/t/:tid/keep` | Signed-in tenant member (route permission applies) | none detected | prospect.kept |
| GET | `/t/:tid/members` | Signed-in tenant member (route permission applies) | - | none detected |
| PATCH | `/t/:tid/members/:uid` | Signed-in tenant member (route permission applies) | none detected | member.updated, project.updated |
| POST | `/t/:tid/members/:uid/resend` | Signed-in tenant member (route permission applies) | none detected | member.updated, project.updated |
| POST | `/t/:tid/members/invite` | Signed-in tenant member (route permission applies) | none detected | member.updated |
| POST | `/t/:tid/neon1/remove` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/neon1/restore` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/t/:tid/notifications` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/notifications/:id/read` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/notifications/read-all` | Signed-in tenant member (route permission applies) | none detected | none detected |
| PUT | `/t/:tid/profile` | Signed-in tenant member (route permission applies) | version, stages | org.profile, org.stages |
| GET | `/t/:tid/projects` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/projects` | Signed-in tenant member (route permission applies) | none detected | none detected |
| DELETE | `/t/:tid/projects/:pid` | Signed-in tenant member (route permission applies) | version, confirm | project.trashed |
| GET | `/t/:tid/projects/:pid` | Signed-in tenant member (route permission applies) | - | project.opened_sensitive, project.updated, project.limit_changed, project.decider_changed |
| PATCH | `/t/:tid/projects/:pid` | Signed-in tenant member (route permission applies) | none detected | project.updated, project.limit_changed, project.decider_changed |
| GET | `/t/:tid/projects/:pid/contract` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/projects/:pid/deliverables` | Signed-in tenant member (route permission applies) | - | deliverable.created, deliverable.updated, deliverable.deleted, part.created |
| POST | `/t/:tid/projects/:pid/deliverables` | Signed-in tenant member (route permission applies) | none detected | deliverable.created, deliverable.updated, deliverable.deleted, part.created, part.updated |
| DELETE | `/t/:tid/projects/:pid/deliverables/:did` | Signed-in tenant member (route permission applies) | none detected | deliverable.deleted, part.created, part.updated, part.deleted |
| PATCH | `/t/:tid/projects/:pid/deliverables/:did` | Signed-in tenant member (route permission applies) | none detected | deliverable.updated, deliverable.deleted, part.created, part.updated |
| POST | `/t/:tid/projects/:pid/edits` | Signed-in tenant member (route permission applies) | recordId | project.moved |
| DELETE | `/t/:tid/projects/:pid/edits/:recordId` | Signed-in tenant member (route permission applies) | none detected | project.moved |
| POST | `/t/:tid/projects/:pid/end` | Signed-in tenant member (route permission applies) | none detected | invoice.disputed, invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/end-notice` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/grow` | Signed-in tenant member (route permission applies) | none detected | project.grown, project.moved |
| POST | `/t/:tid/projects/:pid/handover` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/handover/accept` | Signed-in tenant member (route permission applies) | recordId | handoff.accepted |
| POST | `/t/:tid/projects/:pid/invoices` | Signed-in tenant member (route permission applies) | none detected | invoice.drafted |
| PATCH | `/t/:tid/projects/:pid/invoices/:iid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/invoices/:iid/autopay/charge` | Signed-in tenant member (route permission applies) | none detected | invoice.autopay_set |
| POST | `/t/:tid/projects/:pid/invoices/:iid/autopay/off` | Signed-in tenant member (route permission applies) | none detected | invoice.autopay_off, invoice.autopay_set |
| POST | `/t/:tid/projects/:pid/invoices/:iid/dispute` | Signed-in tenant member (route permission applies) | none detected | invoice.disputed, invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/invoices/:iid/dispute/resolve` | Signed-in tenant member (route permission applies) | none detected | invoice.dispute_resolved |
| POST | `/t/:tid/projects/:pid/invoices/:iid/issue` | Signed-in tenant member (route permission applies) | none detected | invoice.voided |
| POST | `/t/:tid/projects/:pid/invoices/:iid/pay` | Signed-in tenant member (route permission applies) | none detected | billing.details |
| POST | `/t/:tid/projects/:pid/invoices/:iid/payments` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/invoices/:iid/sent` | Signed-in tenant member (route permission applies) | version, method, "ach", "check", "zelle", "wire", "other"]), ref, sentOn | invoice.money_sent |
| POST | `/t/:tid/projects/:pid/invoices/:iid/void` | Signed-in tenant member (route permission applies) | version, method, "ach", "check", "zelle", "wire", "other"]), ref, sentOn | invoice.voided |
| POST | `/t/:tid/projects/:pid/items` | Signed-in tenant member (route permission applies) | none detected | none detected |
| DELETE | `/t/:tid/projects/:pid/items/:iid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| PATCH | `/t/:tid/projects/:pid/items/:iid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/accept` | Signed-in tenant member (route permission applies) | none detected | handoff.accepted |
| POST | `/t/:tid/projects/:pid/items/:iid/agree` | Signed-in tenant member (route permission applies) | none detected | purchase.agreed, change.agreed |
| POST | `/t/:tid/projects/:pid/items/:iid/approve` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/approve-change` | Signed-in tenant member (route permission applies) | none detected | change.agreed, handoff.accepted |
| POST | `/t/:tid/projects/:pid/items/:iid/archive` | Signed-in tenant member (route permission applies) | none detected | item.archived, item.restored |
| GET | `/t/:tid/projects/:pid/items/:iid/comments` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/comments` | Signed-in tenant member (route permission applies) | body | none detected |
| DELETE | `/t/:tid/projects/:pid/items/:iid/comments/:cid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/items/:iid/duplicate` | Signed-in tenant member (route permission applies) | none detected | item.duplicated |
| POST | `/t/:tid/projects/:pid/items/:iid/move` | Signed-in tenant member (route permission applies) | none detected | item.moved |
| GET | `/t/:tid/projects/:pid/items/:iid/relations` | Signed-in tenant member (route permission applies) | - | relation.created, relation.deleted, deliverable.created |
| POST | `/t/:tid/projects/:pid/items/:iid/triage` | Signed-in tenant member (route permission applies) | none detected | request.triaged, item.archived, item.restored |
| POST | `/t/:tid/projects/:pid/items/:iid/unarchive` | Signed-in tenant member (route permission applies) | none detected | item.restored, item.moved |
| GET | `/t/:tid/projects/:pid/labels` | Signed-in tenant member (route permission applies) | - | label.created, label.updated, label.deleted |
| POST | `/t/:tid/projects/:pid/labels` | Signed-in tenant member (route permission applies) | none detected | label.created, label.updated, label.deleted |
| DELETE | `/t/:tid/projects/:pid/labels/:lid` | Signed-in tenant member (route permission applies) | none detected | label.deleted, relation.created, relation.deleted |
| PATCH | `/t/:tid/projects/:pid/labels/:lid` | Signed-in tenant member (route permission applies) | none detected | label.updated, label.deleted, relation.created |
| POST | `/t/:tid/projects/:pid/move` | Signed-in tenant member (route permission applies) | version, confirm | project.moved, project.updated |
| GET | `/t/:tid/projects/:pid/parts` | Signed-in tenant member (route permission applies) | - | part.created, part.updated, part.deleted |
| POST | `/t/:tid/projects/:pid/parts` | Signed-in tenant member (route permission applies) | none detected | part.created, part.updated, part.deleted |
| DELETE | `/t/:tid/projects/:pid/parts/:sid` | Signed-in tenant member (route permission applies) | none detected | part.deleted, request.triaged, item.archived |
| PATCH | `/t/:tid/projects/:pid/parts/:sid` | Signed-in tenant member (route permission applies) | none detected | part.updated, part.deleted, request.triaged |
| POST | `/t/:tid/projects/:pid/pause` | Signed-in tenant member (route permission applies) | none detected | invoice.disputed |
| POST | `/t/:tid/projects/:pid/pay-notice` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/t/:tid/projects/:pid/progress` | Signed-in tenant member (route permission applies) | - | request.triaged, item.archived, item.restored |
| POST | `/t/:tid/projects/:pid/proposals` | Signed-in tenant member (route permission applies) | none detected | option.quoted, project.moved |
| POST | `/t/:tid/projects/:pid/proposals/:iid/refresh` | Signed-in tenant member (route permission applies) | none detected | proposal.refresh_asked, purchase.agreed |
| POST | `/t/:tid/projects/:pid/quote` | Signed-in tenant member (route permission applies) | none detected | option.quoted, project.moved, proposal.refresh_asked |
| GET | `/t/:tid/projects/:pid/relations` | Signed-in tenant member (route permission applies) | - | relation.created, relation.deleted, deliverable.created |
| POST | `/t/:tid/projects/:pid/relations` | Signed-in tenant member (route permission applies) | none detected | relation.created, relation.deleted, deliverable.created, deliverable.updated |
| DELETE | `/t/:tid/projects/:pid/relations/:rid` | Signed-in tenant member (route permission applies) | none detected | relation.deleted, deliverable.created, deliverable.updated, deliverable.deleted |
| POST | `/t/:tid/projects/:pid/resume` | Signed-in tenant member (route permission applies) | none detected | invoice.disputed, invoice.dispute_resolved |
| GET | `/t/:tid/projects/:pid/stream` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/projects/:pid/stream` | Signed-in tenant member (route permission applies) | body, requestId | none detected |
| DELETE | `/t/:tid/projects/:pid/stream/:cid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/waiting` | Signed-in tenant member (route permission applies) | none detected | none detected |
| POST | `/t/:tid/projects/:pid/waiting/clear` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/t/:tid/recommission` | Signed-in tenant member (route permission applies) | - | recommission.requested |
| POST | `/t/:tid/recommission` | Signed-in tenant member (route permission applies) | none detected | recommission.requested |
| GET | `/t/:tid/requests` | Signed-in tenant member (route permission applies) | - | request.saved, request.withdrawn |
| POST | `/t/:tid/requests` | Signed-in tenant member (route permission applies) | none detected | request.call |
| DELETE | `/t/:tid/requests/assessment` | Signed-in tenant member (route permission applies) | none detected | request.withdrawn, request.call |
| PUT | `/t/:tid/requests/assessment` | Signed-in tenant member (route permission applies) | none detected | request.withdrawn, request.call |
| PUT | `/t/:tid/stages` | Signed-in tenant member (route permission applies) | version, stages | org.stages |
| POST | `/t/:tid/trin` | Signed-in tenant member (route permission applies) | none detected | none detected |
| GET | `/t/:tid/upcoming` | Signed-in tenant member (route permission applies) | - | none detected |
| GET | `/t/:tid/views` | Signed-in tenant member (route permission applies) | - | none detected |
| POST | `/t/:tid/views` | Signed-in tenant member (route permission applies) | none detected | none detected |
| DELETE | `/t/:tid/views/:vid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| PATCH | `/t/:tid/views/:vid` | Signed-in tenant member (route permission applies) | none detected | none detected |
| PUT | `/t/:tid/workflows` | Signed-in tenant member (route permission applies) | none detected | org.stages, project.moved |
| GET | `/t/:tid/workspace` | Signed-in tenant member (route permission applies) | - | pay, answer, issue, accept, review |
