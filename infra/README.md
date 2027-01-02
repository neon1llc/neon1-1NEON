# 1NEON infrastructure

Production runs at `neon1.tech/1NEON` in us-east-1. This folder owns everything behind the edge: the app and documents buckets, the DynamoDB table, Cognito, the API, SES, and alarms. The neon1.tech CloudFront distribution and its `/1NEON` behaviors live in `neon1-aws-core/site` and read two SSM parameters this stack publishes.

```text
modules/
  hosting/        SPA bucket, readable only by the neon1.tech distribution
  data/           single DynamoDB table (PITR, TTL, deletion protection)
  storage/        client documents bucket, optional GuardDuty malware scanning
  mail/           SES on notify.neon1.tech (DKIM, MAIL FROM, DMARC)
  auth/           Cognito Essentials: email codes, passkeys, Google
  api/            HTTP API; API, worker, erased (bright asks it to end a sign-in), and pre sign-up Lambda functions; least-privilege roles
  observability/  alarms to email, monthly budget
  records/        locked copies of signed and billing records
  audit-copy/     the audit trail's second copy, in a locked bucket the API can't reach
  sms/            toll-free number and opt-out list
  machine-auth/   dev only: automation signs in as a test identity
envs/dev/         dev.neon1.tech/1NEON; state at s3://neon1-tfstate/1neon/dev/terraform.tfstate
envs/prod/        neon1.tech/1NEON; state at s3://neon1-tfstate/1neon/prod/terraform.tfstate
```

Each environment's values are in its `terraform.tfvars`, and `variables.tf` says what each one does. `scripts/check-infra.sh` runs the checks CI runs, with no AWS access.

## First-time setup

1. Apply `neon1-aws-core/github` by hand for the `github-1neon-terraform` and `github-1neon-deploy` roles, and set their ARNs here as the repository variables `AWS_TERRAFORM_ROLE_ARN` and `AWS_DEPLOY_ROLE_ARN`.
2. Apply this stack: `terraform -chdir=infra/envs/prod init && terraform -chdir=infra/envs/prod apply`.
3. Apply `neon1-aws-core/site`, which reads this stack's SSM parameters for the `/1NEON` behaviors.
4. Run the `deploy` workflow twice on `main` to ship the functions and the app.
5. Confirm the alarm subscription email, and activate the `Project` cost allocation tag for the budget.

## Optional switches

Set these in `envs/prod/terraform.tfvars`.

- `google_client_id`, with the secret in SSM SecureString `/1neon/prod/google_client_secret`, turns on Google sign-in.
- `malware_scan = true` turns on GuardDuty scanning for the documents bucket. Turn it on before the first client upload.
- `worker`, in each environment's `main.tf`, has the worker function do resets and their undo. Apply this stack so the function exists, deploy so it holds the API's code, then set it to `true` and apply again. Until then the API does them inside the request, 28 seconds at most.

## Notes

