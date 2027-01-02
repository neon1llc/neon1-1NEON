// scripts/reach/rules.mjs - What a changed file means for the browser checks when it isn't code or style of the app itself, and which changes get
// the full run before they ship whatever the map says: sign-in, payments, privacy, saved records, and code shared with other products.


/** Files no browser check loads. The unit tests, the builds, and the Terraform checks run on every change and read these */
export const UNFELT = [
  /\.test\.(ts|tsx|mjs|sh)$/, /(^|\/)[^/]+\.md$/, /^(LICENSE|NOTICE|CHANGELOG\.md|README\.md|\.gitignore|\.gitleaksignore|\.trivyignore|\.editorconfig|\.gitattributes|\.refs-ignore|\.conventions\.json|\.tflint\.hcl)$/,
  /^docs\//, /^infra\//, /^apps\/api\/(eval|contracts)\//, /^apps\/api\/src\/(cases|old-records|scripts|test|testing|offline)\//,
  /^apps\/api\/(build\.mjs|bundle\.ts|vitest\.config\.ts)$/,
  // The release machinery. ci.yml and states.yml start the browser checks, so they are not here
  /^\.github\/(cicd\.json|dependabot\.yml|release[\w.-]*\.sh|workflows\/(commit-email|conventions|corpus-sync|deploy|dev|dev-sync|release-control|shared-packages|shared-versions|nightly)\.yml)$/,
  /^scripts\/(api-doc|apply-stack|bump|check-|clear-|corpus|css-unused|dev-current|dev-distribution|help|legal|old-records|perf-|preview|rebuild-|reset-|restore-drill|served-tokens|ship-lambdas|sign-ins|trin-help|vetting-data|walkthroughs-proof|web-build-budget|size-baseline|widths-baseline|radius-baseline)/,
  /^theme-lint/,
];

/** A check's own files: a change to one runs that check whole. null is the check of the file's own name */
export const CHECKS = [
  [/^layout\/chaos(\.mjs|\/)/, "chaos"], [/^layout\/(check|line|siblings|press|pictures|sweep|roll|first-load|no-scripts|motion|print|whole-load|scale|size-stress|menu-fit|brand-still|states)\.mjs$/, null],
  [/^a11y\/(portal|journeys|open-board|screens|keys|flows)\.mjs$/, null], [/^scripts\/walkthroughs\.mjs$/, "walkthroughs"], [/^a11y\/findings-baseline\.json$/, "portal"],
  [/^layout\/exceptions\.mjs$/, "check press"], [/^layout\/findings\.mjs$/, "check screens keys"], [/^a11y\/serve\.mjs$/, "journeys open-board"],
  // Run by hand, never in CI
  [/^layout\/(add-to-calendar|calendar-feed|playback|dates-held|theme-shots)\.mjs$|^layout\/sync-site\.sh$/, ""],
];

/** Changes that get the full run first: [pattern, what it is]. Only code that really differs counts, so a comment or a type doesn't */
export const CAREFUL = [
  [/^apps\/api\/src\/(auth|factors|machine|inspect|totp)\.ts$|^apps\/api\/src\/routes\/(auth|factors|members|signup|security|calendar-feed)\.ts$|^apps\/api\/src\/handlers\//, "sign-in and access"],
  [/^apps\/api\/src\/lib\/(assurance|claim-signup|clean-account|devices|edge|formgate|guards?|idle|links|origins|pass|passforget|passkeys|read-access|refusals|secrets|session-choice|signin-unavailable|signinlimit|signins|signs|vault|verify|viewer|allowed|calfeed)\.ts$|^apps\/api\/vendor\//, "sign-in and access"],
  [/^packages\/domain\/src\/(access|secrets)\.ts$|^apps\/web\/src\/(lib\/(signin|signout|signup|invite|invitations|devuser)|components\/(account-safety|passkey-note|sign-up|sign-out-button|member-acts|calendar-addresses|calendar-subscribe|confirm))\.tsx?$/, "sign-in and access"],
  [/^apps\/api\/src\/(charges|disputes|payments|proposals|refunds|reversals|settle|devpaymethod)\.ts$|^apps\/api\/src\/routes\/(billing|contract)\.ts$|^apps\/api\/src\/lib\/(once|payablesmail|paymentalert)\.ts$/, "payments"],
  [/^packages\/domain\/src\/(autopay|billing|proposal|agreement|pause-spans)\.ts$|^apps\/web\/src\/components\/(billing|bill-details|pay-method|reverse-payment|dispute|contract)\.tsx$/, "payments"],
  [/^apps\/api\/src\/(after-report|retire)\.ts$|^apps\/api\/src\/routes\/(export|mydata|suspensions|trin|chat)\.ts$|^apps\/api\/src\/lib\/(bright-erased|export-pages|seen-text)\.ts$|^apps\/api\/src\/trin\/.*\.ts$/, "privacy and client data"],
  [/^packages\/domain\/src\/(audit|suspension)\.ts$|^apps\/web\/src\/(legal\/|pages\/legal\.tsx$|lib\/(crash|export-build|export-disk|export-plan|export)\.ts$|components\/suspend\.tsx$)/, "privacy and client data"],
  [/^apps\/api\/src\/store\//, "saved records"],
];
