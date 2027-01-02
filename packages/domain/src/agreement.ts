// packages/domain/src/agreement.ts - neon1's service agreement as a client signs it in 1NEON. The text
// and its edition travel together: a signature records this edition and a SHA-256 hash of this exact
// text, so a later edition never changes what an earlier signer agreed to.


/** The edition new signers sign */
export const AGREEMENT_EDITION = "2.9";


/** Editions whose signature covers new approvals. 2.9 says that a change is also agreed with initials, as 1NEON already worked, so a 2.8
 * signature still covers. 2.8 says how an invoice's due day is set, that data is sent on request when the
 * portal is closed, and what a deletion leaves, and takes nothing from the client, so a 2.7 signature still covers. 2.7 says "neon1" where 2.6 said "I", with the same terms,
 * so a 2.6 signature still covers approvals. 2.6 adds charging a saved card or bank account,
 * which applies only once an admin saves one under its own authorization, so a 2.5 signature still
 * covers approvals. 2.5 changed deposits, disputes, pauses, endings,
 * confidentiality, and publication choices, so an organization that signed an earlier edition signs 2.5
 * before its next approval. Approvals
 * already made keep the edition they were made under, and an earlier signer's case-study choice
 * stays "later" until an admin chooses */
export const AGREEMENT_ACCEPTED = [AGREEMENT_EDITION, "2.8", "2.7", "2.6", "2.5"];


/** Has one of these signatures signed an edition that still covers approvals? */
export const agreementCovers = (signatures: { ref: string }[] | undefined) => (signatures ?? []).some((a) => AGREEMENT_ACCEPTED.includes(a.ref));


