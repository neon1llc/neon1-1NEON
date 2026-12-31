# Privacy in 1NEON

What the 1NEON portal and free accounts hold, who gets it, and how long it stays.

*Last updated January 1, 2027.*

> [!summary] Summary
> - Clients' work is kept until they ask for deletion.
> - Free accounts are deleted 30 days after the last change, with a warning first.
> - Card and bank details go to Stripe, not neon1.

Part of the [Privacy and data policy](https://neon1.tech/knowledge/policies/privacy/), which also applies to 1NEON.

## The portal

For people neon1 or an organization's admin invite, and [free accounts](https://neon1.tech/knowledge/policies/privacy-1neon/#free-accounts). Don't put passwords, keys, or other secrets in it.

| What it holds | Includes |
|---|---|
| **Account** | Email; optionally name, job title, phone, time zone, and LinkedIn or website links, which people in your organizations see |
| **Organization** | Name; optionally location, website or public page (Google, Yelp), and LinkedIn page, so neon1 knows who it is working with |
| **Sign-in** | Emailed code or passkey (Amazon Cognito), optional authenticator app, no password, and security events: times, failed tries, rough location, browser, method changes. The authenticator secret is encrypted, shown once, and deleted with the app |
| **Your browsers** | Name, rough location, first and last use, random ID: to warn of a new one and sign it out, never linked to website monitoring |
| **Calendar address** | Only if you choose **Subscribe**: a fingerprint of your private address, when it was made, and when a calendar last read it, to the hour. The address shows the dates you can see, as titles and days, to anyone who holds it, and the calendar service you give it to reads them under its own privacy policy. Turn it off or replace it at any time |
| **Project content** | Requirements, decisions, tasks, metrics, comments, files. Uploads are malware-scanned (Amazon GuardDuty) before download, and a failed file is blocked |
| **Signatures** | Agreement (with case-study and naming choices and later changes), option approvals, handovers (with your words and whether neon1 may quote them): name, email, time, IP address, browser, fingerprint of what you signed |
| **Activity** | Who changed what, who opened a project, item, file, invoice, or agreement, who downloaded everything (noted once an hour for each sign-in), who signed in or out, what was refused, and when, including handovers, reviews, disputes, reminders, pauses, and endings. Admins get it in **Download everything** |

**This wasn't me** on a sign-in tells your admins and neon1.

## Invoices and payments

- Invoices name your organization and the person billed. Admins can add a PO number, accounts-payable email (which gets copies and payment notices), and tax ID (seen only by admins and neon1).
- You pay on Stripe's page; neon1 never sees or stores card or bank details. Stripe gets the amount, invoice number, a description naming your organization and project, and your email, and reports whether it succeeded.
- For automatic charges, an admin saves a method with Stripe. 1NEON keeps brand or bank, last four digits, expiry, who saved it, and the authorization, kept like a signature.
- Checks and transfers are recorded by hand.

## Chat, emails, and texts

- **Chat.** Your organization reads ordinary messages; a private one only its author and neon1, not encrypted end to end. neon1 can read all of them. Edits keep up to 20 versions. Messages are project records, kept and deleted like them.
- **Chat limits.** Counted per person and network address (one-way code). neon1 may flag, mute, or ban; repeated refusals mute for a day. Drafts stay in your browser. A reply by email joins the conversation.
- **Email.** What you need (invitations, codes, security notices, invoices) and change notices you can turn off.
- **Texts**, only if you add a number and agree: up to 10 a day with organization, project, who, what happened, sometimes an item's title, and a sign-in link. Never amounts, message text, or files. A 6-digit code (stored only as a one-way code, expiring in 10 minutes) or a YES reply confirms each number. Where offered, sign-in codes can come by text too. Rates may apply. Reply HELP for help or STOP to opt out, which is recorded and needs a new code to undo, or turn them off in your profile. Your number and consent are used only to send these, manage opt-outs, and prevent misuse, and are never sold or shared for others' marketing.

## Neo inside 1NEON

Where turned on, Neo's Project tab answers from your organization's work.

- Your question, recent turns, and matching parts of your projects, items, pages, and 1NEON's guide and FAQ go to a model (Qwen3 Next 80B) in Amazon Bedrock in the United States.
- An Amazon model turns text into numbers to find matches, kept per organization up to 120 days and deleted with your data.
- It reads no files, comments, chat, proposals, or invoices, sees no other organization, and changes nothing.
- Questions and answers aren't stored; logs hold counts, timing, and cost. Bedrock's logs hold none of your words, and Amazon says it doesn't train on them.
- **AI credit:** each use of Neo or bright's AI tools (time, tool, tokens, cost) and each payment on Stripe's page are recorded, never the text.

## Free accounts

Make one from neon1.tech to describe your projects' needs before we work together.

| At sign-up | What happens |
|---|---|
| **You type** | Email, name, who you are, organization (optional for individuals), acceptance of the terms (with edition date). Optional: website, location, how you found neon1 |
| **Checks** | Your email domain is looked up in public DNS and, with the address, checked against neon1's blocked list and public lists of temporary and malicious domains; your mailbox is never contacted. Links are checked for form only, never visited; a US city is matched against GeoNames. Results aren't stored |
| **Refused addresses** | Kept with when, why, and who. Review requests keep your name, email, and additions a year. bright and invitations are checked the same way |
| **Bot check** | Cloudflare Turnstile, on the sign-up form only, gets your IP address and browser details to tell people from scripts ([Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)) |
| **Signs of a program** | Each request is checked as it arrives, using its browser and network details and how often the same sender asked, repeated a request, or was refused in the last minute. This check refuses nothing, and keeps only hourly totals that name no one, for about 13 months |
| **IP fingerprint** | A one-way code, kept with your sign-up, limits sign-ups; the address isn't stored |
| **What you add** | Projects, needs, comments, files, and first read or call requests, which reach neon1 by email |

Only you, people you add, and neon1 see a free account. neon1 uses it to understand your needs, advise, suggest options, and offer to talk. No mailing list. You get sign-in codes and, if nothing changes, check-ins and a final notice.

## Work on your own systems

Much of neon1's work happens in your accounts, not in 1NEON:

- Named accounts with the least access the job needs, removed at handover and checked.
- neon1 looks only as far as the work needs, and copies nothing to its systems unless the work requires it and you agree.
- Your confidential information goes into no AI service you haven't approved in writing ([how neon1 uses AI](https://neon1.tech/knowledge/policies/ai-use/)).
- No real client information in demos or code issues. Public posts and case studies follow the service agreement: anonymized and unidentifiable, or with your separate permission.

## Regulated data

The portal and standard services aren't designed for health records, payment card data, or similar regulated data. neon1 takes such work only after the right agreement is signed, such as a [business associate agreement](https://neon1.tech/knowledge/templates/business-associate-agreement/).

## Monitoring inside 1NEON

neon1's website monitoring also runs in 1NEON, its sign-in screen included, to find what's confusing or broken and to protect it. It keeps only the shape of a screen: what kind of screen it is, pointer, presses, scrolling, timing, errors, that something was filled in, pasted, copied, or sent, that Neo was opened, asked, or answered, and a recording with every word, name, image, and record ID left out. It isn't linked to your 1NEON account, but if you connected this browser to your email, its visits here are known as yours too.

Your [privacy choices](https://neon1.tech/#privacy-settings) turn it off. It never runs here in the EU, EEA, UK, Switzerland, California, or where the country or region can't be told. [The Privacy Policy](https://neon1.tech/knowledge/policies/privacy/#visiting-neon1-tech) says what else goes with a visit and how long it's kept.

## How neon1 uses your information

- To answer you and talk about our work.
- To run the portal: sign-in, your organization's projects, emails and texts, invoices.
- To stay secure: detecting misuse, investigating problems, keeping an audit trail.
- To meet legal, tax, and accounting obligations.

No marketing or advertising (except anonymized case studies you've allowed), no identifiable or confidential client information made public without separate permission, and no AI training. Refused sign-ups and limits against abuse are automatic; ask and neon1 will review one.

## How long 1NEON data is kept

Clients' projects and files are never deleted on a schedule.

| Information | Kept |
|---|---|
| Projects, items, comments, uploads, and trashed projects (hidden but kept) | Until your organization asks for deletion, even after our work ends |
| Files you delete | Removed at once; earlier copies of deleted or replaced files, and their names in storage, erased after 90 days. Activity records still name them, for the time below |
| Database backups | 35 days |
| Signatures, issued invoices, payments, and the project record behind them (decisions, updates, proposals, constraints, time, agreements) | Write-protected seven years (neon1's business practice, subject to obligations and legal holds); only an administrator with special permission can shorten it |
| Audit records of sign-ins, sign-outs, downloads of everything, and changes, including the names of files added, moved, opened, or deleted | Up to 3 years; sooner if the account or organization is deleted |
| A second copy of audit records and of account activity, sign-ins included: IDs, action, time, and a fingerprint of the entry, never names | Locked for 90 days and kept one year, even after a deletion |
| Opens of an invoice, file, agreement, or sensitive-data project, and of the projects and items neon1 opens in your organization | Up to 3 years; projects and items neon1 opens in a free account, 90 days |
| Other opens of projects and items | 90 days |
| Your browser list | 180 days after last use |
| Your account's sign-ins and sign-outs, failed tries, and refused requests | 90 days |
| "This wasn't me" links | 7 days |
| A request to delete your account, and that you made it | Up to 3 years; sooner if the account is deleted. The email is kept as correspondence |
| Unfinished authenticator setup | 10 minutes |
| Email replies to notices | 7 days; the reply stays in the conversation |
| Email and text delivery records | 30 days |
| Server logs (time, page or route, IP address, browser, country, network, status, errors, never content) | 90 days, or up to a year after an attack |
| Crash reports: when a page breaks, the time, the kind of error, the lines of neon1's code, the type of page, and your browser's name and version. The report never holds what was on the page, your name, or your account. Sending it is a request like any other, so the server logs above keep its IP address | 90 days, or up to a year after an attack |
| Chat network-address counters | Two days |
| AI credit records (date, tool, tokens, cost, payments) | 7 years, then erased within about a month. Credit you bought and haven't used stays yours, as one balance |
| Information copied from your systems | Deleted when the project ends, unless you ask neon1 to keep it |
| Unconfirmed sign-up; sign-up counters | One day; two days |
| Blocked addresses | Until no longer needed, or you ask and neon1 agrees |
| The list's change record, refused sign-up review requests, and an address let in after a review | One year |

**Free accounts** and everything in them are deleted 30 days after anyone's last change, unless we're working together or neon1 has told you it is keeping it. Home shows the date; **Keep it** adds 30 days, once. Check-ins come after 7 and 14 days, a final notice after 21. Suspended accounts wait for neon1's review; turned-off, suspended, or legally held ones are kept meanwhile and warned before deletion. You can ask neon1 to delete one sooner.

Anything an actual or reasonably expected dispute, investigation, or legal obligation needs (such as delivery records, payment requests, and project evidence) is kept until resolved, even past these times.