- One workflow, `.github/workflows/deploy.yml`, releases `main` in two runs started by hand; a push to `main` deploys nothing. The first run's gates never touch AWS: a full-history secret scan, the app typecheck, tests, and production build, the Terraform format and validate checks, the walkthroughs, and an upload of the built API and web app with the commit and lockfile digest. When all of them pass, the `ship` job plans this stack, lists what would change by name, and prints an approval. The second run takes the approval. It applies the plan only if it is the same (`scripts/apply-stack.mjs`), then ships the Lambda code and the web app from the first run's artifact, so what ships is what was tested. A deletion of anything that holds people's data or sign-ins (`keep` in `infra/deploy.json`) stops it, and is done by hand. `ship` sits alone in the `release-prod` concurrency group (a running release is never cancelled), so two releases cannot interleave. Terraform ignores code changes on the functions.
- Production Terraform is on by default and needs `AWS_TERRAFORM_ROLE_ARN`; a release without it fails rather than quietly shipping only the app. To ship the app alone on purpose, check `skip_terraform` in both runs, or set the repository variable `SKIP_PRODUCTION_TERRAFORM` to `true`. The `ship` job stays off until `AWS_DEPLOY_ROLE_ARN` exists, while the gates still run.
- Gmail's Copy code button and code card can't be turned on from the email, and Google publishes no rule for them. In tests (November 2026), plain messages from notify.neon1.tech that passed DKIM, SPF, and DMARC got neither, including 6-digit codes laid out like a retailer's email that did get both. Sender trust is the likely difference, unproven. Gmail's verified checkmark needs BIMI with a paid mark certificate, which isn't known to add the button. Sending codes from our own function to put the code in the subject didn't help either.
- Cognito can't require MFA in a pool whose first factor is an email code, so the API requires a passkey or authenticator app for admin actions instead.
- Text notices come from the `sms` module: a toll-free number and its opt-out list (AWS handles STOP and HELP replies). US carriers deliver nothing from a number until its toll-free registration is approved. `texts_live` controls whether the portal offers texts: while false, the API gets no sending number and the profile says texts aren't available. It's `true` in dev and `false` in production. People confirm their number with a texted code before any notice goes to it.
- Notifications and invitations are queued in the table and sent by the API function on a once-a-minute EventBridge schedule (`modules/api`), which also finishes file uploads whose malware scan completed. The same schedule starts a second run for the passes over every organization (charges, reminders, suspensions); one cut short keeps its place in the table (`apps/api/src/lib/pass.ts`). The `outbox-age` and `outbox-failed` alarms cover a stuck queue and messages that gave up. Each pass keeps to one deadline taken from the function's remaining time; a large notice that runs out of time resumes on the next pass, skipping recipients already accepted. Delivery is at least once: a message the provider accepted can be sent again if its receipt wasn't saved, and the worker logs those resends as possible duplicates. `split_passes` turns the second run on. It's on in dev and production: turn it off, and let that deploy finish, before any rollback to code older than the `pass` event field.
- The audit copy's bucket is locked, so an apply that removes it fails while it holds entries. To go back, restore the app and leave the Terraform as it is (`skip_terraform`).
- The authenticator app's secret keys are created by the API and stored in the table (encrypted at rest), not in Cognito; the privacy policy says so. With `seal_totp` on they are also sealed with a key from Parameter Store before they are saved. Turn it on in a later apply than the release that first opens sealed ones, and never go back to code before that release (`ROLLBACK_BLOCKED` in `release-control.yml` already refuses it).
- The API's own secrets (the one CloudFront sends, and the key a deleted account's number is held under) are in the function's settings until `read_secrets` is on; then the settings name them and the function reads them from Parameter Store as it starts. The same switch gives sessions a key of their own (`session_key`): it seals the refresh tokens kept for signing a device out, signs the cookie between sign-in steps, and keys the counters that name an address, where the CloudFront secret did the first two and the counters had no key. It's on in dev and production. To turn it on elsewhere, add `read_secrets = true` to the `api` module in that environment's `main.tf`, and keep to this order:
  1. First a release whose code can read them, applied with the switch off. That apply makes the two new parameters and the permission to read them, and changes nothing the function does.
  2. Then the switch, in a later apply, dev before production. In production, raise `ROLLBACK_BLOCKED` in `release-control.yml` in the same commit to the last release without `apps/api/src/lib/secrets.ts`, and name `read_secrets` in its reason (a test holds this): restoring an older release keeps today's Terraform, and older code can't start without the secret in its settings.
  3. Watch `/1NEON/api/health` after the apply. A function that can't read the CloudFront secret doesn't start. Without the session key or the held-number key it starts and logs an error: sessions then go by the CloudFront secret as before, a deleted account's number isn't held, and deleting a free account that has a number waits until the key is back.
  4. To go back, turn the switch off and apply, before any older code. Sessions saved while it was on are still ended by 1NEON when signed out, but their Cognito token is no longer revoked one by one (the log says so); **Sign out everywhere** still ends them at Cognito. The same holds after `session_key_version` is raised. Counters start again each time the key changes, and a sign-up waiting for its code is matched to its newest answers.
- With `read_secrets` on, replacing the CloudFront secret no longer refuses everyone at once: the last one still counts for a day. Apply the edge stack (`neon1-aws-core`) inside that day; after it every request is refused. While CloudFront still sends the last one the API logs an error every ten minutes. Don't replace it twice in a day, don't change that parameter in any other way meanwhile (each change is a new version, and only the one before counts), and don't turn the switch off until the edge sends the new one.
- Sign-in is moving to a Cognito client with a secret, which the API holds. Cognito can't give one to the client in use, so there are two for a while, and `signin_move` in an environment's `main.tf` says where the move stands. Change it one step at a time, one apply each, dev before production:
  1. `off` makes the second client, its secret in Parameter Store, and the permission to read it. The API uses none of it. The plan must show the first client neither replaced nor destroyed.
  2. `old`: the API knows both clients. New sign-ins still use the first. Look for "secret missing" in the log before going on.
  3. `new`: new sign-ins use the second. In production, raise `ROLLBACK_BLOCKED` in the same commit to the last release without `apps/api/src/lib/signin-clients.ts`, and add `signin_move` to its reason beside `read_secrets` (a test holds the number). Leave it raised after going back to `old`. People already signed in stay so: a renewal token from the second is kept with `2.` in front, and one without belongs to the first. A sign-in under way at that minute starts again. To go back, set `old`. Never set `off`, and never restore a release without `apps/api/src/lib/signin-clients.ts`, once anyone has signed in this way: it can't read their cookies, so they would be signed out.
  4. `renew_only`: the first client only renews the sign-ins it began. Keep a browser signed in from before `new`, with Google in production, and check within the hour that it stays signed in past 15 minutes and still lists its passkeys. Its cookies are kept if it doesn't, so going back signs it in again. To go back, set `new`, then `old`.
  5. 31 days later nobody is signed in through the first client. A device's stored renewal token can be kept 31 days past its last use, so wait 65 days from this step before taking the client out. Going back to `old` starts the count again.
- `malware_scan` is on in production, so the documents bucket refuses reads of any object until GuardDuty tags it clean.
