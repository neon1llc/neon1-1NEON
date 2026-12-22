# TSP-E12: A Wi-Fi quick fix paid by a saved card

Harbor Lane Bakery (6 staff, 1 shop), tech support, simple, core workflow, 2027-04-05 to 2027-04-12.

A bakery's card reader keeps dropping off the Wi-Fi. Pradeep quotes a fixed-price quick fix. The owner signs the agreement, saves a card when the approval asks for one, and approves. Nothing is charged at approval. Accepting the fix holds the quoted price on the card; Pradeep reviews the final invoice and issues it, which takes the amount from the hold, and the invoice shows paid.

Replay: not yet. Saving the card goes through Stripe's hosted page, which the replayer can't drive (event 14 `want`). `apps/api/src/autopay.test.ts` covers the same path with Stripe stubbed.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Rosa Delgado, Owner | admin | sponsor, decision_maker | At the shop 5am to 1pm, reads email after the lunch rush |
| Pradeep Tathineni | super | lead_engineer |  |

## What it checks

1. Approving a quick fix with no saved card or bank account is refused (409 `pay_method_needed`), and the page offers to save one.
2. Saving records the method, who saved it, and the authorization's edition (`billing.method_saved`).
3. Approval charges nothing. Accepting the fix holds the price on the saved card (`payment.held`) and leaves the final invoice as a draft. Issuing the reviewed invoice takes it from the hold and records the payment, so the invoice email is the receipt.
