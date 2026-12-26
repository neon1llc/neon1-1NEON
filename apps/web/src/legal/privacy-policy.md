# Privacy and data policy

*Last updated December 26, 2026.* neon1 LLC ("neon1", "I", "me") runs the website neon1.tech, Neo (the assistant on the website), and the 1NEON client portal at neon1.tech/1NEON, and does technology work for clients. This policy covers all of them. The [cookie and browser storage notice](https://neon1.tech/1NEON/cookies) is part of it. [How neon1 is built](https://neon1.tech/knowledge/company/architecture/) describes the systems.

Turn website monitoring on or off in your [privacy settings](https://neon1.tech/#privacy-settings). [How neon1 monitors and records activity](https://neon1.tech/knowledge/company/monitoring/) explains it on one page.

## What I collect, and why

### The website

There are no accounts on neon1.tech. To protect users, keep its systems secure, improve your experience, and see who visits and what they do there, neon1 monitors its public pages. It records:

- **Your device and browser:** the browser and operating system, language, time zone, screen and window size, and similar details, with a random ID saved in your browser so a return visit is recognized.
- **Your connection:** your IP address, network, connection details, and approximate location (country, region, and city) worked out from them.
- **Visits:** the pages you view and how you reached them, clicks, scrolling, time on a page, loading speed and errors, where your pointer moves and rests, repeated or unanswered clicks, time away from the tab, that you copied or pasted (not the words), which form fields you use, for how long, and whether you filled them in (not what you enter), how long you're idle, that a form was sent, and how much text you copy.- **Session recordings:** a replay of the pages as you see and use them. What you type is masked, Neo's panel is left out, and forms in the Knowledge Center aren't recorded.

It never records passwords, sign-in codes, payment details, or what you type, and it doesn't run inside 1NEON, its demo, or its walkthrough.

Monitoring is on unless you turn it off. Under **settings** at the foot of a page (**cookies: manage** on a few pages), each **optional** part has its own switch: **visits** (visit statistics), **activity** (session recordings), **sources** (the site or campaign you came from, your device and browser, including language, time zone, and screen, your IP address, and rough area), and **returns** (recognizing a return visit). With visits off and activity on, a visit is recorded but not counted, and the recording still shows pages and clicks. With both off, the page sends nothing about your visit. The **essential** parts stay on: **security** (security logs) and **sessions** (keeping you signed in and saving your theme and choices). If you turned off pages and actions before, all four optional switches stay off. In the EU, the EEA, the UK, Switzerland, and countries that can't be told, it stays off unless you allow it. In California, or where the region can't be told, session recordings and finer detail (pointer rests, repeated or unanswered clicks, field use, copying, pasting, time away, and idle time) wait until you press **OK**. Closing the notice isn't agreement. neon1 doesn't change what it monitors when your browser sends a Global Privacy Control or Do Not Track signal; use those settings instead.

Whatever you choose, the servers that deliver neon1.tech and 1NEON (Amazon CloudFront) keep an access log of each request for security: your IP address, browser, country and network, the page or file asked for, the page you came from, and the response. Cookies and the query string of the page or file asked for are left out. The page you came from can include a campaign or page tag, never what you typed in a search.

Monitoring records are kept 90 days, session recordings 30 days, and access logs 90 days, in my AWS account in the United States. Daily totals that name no address or visitor are kept longer. If requests look like an attack, I may keep that incident's times, addresses, and requests for up to a year, and report them to the network they came from. Only I see them. I don't sell them or use them for advertising. To protect the site, I may look up an IP address with public network and security services, such as IPinfo, ARIN, and AbuseIPDB, which then receive that address. I may also work out which organization a visit's network belongs to, checking the network's number and name, never your IP address, against public registries such as Wikidata and GLEIF. A home, mobile, VPN, or hosting network leads only to its provider, never to a person. To stop floods, a one-way code made from your IP address and the date is kept for about seven days, whatever you turn off. Your browser also saves the rain display settings you pick, on your device only.

### Stopping abuse

To stop abuse of the forms and sign-up, I may ask you to complete a short puzzle or enter a code I email you. Your browser may send counts of key presses, pointer moves, and touches, and whether it's automated, which are checked and not stored. With monitoring off, none are sent. I keep short-lived security records, listed under **How long I keep it**, and deleting them can lag by a few days. Addresses and networks are kept as one-way codes, except where I block one, log that, or receive your review request. These records are used only for security. If you were refused by mistake, email [security@neon1.tech](mailto:security@neon1.tech).

### Verify device

**Verify device** is for neon1's own devices for now: a code is sent only to neon1's owner. A browser verified that way has its visits marked with the device name given to it and left out of the website's totals. The name and date are kept for up to 400 days, until **Turn off**. Verifying also counts as confirming that email for the human check.

### The contact form and email

When you send the contact form, your name, email address, organization, message, and, if you pick one, how you found neon1 (in your own words if you choose "Somewhere else") are emailed to my inbox (hello@neon1.tech) through Amazon's email service, with your address set as the one I reply to. The form doesn't save your message anywhere else. To stop floods, it counts messages per sender with a one-way code made from the IP address, not the address itself. Before sending, the form checks your email address the same way sign-up does (below). It may email you a code to confirm the address. You can skip it, and your message arrives marked unconfirmed, unless there are signs of abuse.

Emails you send me, through the form or directly, are kept in my business email (Google Workspace) as correspondence.

I keep a private list of inquiries and booked calls so none goes unanswered. It holds the sender's name, email address, and subject, the dates, and my own status and notes, never the message itself.

### Reporting a bug and giving feedback

The [report a bug](https://neon1.tech/report-bug/) and [feedback](https://neon1.tech/feedback/) forms email me what you write, the part of neon1 you pick, and your email address if you give one. They add the page you came from (its address without anything after a "?" or "#"), your browser, window size, and theme, so I can see what you saw. A bug report can carry up to three screenshots, which are scanned for malware and attached to the email. Check that a screenshot shows nothing private before you send it. The forms count reports per sender the way the contact form does.

### Booking a call

If you book a call through Calendly, Calendly collects your name, email address, and anything you add, and sends them to me. Calendly handles the booking under [its own privacy policy](https://calendly.com/legal/privacy-notice). The booking also appears in my calendar.

### Neo, the assistant on the website

Neo answers from neon1's public pages, using a model (Qwen3 Next 80B) that Amazon runs in its Bedrock service in AWS's US East (N. Virginia) region.

- Neo's service doesn't store the text of your questions or its answers. Its logs hold only timing, length, and errors.
- Bedrock's own logging of questions and answers is turned off in my AWS account.
- To notice the same question sent over and over, Neo keeps a one-way fingerprint of it. Its question limits count visitors by a one-way code, not by IP address.
- Amazon says Bedrock doesn't use prompts or answers to train models, and that depending on the model and account settings it may keep them for abuse detection. [Amazon's Bedrock documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html) has the details.

Please don't type anything sensitive into Neo.

### The 1NEON portal

The portal is available to people invited by me or by an administrator of their organization, and to anyone who makes their own free account (below). It holds:

- **Account details:** your email address, and optionally your name, job title, phone number, profile photo, and links to your LinkedIn profile, your business's LinkedIn page, or your website. People in the organizations you belong to can see those links.
- **Organization details:** your organization's name, and, if you add them, where it's based, a link to its website or a public page (Google, Yelp), and its LinkedIn page. I use these to see who I'm working with.
- **Sign-in data:** your sign-in methods (an emailed code or a passkey, with an authenticator app as an optional second step; there's no password) and security events, such as sign-in times, the IP address and browser used, and when a sign-in method was added or removed. Passkeys and email codes are handled by Amazon Cognito.
- **Your browsers:** when you sign in, I keep a list of your browsers (name, rough location, first and last use) to warn you about a new one and let you sign it out. A random ID in your browser identifies it. If you report a sign-in with **This wasn't me**, your organization's admins and I are told. This is for security only, never linked to website monitoring.
- **Authenticator app key:** if you set up an authenticator app, the portal creates the app's secret key and keeps it, encrypted, so it can check your 6-digit codes. Only the portal's server reads it, you see it once during setup, and it's deleted when you remove the app. 
- **Project content:** what you and your colleagues add, such as requirements, decisions, tasks, metrics, comments, and files. Every uploaded file is scanned for malware (Amazon GuardDuty) before anyone can download it, and a file that fails the scan is blocked.
- **Signatures:** when you sign the service agreement (with your case-study and naming choices, and any later change to them), approve an option, or accept a handover (including any words you leave about the work and whether I may quote them), the portal records your name, email address, the time, your IP address and browser, and a fingerprint of exactly what you signed, so either of us can later show what was agreed.
- **Invoices and payments:** invoices name your organization and the person they're billed to. An admin can add billing details: a PO number, the email address of your accounts-payable team, and a tax ID. New invoices carry the PO number and that address, which also gets a copy of each invoice and of any voiding, and word when a charge is scheduled or fails. If that address belongs to someone in your organization, they get their usual notices instead. Only your organization's admins and I can see the tax ID. When you pay online, you enter your card or bank details on Stripe's own payment page. I never see or store them. An admin can save a card or US bank account with Stripe for automatic charges. 1NEON keeps its brand or bank, last four digits, and expiry, who saved it, and the authorization they agreed to, which is kept like a signature. Stripe receives the amount, the invoice number, a short description naming your organization and project, and your email address, and tells the portal whether the payment succeeded. Payments by check or transfer are recorded by hand.
- **Activity records:** who changed what and when, kept as an audit trail so both sides have a reliable history of the work, including handovers, review requests, invoice disputes, reminders, pauses, and endings. The portal also records who opened a project, an item, an invoice, a file, or the service agreement, and when. An administrator can see these records in **Download everything**.
- **Chat with neon1:** messages you send me in 1NEON's chat. Everyone in your organization can read its ordinary messages. A message marked private can be read only by its author and me, and I can read every message in your organization's chat; private doesn't mean encrypted end to end. If you edit a message, I keep up to 20 earlier versions with it. Chat messages are part of your organization's project records and are kept and deleted like them. To limit abuse, the chat counts messages per person and per network address, using a one-way code of the address, not the address itself. I may flag, mute, or ban someone from chat, and the chat mutes someone automatically for a day after repeated refused messages. Your browser keeps an unsent draft on your device.
- **Replies by email:** when you answer a 1NEON message notice by email, your reply is added to that conversation in the portal. The email itself is stored briefly so it can be read and checked, then deleted.

**Emails and texts.** The portal emails you what you need (invitations, sign-in and confirmation codes, security notices, and invoices) and notices about the kinds of changes you choose, each of which you can turn off in your profile. If you add a mobile number and agree to texts, 1NEON first texts a 6-digit code to confirm the number is yours (only a one-way code of it is stored, and it expires in 10 minutes). After that, it texts you about the kinds of changes you choose. Each text says what happened, with your organization's name, the project, who did it, and sometimes an item's title, plus a link that opens it after you sign in. It never carries amounts, message text, or files. Changing your number turns texts off until the new number is confirmed. Frequency varies with your projects, up to 10 notices a day. Message and data rates may apply. Reply STOP to opt out or HELP for help, or turn texts off in your profile at any time. A STOP reply is recorded, and turning texts back on needs a new code. I use your mobile number and text-message consent to send the notices you choose, manage opt-outs, and prevent misuse. I keep the limited records described in the retention schedule below. I never sell or share mobile numbers or text consent for another party's marketing.

**Neo inside 1NEON.** Inside an organization that has it, Neo's Project tab answers questions about that organization's own work. When you ask it something, it sends your question, the last few turns of the conversation, and the parts of your organization's projects, items, and pages, and of 1NEON's own guide and FAQ, that best fit it to a model (Qwen3 Next 80B) that Amazon runs in Bedrock in the United States. To find those parts, it turns your organization's text into lists of numbers with an Amazon embedding model and keeps them, by organization, for up to 120 days; they're deleted with your organization's data. The guide and FAQ are public text, the same for everyone, so their numbers are kept once for all organizations. It doesn't read files, comments, chat, proposals, or invoices, sends nothing about other organizations, and can't change anything. The portal doesn't store your questions or Neo's answers, and its logs hold only counts, timing, and cost. Bedrock's own logging is off, and Amazon says Bedrock doesn't use prompts or answers to train models.

**AI credit.** bright's AI tools and Neo are paid for from one balance on your neon1 account. It records each use (when, which tool, how many tokens went in and out, and the cost) and each payment, never the text. To add credit you pay on Stripe's page, as for an invoice.

Please don't put passwords, keys, or other secrets in the portal.

### Free accounts

You can make your own 1NEON account from neon1.tech to describe your projects' needs before we work together. When you sign up, I collect:

- **What you type:** your email address, your name, which describes you best (an individual, a business by size, a technical team, a nonprofit, a school or public agency, or your own words), your organization's name (not asked of an individual, and optional if you describe yourself in your own words), and that you accepted the terms of use (with the date of the edition you saw). Optional: a link to your website or a public page, where you're based (a city and state, a state alone, or a place outside the US), and how you found neon1 (in your own words if you choose "Somewhere else").
- **Checks on what you type:** the portal looks up your email address's domain in public DNS to see that it takes mail, and checks the address against neon1's blocked list and public lists of temporary-mailbox and malicious domains; it never contacts your mailbox. A link is checked only for its form; neon1's server never visits it. A US city is matched against a public list of US places (GeoNames) to spell it properly, and kept as you typed it if it isn't listed. None of these results are stored.
- **Refused addresses:** an address is refused if neon1 blocked it or its domain is on one of those lists. neon1 keeps each blocked address, with when, why, and who blocked it. If you ask for a review, on the form or at [security@neon1.tech](mailto:security@neon1.tech), your name, email address, and anything you add are kept for one year. The same checks apply to bright accounts and to invitations.
- **A bot check:** the sign-up form runs Cloudflare Turnstile, which looks at your browser and connection to tell a person from an automated script. Cloudflare receives your IP address and browser details for that check only. Turnstile runs only on the sign-up form. Cloudflare's [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/) says how Cloudflare handles that data.
- **A one-way fingerprint of your IP address,** used to limit how many sign-ups come from one place, and kept with your account's sign-up record. The address itself isn't stored.
- **What you add:** the projects, needs, comments, and files you put in the account, as in any portal account, and any assessment or call you ask for from it, which reaches me by email.

Only you, the people you add, and I see a free account. I use it to understand your needs, advise you, suggest options, and offer to talk. I don't add you to a mailing list. The portal emails you your sign-in codes and, if nothing in the account changes, check-ins and a final notice on the schedule below.

### Work on your own systems

Much of my work happens in your accounts and systems rather than in 1NEON. There:

- I use named accounts with the least access the job needs, and I remove my access at handover and check that it's gone.
- I look at your information only as far as the work needs, and I don't copy it to my own systems unless the work requires it and you agree.
- Your confidential information doesn't go into an AI service unless you've approved that service in writing, as [How neon1 uses AI](https://neon1.tech/knowledge/policies/ai-use/) explains.
- Real client information never appears in a demo or a code issue. A public post or case study describes a client's work only as the client has allowed in the service agreement: anonymized, with nothing that identifies them, or with their separate permission for anything that does.

### Regulated data

The portal and my standard services aren't designed for health records, payment card data, or similar regulated personal data. I won't take on work involving such data until the right agreement is signed first, such as a [business associate agreement](https://neon1.tech/knowledge/templates/business-associate-agreement/) for health information.

## bright

bright, at neon1.tech/bright, is neon1's place to learn and be tutored. It's in development and isn't open yet. It uses your neon1 account, so everything above about accounts, sign-in, providers, storage, and security applies to it too. This section adds what is particular to bright.

### Who can use it

- Adults can learn on their own or be tutored.
- Teens 13 to 17 can learn on their own. Tutoring turns on only once a parent or guardian is linked.
- Children under 13 join only through a parent's or guardian's own verified account. The parent gives the child a single-use sign-in code, a printed card to scan, or a sign-in name and PIN, so a child needs no email address or password. A card works for up to a year and a PIN until it's changed. Each opens only that child's account: a code for up to 30 days on that device, a card or PIN for a day at a time. A parent can replace a card or PIN, turn it off, or sign out a device at any time. bright keeps a scrambled form of the card and PIN that can't be turned back into them, and when each was last used. Scanning a card uses the device's camera, and no picture leaves the device. The parent can invite the child's other parent or guardian by email, or with a parent code that works once within 24 hours. A teen with their own account makes the code for their own parent. A person who uses a parent code sees nothing until a linked parent, or the teen, approves them by name and email. A request nobody answers is deleted after 7 days. A parent added to a child's account has the same access and choices as the first, including consent and deletion. Each is emailed when the other joins, changes or withdraws consent, or asks to delete the child's data. A parent can end their own link unless they're the only parent of a child under 13, or of a teen who is tutored or signs in with a parent's code. Consent ends with the link of the parent who gave it, and the child can't use bright until another linked parent gives theirs. Only neon1 can remove another parent, when you [ask](mailto:privacy@neon1.tech).
- From 13, a parent can give the child their own account, using the child's own email address. The child's record moves with them unchanged, and the codes, card, and PIN stop working. From 18 the learner can start this too. bright emails the parent when the child turns 13 and again the month before 18.

### Children's and teens' information

For a learner, bright holds a name, a birth month and year (to set the age group), the devices signed in, and what the learner does: lesson progress, self-checks, practice answers, skill levels, notebook entries, messages, sessions, assignments, and recaps. For a child under 13, the parent agrees to each use of the child's information separately, gets an email confirming it with a link to withdraw, and can withdraw at any time. bright keeps a record of each consent. It has no ads and no third-party analytics, never sells information, and doesn't share it except with the providers listed below. Live sessions carry audio and video through LiveKit and are never recorded. Every message between a tutor and a learner under 18 is visible to the learner's guardian, and bright has no private channel.

### Who sees what

- **You and your work.** Your notebook and pages are private to you. Only what you choose to share is shared.
- **Guardians.** A guardian of a learner under 18 sees the sessions, assignments, messages, recaps, and skill levels, and can get a weekly email of what moved. A guardian can't change a teen's work or read what the teen keeps private. A guardian's access ends automatically when the learner turns 18.
- **Tutor.** Pradeep Tathineni teaches in bright. He sees the sessions, assignments, messages, and levels of the learners he teaches. For a teen he teaches, he also sees the teen's own practice: lesson progress, self-checks, skill levels, and practice history. A teen can't hide it. A teen's notebook and pages stay private. For an adult, solo study stays private.
- **Tutoring for an adult.** A tutor can't turn tutoring on for an adult alone. It becomes an invitation the adult accepts.
- **A colleague who helps with a learner under 18** sees nothing until the learner's guardian approves. A colleague given only some subjects sees only those, and none of the messages. They see a page the learner has shared only if the tutor opens it to them.
- **Supporters** are adults an adult learner chooses, such as a family member. A supporter sees only what the learner grants, subject by subject, and nothing by default. The learner can take a grant back at any time.
- **Teachers and onlookers** are adults a guardian or an adult learner invites. Each sees only the subjects chosen for them.

### Withdrawing consent and erasure

If a parent withdraws consent for a child under 13 without asking me to erase, I erase the child's bright data 30 days later. I email the parent 7 days before, and the parent can download a copy meanwhile. Giving consent again cancels it.

A request to erase, or to download a copy, has a 14-day grace period, during which you can cancel it. Erasure removes the learner's records, files, device sign-ins, and invitations. bright keeps the consent record, a note that the erasure happened, and the security log of sign-ins and changes, which holds no lessons, messages, or notes.

A teen with their own account downloads and deletes their own data. Their guardian can download what they're able to see but can't delete it, and gets an email if the teen asks for deletion. For a child or teen who signs in with a parent's code, the parent does both. A parent can also write to [privacy@neon1.tech](mailto:privacy@neon1.tech).

### Inactive learners

If a learner hasn't studied for a while, bright emails a nudge to continue or to ask their tutor for help, after 7, 21, and 45 days. Each kind of email can be switched on or off for each person in their bright account. A minor's guardians get a copy, and their choices apply to the teen's emails too. After 12 months without study I delete the learner's bright data, after a warning at 11 months to the learner and any guardian, with a copy of their data offered first. Studying again cancels it. Accounts with tutoring on are kept while it continues. Deleting bright data never deletes the shared neon1 account.

### AI in bright

A tutor can have an AI model draft a recap or a message from the tutor's own notes. For a child under 13, that happens only if the parent chose AI drafts when giving consent. For a teen 13 to 17, it happens only once a linked parent or guardian allows it in **Family**. The parent can stop it at any time. So can the teen, in **Account**, and it then stays off until they lift it, even after they turn 18. The parent's choice ends if they leave the account. Names, email addresses, and phone numbers are removed before the text is sent to an Anthropic model that Amazon runs in Bedrock in the United States. bright's assistant is for adults only and answers from public course content. Amazon says Bedrock doesn't use prompts or answers to train models, and I don't use bright information to train them either.

## How I use it

- To answer you, and to communicate about the work we're doing together.
- To provide the portal: signing you in, showing your organization's projects, sending the emails and texts above, and issuing and collecting invoices.
- To keep everything secure: detecting misuse, investigating problems, and keeping an audit trail.
- To meet legal, tax, and accounting obligations.

I don't use your information for marketing or advertising, except anonymized case studies a client has allowed, and I don't use identifiable or confidential client information publicly without separate permission. I don't use it to train AI models, and I don't use automated decision-making that affects you.

## Tests and development use made-up data

I try every change on a private test copy of the website and portal (dev.neon1.tech) that only I can reach, through its own sign-in. It holds generated, fictional data only, and I never copy real client information, accounts, or files into it. Mail it sends goes only to neon1's own addresses. The same rule applies on my own computer. The public [interactive demo](https://neon1.tech/1NEON/demo) and [guided walkthrough](https://neon1.tech/1NEON/live) also use fictional data and run entirely in your browser.

## Who else handles it

I use a small number of service providers, all based in the United States, each only for the purpose listed.

| Provider | What it does for neon1 | What it receives |
|---|---|---|
| Amazon Web Services | Hosts the website, the portal, and Neo; stores portal data and files; scans uploads; handles sign-in; sends emails and texts; runs Neo's models (Amazon Bedrock) | Everything in the portal, website requests, contact, bug report, and feedback messages on their way to me, and questions sent to Neo |
| Pushover | Delivers alerts to my phone | Your name, your organization's name, and what kind of request or project it concerns, never your message |
| Stripe | Takes online payments | Your payment details, which you enter on Stripe's page, plus the amount, invoice number, a short description, and your email address |
| Google (Google Workspace) | My business email and calendar | Emails you send me, contact form messages, bug reports, feedback, and bookings |
| Calendly | Booking calls from the website | What you enter when you book |
| Cloudflare (Turnstile) | Tells people from automated scripts on the 1NEON sign-up form | Your IP address and browser details while you fill in the sign-up form |
| LiveKit | Carries live audio and video in bright sessions, with nothing recorded | Audio, video, shared screens, and display names during a session |

I disclose information only to these providers, when the law requires it, or to protect the rights and safety of people using neon1's services. If I add a provider that receives your information, I'll update this list first.

## Where it's stored and how it's protected

Portal data and files are stored on AWS in its US East (N. Virginia) region, encrypted in transit and at rest. Each organization's data is kept separate from every other organization's, and the server checks every request against the person's access. My own administrative access uses multi-factor sign-in, and keys and passwords are kept in a secure store, never in code. I keep backups and an audit trail, and I test that one organization can't reach another's data. I take reasonable measures to protect your information, but no system can guarantee absolute security.

## How long I keep it

Clients' projects and files are never deleted on a schedule, and I never sell, rent, or advertise with what I hold. The table lists the rest.

| Information | How long it's kept |
|---|---|
| Website monitoring records | 90 days |
| Daily website totals that name no address or visitor | Kept |
| Session recordings from the website | 30 days |
| Website and portal access logs | 90 days |
| Projects, items, comments, uploaded files, and projects moved to the trash | Until your organization asks me to delete them, including after our work ends. Trashed projects are hidden from everyone but kept |
| Files you delete | Removed right away, and earlier copies of deleted or replaced files are erased after 90 days |
| Database backups | 35 days |
| Signatures, issued invoices, and payments | Write-protected for seven years from the day they're made, as my business practice, subject to applicable obligations and legal holds. Only an administrator with a special permission can shorten that |
| Audit records of sign-ins and changes | Up to 3 years, then deleted. Removed sooner when the account or organization is deleted |
| The list of browsers you've signed in on | 180 days after last use |
| Sign-in and sign-out activity | 90 days |
| "This wasn't me" links | 7 days |
| Records of who opened a project or an item | 90 days |
| Records of who opened an invoice, a file, the service agreement, or a project marked as holding sensitive data, and of anything I open in your organization | Up to 3 years, with the audit records above |
| The email behind a reply you send to a 1NEON notice | 7 days. The reply itself stays in the conversation |
| Records that an email or text was delivered, or failed | 30 days |
| Portal server logs (request time, route, IP address, status, and errors, never what you sent) | 90 days |
| Neo's logs (timing, length, and errors, never the text) | 14 days |
| Neo's search index (lists of numbers made from your organization's text) | Up to 120 days, and deleted with your organization's data |
| AI credit records (the date, which tool, how many tokens went in and out, and what it cost, never your question or the answer) | 7 years, as payment records |
| Contact, bug report, and feedback form counters | A day after their first count |
| Emailed security codes and one-time checks | About 10 minutes |
| When a code was last sent to an address | A day |
| Abuse counters for an address or network | One to two days |
| A flag on a network, or a passed security check | 24 hours |
| A confirmed browser, so you aren't asked again | 90 days |
| An automatic block | 30 days |
| A block neon1 sets, which keeps the address itself | 180 days |
| Block logs and review requests | One year |
| A verified device's name and date | Up to 400 days, or until turned off |
| Bug report screenshots | 90 days. A copy attached to the report's email is kept as correspondence |
| My list of inquiries and booked calls | While useful for following up, or until you ask me to delete your entry |
| Free accounts (everything in them, including files, trashed projects too) | Deleted 30 days after the last change anyone in the account made, unless we're working together or I've told you I'm keeping it. Home shows the date, and **Keep it** adds 30 days to it, once. A suspended account waits for my review instead. An account that is turned off, suspended, or on legal hold is kept while that lasts, and gets a new notice with time to act before anything is deleted. You can ask me to delete one sooner. Check-ins come after 7 and 14 days and a final notice after 21 |
| A deleted account's sign-in details, security and audit records, queued notices, and unsent requests | Removed when the account is deleted. Delivery records, server logs, and backups follow their own periods |
| A protected identifier made from a deleted account's confirmed mobile number | Kept for 30 days to prevent immediate reuse in 1NEON, then deleted. It cannot be used to send messages |
| bright learner data | After 12 months without study, with a warning at 11 months. 30 days after a parent withdraws consent for a child under 13 without asking to erase, with a reminder 7 days before. 14 days after a request to erase. The consent record, a note that the erasure happened, and the security log are kept |
| What a request to delete or reset clears | Archived, closed to everyone and restorable, then deleted within 30 days of the request |
| A record that a deletion happened: when, how much was removed, and who asked | Kept |
| An unconfirmed sign-up, and sign-up counters (one-way fingerprints of addresses and emails) | One day, and two days |
| Blocked email addresses, and the record of changes to the list | Until you ask to have them removed and I agree, or they're no longer needed |
| Review requests after a refused sign-up | One year |
| Neo's question fingerprints | Ten minutes |
| An unfinished authenticator app setup | 10 minutes |
| Emails, contact form messages, bug reports, and feedback | As correspondence, while useful for our work or required by law, or until you ask me to delete them |
| Information copied from your systems for a project | Deleted when the project ends, unless you ask me to keep it |
| Chat network-address counters | Two days |
| Anything an actual or reasonably expected dispute, investigation, or legal obligation needs, such as delivery records, payment requests, and project evidence | Until it's resolved, even where the schedule above would end sooner |

## Getting a copy of your data

An administrator of your organization can download all of its data at any time from Settings with **Download everything**. It includes your billing details, and the chat with neon1, except private messages between someone else and me, which each person can ask me for. Options and invoices I'm still drafting aren't shown or included until I share or issue them, and neither is what I wrote on them before then. You can also ask me for a copy of your own information, or your organization's, in a common format.

## Deleting your data

Your organization can ask me to delete its data, and you can ask me to delete your account. Your organization can also ask for a fresh start: I clear its work and keep what it names, such as its people, settings, or shared files.

It's deleted within 30 days of the request. Until then it's archived, closed to everyone, so a mistaken request can be undone.

I remove the requested information from active use, except records I need to keep for the reasons and periods listed above. Backups, earlier file copies, delivery records, and reserved mobile-number identifiers expire on their listed schedules.

I keep signatures, issued invoices, and payment records for seven years as a business practice, and retain other information only where needed for a stated purpose, an actual or reasonably expected dispute, or a legal obligation.

I'll explain what was deleted, what remains, why, and when it is expected to expire.

## If something goes wrong

If I learn that someone got to your information who shouldn't have, I'll tell you promptly, say what happened and what I'm doing about it, and give any notice the law requires. How I handle security reports is in the [security disclosure policy](https://neon1.tech/knowledge/policies/security/).

## Your choices and rights

You can view and update your profile at any time in the portal. You can also ask me to:

- give you a copy of your information, or your organization's data;
- correct or delete your information; or
- stop sending you non-essential emails or texts.

Your organization's administrator controls who can access its workspace. If a request concerns your organization's project content, I may need to involve that administrator. I'll respond within 30 days. Depending on where you live, you may have more rights under laws such as the GDPR or state privacy laws, and you can complain to your local data protection authority.

## Cookies and browser storage

The website's monitoring saves a few items in your browser, and you can turn it off (above); one cookie remembers the look you pick. The portal uses only the cookies it needs to sign you in. The [cookie and browser storage notice](https://neon1.tech/1NEON/cookies) lists each one and how long it lasts.

## Children

neon1's services are for adults and businesses, except [bright](#bright), which welcomes learners of any age. Outside bright I don't knowingly collect information from children under 13. In bright, a child under 13 joins only through a parent's account and the parent's consent.

## Changes

This edition replaces visit counting with monitoring of the public website (device, connection, approximate location, actions, and session recordings), with a way to turn it off, and security access logs.

When I change this policy, I update the date and say what changed here. If a change matters, such as a new use of your information or a new provider, I'll tell portal users by email before it takes effect.

## Contact

neon1 LLC, 418 Broadway, Ste R, Albany, NY 12207 · [privacy@neon1.tech](mailto:privacy@neon1.tech)
