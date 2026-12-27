# Privacy and data policy

*Last updated December 27, 2026.* This edition describes four optional monitoring choices for website visits, updated regional defaults, protections for recorded text, and named events in Neo and 1NEON.

neon1 LLC ("neon1", "I", "me") runs the website neon1.tech, Neo (the assistant on the website), and the 1NEON client portal at neon1.tech/1NEON, and does technology work for clients. This policy covers all of them. The [cookie and browser storage notice](https://neon1.tech/1NEON/cookies) is part of it. [How neon1 is built](https://neon1.tech/knowledge/company/architecture/) describes the systems.

Turn website monitoring on or off in your [privacy settings](https://neon1.tech/#privacy-settings).

## What I collect, and why

### The website

There are no accounts on neon1.tech. To protect users, keep its systems secure, improve the site, and understand how people use it, neon1 monitors its public pages. The four optional choices are **visits**, **activity**, **sources**, and **returns**. The [monitoring page](https://neon1.tech/knowledge/company/monitoring/) explains what each covers.

| Choice | What it covers | Kept |
|---|---|---|
| **visits** | Pages viewed, clicks, scrolling, time on a page, load speed, errors, and form activity, without form contents. This can include where your pointer rests, repeated or unanswered clicks, idle and away time, control names and click positions, page titles and error messages, that you pasted something (never the text), how much text you copy, and which form fields you use, for how long, and whether you filled them in | 90 days |
| **activity** | Session recordings of pages as you use them | 30 days |
| **sources** | The site or campaign that brought you; your IP address, network, and connection fingerprint; approximate location (country, region, and city); and browser and device details such as language, time zone, screen, processor, and memory | 90 days |
| **returns** | A random ID in your browser to recognize a return visit | Until 90 days after your last visit, or until you turn returns off |

Each choice works on its own. With visits off and activity on, a recording can still show pages and clicks. With visits and activity both off, the page sends no optional monitoring details. You can manage the four choices under **cookies: manage** at the foot of a page or in [privacy settings](https://neon1.tech/#privacy-settings).

In the EU, EEA, UK, Switzerland, and a country that cannot be identified, all four choices start off and stay off until you allow monitoring. In California, or a US state that can't be identified, visits and returns start on. Activity, sources, and finer detail (pointer rests, repeated clicks, field use, copy and paste, idle time) wait until you press **OK** or turn on activity. Elsewhere, all four choices start on until you turn them off. Closing the notice does not count as agreement.

neon1 doesn't change what it monitors when your browser sends a Global Privacy Control or Do Not Track signal; use **cookies: manage** instead.

Recordings continue while you type. Monitoring leaves out typed, pasted, and autofilled words. Boxes you tick can appear. Fields are masked, editable areas are left out, and addresses lose anything after '?', except campaign tags.

Neo events record when the website assistant opens, when a message is sent, and when a link is followed. They contain event names, not the message or other chat text. 1NEON events hold a screen or action name, the time, and a visit ID, plus sources and return details if those are on. This includes events in the demo and walkthrough. The same choices and regional rules apply to Neo and 1NEON events. Searches you submit are counted apart from your visit, with email addresses and numbers removed, unless you've opted out. No visit or visitor ID is kept with them. Search records are kept for 90 days.

Security access logs are separate from the four choices. For each request they keep the IP address, browser, country, network, requested page or file, and response, while leaving out the page you came from, query strings, and cookies. They cover the website and 1NEON, are kept for 90 days, and only I can see them. To investigate an address, I may look it up with outside network and threat services. Website records are in my AWS account in the United States. I don't sell them or use them for advertising. The rain display settings you pick stay on your device.

A one-way digest of your IP address and the day is kept for 7 days to enforce daily limits.

### The contact form and email

When you send the contact form, your name, email address, organization, message, and, if you pick one, how you found neon1 (in your own words if you choose "Somewhere else") are emailed to my inbox (hello@neon1.tech) through Amazon's email service, with your address set as the one I reply to. The form doesn't save your message anywhere else. To stop floods, it counts messages per sender with a one-way code made from the IP address, not the address itself. Before sending, the form checks your email address the same way sign-up does (below).

Emails you send me, through the form or directly, are kept in my business email (Google Workspace) as correspondence.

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

- **Account details:** your email address, and optionally your name, job title, phone number, and profile photo.
- **Organization details:** your organization's name, and, if you add them, where it's based and a link to its website or a public page (Google, Yelp, LinkedIn). I use these to see who I'm working with.
- **Sign-in data:** your sign-in methods (an emailed code or a passkey, with an authenticator app as an optional second step; there's no password) and security events, such as sign-in times, the IP address and browser used, and when a sign-in method was added or removed. Passkeys and email codes are handled by Amazon Cognito.
- **Authenticator app key:** if you set up an authenticator app, the portal creates the app's secret key and keeps it, encrypted, so it can check your 6-digit codes. Only the portal's server reads it, you see it once during setup, and it's deleted when you remove the app.
- **Project content:** what you and your colleagues add, such as requirements, decisions, tasks, metrics, comments, and files. Every uploaded file is scanned for malware (Amazon GuardDuty) before anyone can download it, and a file that fails the scan is blocked.
- **Signatures:** when you sign the service agreement (with your case-study and naming choices, and any later change to them), approve an option, or accept a handover (including any words you leave about the work and whether I may quote them), the portal records your name, email address, the time, your IP address and browser, and a fingerprint of exactly what you signed, so either of us can later show what was agreed.
- **Invoices and payments:** invoices name your organization and the person they're billed to. When you pay online, you enter your card or bank details on Stripe's own payment page. I never see or store them. Stripe receives the amount, the invoice number, a short description naming your organization and project, and your email address, and tells the portal whether the payment succeeded. Payments by check or transfer are recorded by hand.
- **Activity records:** who changed what and when, kept as an audit trail so both sides have a reliable history of the work.

**Emails and texts.** The portal emails you what you need (invitations, sign-in codes, security notices, and invoices) and notices about the kinds of changes you choose, each of which you can turn off in your profile. If you add a mobile number and agree to texts, 1NEON first texts a 6-digit code to confirm the number is yours (only a one-way code of it is stored, and it expires in 10 minutes). After that, it texts you about the kinds of changes you choose. Each text says only that something new is waiting, with a link to sign in; it doesn't name your organization, project, or files. Changing your number turns texts off until the new number is confirmed. Frequency varies with your projects, up to 10 notices a day. Message and data rates may apply. Reply STOP to opt out or HELP for help, or turn texts off in your profile at any time. A STOP reply is recorded, and turning texts back on needs a new code. Your number and your agreement are used only to send these notices. I never sell or share mobile numbers or text consent with third parties or affiliates for their marketing.

**Neo inside the portal.** A signed-in version of Neo can help inside 1NEON, but it's turned off today. If I turn it on, I'll update this policy first. When it's on and you ask it a question, it sends your question and what it reads in 1NEON as you, such as the projects, items, options, file names, and comments you can already see, to an Anthropic model that Amazon runs in Bedrock in the United States, so it can answer. It sends nothing about organizations you can't see, nothing when you aren't asking, and it can't change anything until you approve it.

Please don't put passwords, keys, or other secrets in the portal.

### Free accounts

You can make your own 1NEON account from neon1.tech to describe your projects' needs before we work together. When you sign up, I collect:

- **What you type:** your email address, your name, which describes you best (an individual, a business by size, a technical team, a nonprofit, a school or public agency, or your own words), your organization's name (not asked of an individual, and optional if you describe yourself in your own words), and that you accepted the terms of use (with the date of the edition you saw). Optional: a link to your website or a public page, where you're based (a city and state, a state alone, or a place outside the US), and how you found neon1 (in your own words if you choose "Somewhere else").
- **Checks on what you type:** the portal looks up your email address's domain in public DNS to see that it takes mail, and compares it with a public list of temporary-mailbox services; it never contacts your mailbox. A link is checked only for its form; neon1's server never visits it. A US city is matched against a public list of US places (GeoNames) to spell it properly, and kept as you typed it if it isn't listed. None of these results are stored.
- **A bot check:** the sign-up form runs Cloudflare Turnstile, which looks at your browser and connection to tell a person from an automated script. Cloudflare receives your IP address and browser details for that check only. Turnstile runs only on the sign-up form. Cloudflare's [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/) says how Cloudflare handles that data.
- **A one-way fingerprint of your IP address,** used to limit how many sign-ups come from one place, and kept with your account's sign-up record. The address itself isn't stored.
- **What you add:** the projects, needs, comments, and files you put in the account, as in any portal account, and any assessment or call you ask for from it, which reaches me by email.

Only you and I see a free account. I use it to understand your needs, advise you, suggest options, and offer to talk. I don't add you to a mailing list. The portal emails you your sign-in codes and, if nothing in the account changes, check-ins and a final notice on the schedule below.


### Work on your own systems

Much of my work happens in your accounts and systems rather than in 1NEON. There:

- I use named accounts with the least access the job needs, and I remove my access at handover and check that it's gone.
- I look at your information only as far as the work needs, and I don't copy it to my own systems unless the work requires it and you agree.
- Your confidential information doesn't go into an AI service unless you've approved that service in writing, as [How I work with AI](https://neon1.tech/knowledge/policies/ai-use/) explains.
- Real client information never appears in a demo, a public post, or a code issue.

### Regulated data

The portal and my standard services aren't designed for health records, payment card data, or similar regulated personal data. I won't take on work involving such data until the right agreement is signed first, such as a [business associate agreement](https://neon1.tech/knowledge/templates/business-associate-agreement/) for health information.

## How I use it

- To answer you, and to communicate about the work we're doing together.
- To provide the portal: signing you in, showing your organization's projects, sending the emails and texts above, and issuing and collecting invoices.
- To keep everything secure: detecting misuse, investigating problems, and keeping an audit trail.
- To meet legal, tax, and accounting obligations.

I don't use your information for marketing or advertising, I don't use it to train AI models, and I don't use automated decision-making that affects you.

## Tests and development use made-up data

I try every change on a private test copy of the website and portal (dev.neon1.tech) that only I can reach, through its own sign-in. It holds generated, fictional data only, and I never copy real client information, accounts, or files into it. Mail it sends goes only to neon1's own addresses. The same rule applies on my own computer. The public [interactive demo](https://neon1.tech/1NEON/demo) and [guided walkthrough](https://neon1.tech/1NEON/live) also use fictional data; named monitoring events may be sent when monitoring is on.

## Who else handles it

I use a small number of service providers, all based in the United States, each only for the purpose listed.

| Provider | What it does for neon1 | What it receives |
|---|---|---|
| Amazon Web Services | Hosts the website, the portal, and Neo; stores portal data and files; scans uploads; handles sign-in; sends emails and texts; runs Neo's models (Amazon Bedrock) | Everything in the portal, website requests, contact form messages on their way to me, and questions sent to Neo |
| Stripe | Takes online payments | Your payment details, which you enter on Stripe's page, plus the amount, invoice number, a short description, and your email address |
| Google (Google Workspace) | My business email and calendar | Emails you send me, contact form messages, and bookings |
| Calendly | Booking calls from the website | What you enter when you book |
| Cloudflare (Turnstile) | Tells people from automated scripts on the 1NEON sign-up form | Your IP address and browser details while you fill in the sign-up form |

I disclose information only to these providers, outside network and threat services when investigating an address, when the law requires it, or to protect the rights and safety of people using neon1's services. If I add a provider that receives your information, I'll update this list first.

## Where it's stored and how it's protected

Portal data and files are stored on AWS in its US East (N. Virginia) region, encrypted in transit and at rest. Each organization's data is kept separate from every other organization's, and the server checks every request against the person's access. My own administrative access uses multi-factor sign-in, and keys and passwords are kept in a secure store, never in code. I keep backups and an audit trail, and I test that one organization can't reach another's data.

## How long I keep it

Clients' projects and files are never deleted on a schedule, and I never sell, rent, or advertise with what I hold. The table lists the rest.

| Information | How long it's kept |
|---|---|
| Website monitoring records | 90 days |
| Session recordings from the website | 30 days |
| Website and portal access logs | 90 days |
| Projects, items, comments, uploaded files, and projects moved to the trash | Until your organization asks me to delete them, including after our work ends. Trashed projects are hidden from everyone but kept |
| Files you delete | Removed right away, and earlier copies of deleted or replaced files are erased after 90 days |
| Database backups | 35 days |
| Signatures, issued invoices, and payments | Write-protected for seven years from the day they're made, because tax and contract law expect those records kept. Only an administrator with a special permission can shorten that |
| Audit records of sign-ins and changes | Up to 3 years, then deleted |
| Records that an email or text was delivered, or failed | 30 days |
| Portal server logs (request time, route, IP address, status, and errors, never what you sent) | 90 days |
| Neo's logs (timing, length, and errors, never the text) | 14 days |
| Contact form counters | A day after their first count |
| Free accounts (everything in them, including files, trashed projects too) | Deleted 30 days after the last change anyone in the account made, unless we're working together or I've told you I'm keeping it. Home shows the date, and **Keep it** adds 30 days to it, once. A suspended account waits for my review instead. You can ask me to delete one sooner. Check-ins come after 7 and 14 days and a final notice after 21 |
| An unconfirmed sign-up, and sign-up counters (one-way fingerprints of addresses and emails) | One day, and two days |
| Neo's question fingerprints | Ten minutes |
| An unfinished authenticator app setup | 10 minutes |
| Emails and contact form messages | As correspondence, while useful for our work or required by law, or until you ask me to delete them |
| Information copied from your systems for a project | Deleted when the project ends, unless you ask me to keep it |

## Getting a copy of your data

An administrator of your organization can download all of its data at any time from Settings with **Download everything**. You can also ask me for a copy of your own information, or your organization's, in a common format.

## Deleting your data

Your organization can ask me to delete its data, or you can ask me to delete your account, at any time. I'll delete it from the portal, and backups and earlier file copies age out on the schedule above. Signatures, issued invoices, and payments stay write-protected until their seven years end, and so does anything else the law requires me to keep. I'll tell you in writing what was deleted, what remains, and when each remaining record expires.

## If something goes wrong

If I learn that someone got to your information who shouldn't have, I'll tell you promptly, say what happened and what I'm doing about it, and give any notice the law requires. How I handle security reports is in the [security disclosure policy](https://neon1.tech/knowledge/policies/security/).

## Your choices and rights

You can view and update your profile at any time in the portal. You can also ask me to:

- give you a copy of your information, or your organization's data;
- correct or delete your information; or
- stop sending you non-essential emails or texts.

Your organization's administrator controls who can access its workspace. If a request concerns your organization's project content, I may need to involve that administrator. I'll respond within 30 days. Depending on where you live, you may have more rights under laws such as the GDPR or state privacy laws, and you can complain to your local data protection authority.

## Cookies and browser storage

The website's monitoring saves a few items in your browser, one of them a cookie for your choices, and you can turn it off (above). The portal uses only the cookies it needs to sign you in. The [cookie and browser storage notice](https://neon1.tech/1NEON/cookies) lists each cookie and saved item and how long it lasts.

## Children

neon1's services are for adults and businesses. I don't knowingly collect information from children under 13.

## Changes

When I change this policy, I update the date and say what changed at the top. If a change matters, such as a new use of your information or a new provider, I'll tell portal users by email before it takes effect.

## Contact

neon1 LLC, 418 Broadway, Ste R, Albany, NY 12207 · [privacy@neon1.tech](mailto:privacy@neon1.tech)