/** The agreement's text (Markdown). Changing a word here means a new edition above */
export const AGREEMENT_TEXT = `# Service agreement

Edition ${AGREEMENT_EDITION}

This agreement is between neon1 LLC, doing business as neon1 ("neon1"), 418 Broadway, Ste R, Albany, NY 12207, and the organization named where it is signed in 1NEON ("you"), at the legal name and mailing address recorded with the signature. It covers every project neon1 does for you while it is in effect.

## How work is agreed

Each project has a proposal in 1NEON, issued in numbered revisions. A proposal lists the services, what each is worth, the rate or price, the billing schedule, and the result you'll be able to check. When your decision maker approves an option, its ID (for example 0039-r2-B) fixes that project's scope, price, and timeline. A change to the time or price is agreed in writing in 1NEON too: your decision maker, or someone whose approval limit covers it, initials the change, or your decision maker approves an option in the next revision. This agreement governs everything else. If a proposal and this agreement disagree, this agreement wins, unless the proposal names the section it changes.

## Purchases

Prices for equipment, software, and services from other vendors are estimates. You buy them yourself, in your name, unless an approval says that neon1 buys them for you. When neon1 does, you pay neon1 back exactly what it paid, shown by the receipt in 1NEON, with no markup.

## Paying

neon1 invoices through 1NEON for work performed under an approved proposal, according to its billing schedule. For estimated work, neon1 bills the hours worked at the agreed rate, every two weeks unless the proposal says otherwise. Each hour is listed in 1NEON, and the total never passes the estimate's high end unless you approve a change first. For a fixed price, set for a small, well-defined job, neon1 bills by the agreed milestones or on delivery, and that price is the whole price for the work described. Unforeseen work or purchases are agreed with you before neon1 adds them. neon1 sends the itemized record of work with each invoice, within seven days after the billing period, milestone, or delivery. Any different submission deadline needed for your payment process is agreed in the proposal before work begins.

A project usually starts with a deposit of 30% of its fixed price or the low end of its estimate. The proposal may set a different amount, or no deposit, based on the work and payment schedule.

Any required deposit is due before the work begins. It counts toward later invoices, and neon1 refunds any unearned amount when the project ends.

Each other invoice is due on the day it names, which is 15 days after it is issued unless we agree otherwise in writing, or on its charge date when it is charged to a saved card or bank account. Payment for properly performed work does not depend on you recording acceptance, and paying an invoice does not mean you have accepted the work or given up a valid claim. You can pay by bank transfer (ACH), card, check, Zelle, or wire.

An admin of your organization can save a card or US bank account in 1NEON, under the payment authorization shown there, and remove or replace it at any time. A quick fix has no deposit, so it needs a saved card or bank account. When you accept it as done, its price is held on a saved card, not taken. neon1 then reviews its final invoice, which can add sales tax and extra hours or purchases you approved, and charges it to the saved card or bank account when it issues it. The charge that day is never more than the quoted price plus the extra hours and purchases you approved in writing, and sales tax. A total above that isn't charged that day. It's charged three business days after it's issued, like any other invoice, unless you choose to pay it another way. With one saved, any other invoice except a deposit is charged to it three business days after it is issued, unless you choose to pay that invoice another way before then. An amount you dispute is not charged while the dispute is open. If a charge fails, neon1 may try once more three business days later, and then the invoice is paid another way.

If you believe an invoice includes work that wasn't agreed, performed, or delivered as required, tell neon1 promptly, in 1NEON or by email, which amount you dispute and why.

We'll work to resolve it. The undisputed amount remains payable by its original due date. neon1 won't pause work solely because an amount is genuinely disputed while we're working to resolve it.

neon1 sends a reminder the business day after an invoice is due.

If an undisputed amount becomes more than seven calendar days overdue, neon1 may pause the affected work after giving you at least two business days' written notice to pay.

When payment is received or we agree on another arrangement, neon1 resumes the work as soon as reasonably practical and confirms any changes to the schedule.

A pause doesn't cancel obligations already incurred, disable your systems, withhold your data or access, or prevent you from arranging other support.

## Review and acceptance

When the work is ready, neon1 hands it over: the agreed deliverables, the documentation, and the access you need to use and review the work. neon1 records that date in 1NEON and tells you in writing. Please review the work within 10 business days, and record your acceptance in 1NEON or tell neon1 what does not work as agreed.

If an agreed check fails, neon1 corrects the work and presents it again for review. Silence never counts as acceptance. A delay in your review does not postpone payment for properly performed work or change the agreed payment schedule.

## When neon1 is waiting on you

You give neon1 timely answers, the access the work needs, and accounts held in your organization's name. Please don't put passwords or other secrets in 1NEON.

If neon1 cannot continue because it is waiting for your access, information, decisions, or participation, neon1 tells you what it needs and how the delay affects the work.

If the delay continues for ten business days after that notice, neon1 may pause the affected work and adjust its schedule.

If it continues for thirty calendar days, neon1 may end the affected project, provided it has given you at least fourteen calendar days' written notice of the intended ending.

If you resolve the delay before the project ends, we'll agree on a reasonable revised schedule. neon1 will confirm when work can resume.

You remain responsible for work properly performed and purchases you approved. neon1 doesn't charge for unperformed work merely because the project is delayed.

## Quality and defect correction

neon1 does the work with care. neon1 fixes defects in the agreed work at no charge when you report them within 30 days of handover. A defect is something that does not work as the proposal requires. Handover happens only when neon1 has actually provided what the work needs, as described under Review and acceptance; marking a project complete doesn't start the 30 days on its own. Defects reported in that time remain neon1's to fix until they are resolved. This period does not limit rights or remedies that the law doesn't allow to be limited.

## Ownership

Once you have paid for a project, what neon1 made for you in it is yours: configurations, scripts, documents, and training material. Until then, you may use it in your business as the work intends. neon1 keeps its general know-how and the tools it had before or builds for its own use. Where your work uses one of those tools, you get a permanent license to use it in your business. Open-source and third-party software stays under its own license.

Your existing systems, data, accounts, credentials, and business records are always yours. Whatever is owed, neon1 never disables your systems, withholds your credentials or data, or deletes anything of yours. If your portal organization is suspended or closed, neon1 sends your data when you ask.

## Confidentiality

We each protect the other's non-public information and use it only for our agreed work, unless the other gives written permission.

We may share it with people who need it for the work or professional advice and are required to protect it.

This doesn't cover information that becomes public without a breach, was already lawfully known, is independently developed, is lawfully received without a confidentiality restriction, or must be disclosed by law. Where legally permitted, we tell each other before a required disclosure.

This duty continues for three years after the agreement ends. Trade secrets stay protected for as long as they remain trade secrets. Personal information, credentials, and security-sensitive information remain protected while held and sensitive, and for as long as applicable law or a separate agreement requires.

Publication requires the permission described in this agreement. Nothing here reduces protections required by law or a separate data protection agreement.

## Case studies

You choose whether neon1 may describe our work in anonymized case studies, articles, or examples. Your choice does not affect your services or their price.

- **Yes:** anonymized case studies are fine.
- **Decide later:** neon1 asks you about each project before publication.
- **No:** neon1 doesn't publish case studies about your projects.

Nothing is selected for you. Without a recorded choice, neon1 asks first.

Anonymized means that the information, alone or combined with other reasonably available information, cannot reasonably identify your organization, your people, or your customers. neon1 doesn't publish confidential information, personal information, or security-sensitive details.

## Your name and identifying material

You separately choose whether neon1 may list your organization as a client: **neon1 asks you first**, **yes**, or **no**.

A logo, testimonial, quotation, endorsement, identifiable image, or link between your name and a particular case study requires separate permission.

Someone authorized to act for your organization can change these choices at any time. If you withdraw permission, neon1 stops further use and removes the affected material from places it controls. Independent copies and archives may remain.

## Regulated data

neon1 doesn't handle health records, payment card data, or similar regulated personal data unless we sign a separate agreement for it first, such as a business associate agreement.

## Records

1NEON keeps a record of notices, handovers, review requests, acceptances, invoices, disputes, reminders, pauses, and endings, and either of us can rely on it. neon1 keeps signed agreements, approvals, invoices, and payment records for seven years as its business practice, and longer when an actual or reasonably expected dispute, investigation, or legal obligation needs them. If you ask neon1 to delete something, neon1 will, except what it must keep for those reasons and a record that the deletion was made. Copies in backups are gone within 35 days.

## Limits

Neither of us is liable to the other for indirect or consequential losses, such as lost profits. neon1's total liability for all claims about a project is limited to the fees paid and payable for that project. These limits don't apply to gross negligence, willful misconduct, a breach of confidentiality, or anything the law doesn't allow to be limited, and they never reduce what you owe for work properly performed and purchases you approved.

## Ending

Either of us may end this agreement or an individual project with fourteen calendar days' written notice, by email or a message in 1NEON. Ending a project because of client delay also follows the notice requirements above.

During the notice period, we avoid unnecessary additional work and spending.

When the project ends, you pay for work properly performed and purchases you approved that cannot reasonably be cancelled or refunded. For unfinished fixed-price work, the amount due follows the agreed milestone or partial-work values in the proposal.

neon1 sends a final statement, credits any deposit and previous payments, and refunds any unearned balance within fifteen days after final reconciliation. neon1 returns your access and credentials and hands over the work completed so far, with its records. Ownership of commissioned work follows the Ownership section.

Payment owed, ownership, confidentiality, publication choices, recordkeeping, liability limits, and obligations to correct defects reported within the agreed period continue after ending.

## Disputes and law

We will first try to settle any disagreement by talking it through. New York law governs this agreement, and disputes go to the state or federal courts in New York County, New York. Nothing in this agreement waives rights the law doesn't allow to be waived.

## Signing

neon1 works as an independent contractor, not an employee. This agreement and the approved proposals under it are our whole agreement, and it changes only by a new edition signed in 1NEON.

We agree to sign and keep these records electronically. The person signing confirms that they are authorized to sign for your organization, and their typed name in 1NEON is a signature. 1NEON keeps the exact text signed, its edition, the time, and who signed, and you can download a copy or ask neon1 for a paper one at any time.
`;


