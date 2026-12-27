panel/verify-anyone (neon1-1NEON, ee56900ce0): still valid; conflicts yes: CHANGELOG.md, apps/api/src/lib/signins.ts; land with the related admin, amplify, aws-core, and site changes, resolving both files.
panel/verify-anyone (neon1-admin, b9333f5dba): still valid; conflicts yes: CHANGELOG.md, src/visitors.tsx; land on current dev after resolving both files.
panel/verify-anyone (neon1-amplify, 5b46bc7d45): still valid; conflicts yes: CHANGELOG.md, infra/aws/main.tf, infra/environments/dev/main.tf, packages/api/src/index.mjs, packages/core/src/visitor.mjs, tests/handler.test.mjs; resolve these files and coordinate with the portal and site branches.
panel/verify-anyone (neon1-aws-core, 036ea1bd90): still valid; conflicts no; land on current dev before consumers that need the dev privacy context.
panel/verify-anyone (neon1-site, 3e04169d25): still valid; conflicts no; land on current dev with the other visitor verification changes.
portal/chat-private-retention (neon1-1NEON, defcddad6d): still valid; conflicts no; land on current dev.
portal/invoice-paid-totals (neon1-1NEON, 2c3044c699): still valid; conflicts yes: apps/api/src/missed-payments.test.ts, apps/api/src/settle.ts; resolve both against current billing behavior.
portal/manual-discount-refund (neon1-1NEON, 6394bfc02e): still valid; conflicts yes: packages/domain/src/billing.test.ts, packages/domain/src/billing.ts; resolve both against current billing behavior.
portal/passkey-unknown-message (neon1-1NEON, 6a4bcfa3fa): still valid; conflicts yes: apps/web/src/components/Shell.tsx; resolve it against current sign-in behavior.
shared/help-faq-export (neon1-1NEON, 22aa523a16): still valid; conflicts no; land on current dev and keep generated portal copies aligned with the corpus export.
fix/privacy-switches (neon1-site, 3b75b15185): still valid; conflicts yes: scripts/not-found/page.js, src/app/public/js/amplify-consent.js, src/app/public/shared/not-found.js; resolve these files and review with panel/site-privacy-followup before landing both.
panel/site-privacy-followup (neon1-site, 3def8190e2): still valid; conflicts no; land after checking shared preference changes with fix/privacy-switches.
shared/panel-facts (neon1-site, c069269a98): still valid; conflicts no; land the test change on current dev.
fix/recordings-past-typing (neon1-amplify, 27330f46fa): still valid; conflicts yes: CHANGELOG.md, packages/core/src/visitor.mjs; resolve both against current visitor recording behavior.
fix/recordings-past-typing (neon1-site, b0a53e2a54): still valid; conflicts yes: CHANGELOG.md; resolve it and land alongside the Amplify recording change.
