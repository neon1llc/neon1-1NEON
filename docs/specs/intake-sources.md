# Spec: intake from a public form and a project email address

Status: ready to build, not built. Written December 22, 2026.

A project's Triage tab can take requests from two more places: a public form anyone with its link can fill in, and an email address that turns each message into a request. Both land as pending requests in the Triage tab that already exists, where neon1 or the client's approver accepts, snoozes, declines, or marks each one a duplicate. A client's staff can then ask for work without a 1NEON account.

## Prior art

Plane's Intake, checked against its own docs on December 22, 2026:

- [Intake overview](https://docs.plane.so/intake/overview): three sources (in-app, forms, email), all off by default and turned on per project under project settings. Every item, whatever its source, waits in one Triage state. Accepting moves it into the project; declined and duplicate items stay in Intake "for your records". Admins can name people under Intake responsibility, who are assigned and notified for each new item.
- [Intake Forms](https://docs.plane.so/intake/intake-forms): anyone with the link can submit, giving their name, email, a title, and a description. Renew makes a new link and stops the old one.
- [Intake Email](https://docs.plane.so/intake/intake-email): each project gets its own address. The subject becomes the title and the body the description, and no sign-in is needed. Renew makes a new address and stops the old one.

What 1NEON already has from the same source: the triage decisions (`TriageState`, `triageProblem` in `packages/domain/src/work.ts`, `POST /t/:tid/projects/:pid/items/:iid/triage`, `apps/web/src/work/Triage.tsx`), declined requests kept as a record, and the in-app source (Request something in Work).

Where this spec differs from Plane, and why:

- No attachments from either new source in this version. A file from someone who never signed in is the one part that can carry malware to the client. The email's attachment names are listed at the end of the description instead.
- No email back to whoever filled in the form. The contact form (`routes/contact.ts`) never mails an address a visitor typed, so neither does this.
- Plane doesn't document spam controls. These sources use the contact form's: a hidden field and counters.

## What changes

### Data model (`packages/domain/src/model.ts`)

On `Project`, one optional field, so projects stored before it read as they did:

```ts
/** Where requests can come from besides the app. Each source has its own secret token; Renew replaces it */
export const IntakeSource = z.object({
  on: z.boolean(),
  token: z.string().regex(/^[a-z2-7]{16}$/),   // base32, 80 bits
  renewedAt: isoDate,
  renewedBy: id,
});
export const Intake = z.object({
  form: IntakeSource.optional(),
  email: IntakeSource.optional(),
  // People told about each new request from either source (Plane's Intake responsibility). At most 5.
  // Each must be someone who can triage (canTriage); a person who loses that is dropped when read
  responsible: z.array(id).max(5).default([]),
});
// in Project:
intake: Intake.optional(),
```

On `Item`, for requests only:

```ts
/** Where a request came from. Missing means the app, as before */
export const RequestSource = z.object({
  channel: z.enum(["form", "email"]),
  name: z.string().trim().min(1).max(80),
  email: z.string().email().max(254),
  // Email only: the Message-ID, so a message delivered twice makes one request
  messageId: z.string().max(998).optional(),
});
// in Item:
source: RequestSource.optional(),
```

A request from a form or email is written with `updatedBy: "intake"`, a fixed actor id that the UI reads as the source's name ("Form" or "Email"), never as a member.

Global lookup rows in `apps/api/src/store/repo.ts`, beside `replyToken`, so a token finds its project without a scan:

- `keys.intakeToken(token)`: `{ PK: "INTAKE#<token>", SK: "META" }` holding `tenantId`, `projectId`, `channel`.
- `keys.intakePointer(tid, token)`: the organization's list of its tokens, so a purge and Renew can remove the global row, as `replyPointer` does.

### Pure rules (`packages/domain/src/intake.ts`, new)

- `INTAKE_PER_SENDER_HOURLY = 5`, `INTAKE_PER_PROJECT_DAILY = 50`, `INTAKE_TITLE_MAX = 160`.
- `intakeProblem(input)`: the checks that need nothing from outside, reusing `nameProblem`, `emailShapeOk`, `textProblem`, and `looksLikeJunk` from `forms.ts`, so the page and the API say the same thing. Title 3 to 160 characters; details up to 20,000. The API then runs `emailProblem` from `apps/api/src/lib/vet.ts` (a mail domain that takes mail), as the contact route does.
- `titleFromEmail(subject, body)`: the subject, trimmed and cut at 160 on a word; with no subject, the first line of the body; with neither, "Request by email".
- `bodyFromEmail(text, attachments)`: the plain text part, quoted replies below the first `On ... wrote:` line removed, then "Attached to the email but not kept: a.pdf, b.png" when there were files.
- `intakeOpen(project, channel)`: true only when the source exists, is on, and the project is neither closed, ended, nor in Trash.

### API (`apps/api/src/routes/intake.ts`, new)

| Route | Who | What |
|---|---|---|
| `GET /intake/:token` | Anyone | The form's page data: organization name, project name, and the fields. 404 when the token is unknown, renewed, or off, with the same body each time so a guess learns nothing |
| `POST /intake/:token` | Anyone | Creates one pending request. Hidden field `website` must be empty (else 200 with nothing saved, as the contact form does). 429 past either counter. Counters expire after a day |
| `PUT /t/:tid/projects/:pid/intake` | `canTriage` | Turns a source on or off and sets `responsible`. Turning a source on for the first time makes its token |
| `POST /t/:tid/projects/:pid/intake/:channel/renew` | `canTriage` | New token; the old one's global row is deleted in the same transaction |

The email source reuses the reply-by-email path that already posts replies into Updates (`lib/reply.ts`, `handlers/api.ts`, op `project-reply`):

- Address: `i.<token>.<signature>@<reply domain>`, signed with kind `i` by the same HMAC as `p.` addresses.
- neon1-notify checks the signature and the message's authentication (SPF or DKIM aligned with From) as it does for replies, then invokes 1NEON with op `project-intake` carrying `token`, `from`, `name`, `subject`, `text`, `messageId`, and attachment names. **This needs a change in neon1-notify** (`lambda/reply.mjs`: accept kind `i`, pass attachment names, never the files).
- 1NEON drops the message when `intakeOpen` is false, when the counters are spent, or when a request with the same `messageId` exists, and logs the reason without the message text.

Each new request writes one audit event, `request.received`, with the channel and the project key, never the sender's address. It goes to the people in `responsible` (or, with none named, to everyone who can triage) as a new notification group:

```ts
{ id: "intake", label: "New requests from a form or email", hint: "Someone sends a request through a project's form or email address", level: "normal", email: true, match: (a) => a === "request.received" }
```

The sender's name and address count as personal data: `export.ts` includes them with the request, and `data-deletion` removes them with it.

### UI placement

- **Sources** sits in the Triage tab's head beside the count, as a quiet `.btn-ghost` that only people who can triage see (`useMayTriage`). It opens a panel (the item panel's sheet, full screen on a phone) with two rows, Form and Email, each a switch, the link or address in mono with Copy, and Renew in the row's "..." menu. Under them, Who hears about new requests: a people picker limited to those who can triage.
- **The public form** is a new public screen at `/1NEON/ask/:token`, `noindex` with no canonical (add the row to `docs/routes.md` and `lib/head.ts`), on the public frame with the legal strip (`PublicFooter.tsx`): the organization and project name, then Your name, Your email, What do you need?, Details, and Send. One column at a reading measure, `--ctl-h` fields that become `--hit` (44px) on touch, `--fs-input` text so iOS never zooms.
- **A request from a source** shows its channel where the app shows who asked: "Form · Dana Ruiz" or "Email · dana@example.com" in the Triage row and the item panel's facts, with the address under the name in the panel. The Work views add Source (App, Form, Email) to Add filter.
- Only role and state tokens; no new colors. Every control has a 44px hit area on touch.

### Copy

Panel:

- Title: "Request sources"
- Lead: "Let people ask for work here without signing in. Everything they send waits in Triage until someone decides."
- Form row: "Form" · "Anyone with this link can send a request." · Copy link · Renew link
- Email row: "Email" · "Each email to this address becomes a request. The subject is its title." · Copy address · Renew address
- Renew confirm: "Make a new link? The old one stops working at once, and anyone who has it will see a page that says so." · Make a new link · Cancel
- Responsible: "Who hears about new requests" · empty: "Everyone who can triage"

Public form:

- Heading: "Ask {organization} for something"
- Under it: "This goes to the {project} project. Someone there decides on it, usually within two business days." (Leave out "usually within two business days" until the organization sets answering hours.)
- Fields: "Your name", "Your email", "What do you need?", "Details (optional)"
- Button: "Send request"
- After sending: "Sent. {organization} has your request and will contact you at {email} if they need more." · "Send another"
- Link no longer works: "This link no longer works. Ask the person who sent it for the new one."
- Too many: "That's a lot of requests from one place in a short time. Try again in an hour."

Notification (factmail): headline "New request in {project key}: {title}", figure "From {name}, by {form | email}", button "Open Triage".

## Tests

Domain (`packages/domain/src/intake.test.ts`):

- `intakeProblem` takes a good form and refuses each bad field with the same words the page shows.
- `titleFromEmail`: subject kept; long subject cut on a word at 160; empty subject falls back to the first body line, then to "Request by email".
- `bodyFromEmail` drops the quoted reply and lists attachment names.
- `intakeOpen` is false for an off source, a closed or ended project, and a project in Trash.

API (`apps/api/src/intake.test.ts`):

- A form post makes one request with `triage` absent (reads as pending), `source.channel: "form"`, and `updatedBy: "intake"`, and it counts in Triage.
- The hidden field filled: 200, nothing saved.
- The sixth post from one IP in an hour and the 51st to one project in a day get 429.
- After Renew, the old token gets the same 404 as a token that never existed, and the global row is gone.
- `project-intake` with an unknown token, a source turned off, or a repeated `messageId` makes nothing.
- `request.received` reaches the responsible people only, and everyone who can triage when none are named.
- Authorization matrix: only `canTriage` can change sources or renew; a reader gets 403.
- Export includes the sender; erasing the organization removes the request and both global rows (`data-deletion.test.ts`).

Web:

- `layouts.test.tsx`: the Source column and filter in every layout.
- `layout/`: the Sources panel and the public form at every width, with 44px targets checked at the corners.
- `a11y/`: the public form labels, the error summary, and the panel's switches by keyboard.

## Open questions

1. Should a client's decision maker, not only neon1, be able to turn the sources on? This spec says yes, since `canTriage` already lets them decide on requests.
2. The email address uses the reply domain. If clients should see a neon1.tech address, neon1-notify needs a second receiving domain.

## Not in this spec

Custom form fields (Plane's custom forms), attachments from outside, and telling the sender what was decided.