/** What a signer agrees to before their typed name counts as a signature (ESIGN and New York ESRA) */
export const SIGN_CONSENT = "I agree to sign electronically. My typed name is my signature, and I can ask neon1 for a paper copy at any time.";


/** What the person signing the agreement confirms about their authority (shown beside the consent) */
export const SIGN_AUTHORITY = "I'm authorized to sign this agreement for the organization named above.";


/** What an admin confirms when changing the choices later */
export const CHOICES_AUTHORITY = "I'm authorized to make these choices for this organization.";


/** The choices an organization makes with the agreement, in the order shown. Every option is shown
 * with the same weight and nothing is selected for the signer: each must be picked to sign */
export const AGREEMENT_CHOICES = [
  {
    id: "caseStudies", question: "Anonymized case studies of our projects",
    options: [
      { value: "yes", label: "Yes", hint: "Anonymized case studies are fine" },
      { value: "later", label: "Decide later", hint: "Ask us about each project before publication" },
      { value: "no", label: "No", hint: "Don't publish case studies about our projects" },
    ],
  },
  {
    id: "naming", question: "Our organization's name on neon1's client list",
    options: [
      { value: "ask", label: "Ask us first", hint: "" },
      { value: "yes", label: "Yes, list us", hint: "" },
      { value: "no", label: "No", hint: "" },
    ],
  },
] as const;


/** What an organization allows before anyone has chosen: nothing without asking */
export const UNCHOSEN: ChoiceValues = { caseStudies: "later", naming: "ask" };


// The signer's answers to the agreement's two choices
export type ChoiceValues = { caseStudies: "yes" | "later" | "no"; naming: "ask" | "yes" | "no" };
/** A signing form's picks so far: nothing until the signer chooses */
export type ChoicePicks = { caseStudies?: ChoiceValues["caseStudies"]; naming?: ChoiceValues["naming"] };


/** Has an organization signed any edition of the agreement? (It can change its choices from then on) */
export const agreementSigned = (signatures: { doc?: string; ref: string }[] | undefined) => (signatures ?? []).length > 0;


/** The label shown for one chosen value */
export const choiceLabel = (id: keyof ChoiceValues, value: string) => AGREEMENT_CHOICES.find((c) => c.id === id)?.options.find((o) => o.value === value)?.label ?? value;
