# Report

1NEON emits coarse screen names and fixed navigation actions for the portal, demo, and walkthrough. It drops organization, project, and invoice identifiers before constructing a payload. Neo monitoring contains only the three named actions; no recordings are sent.

Checks: the focused monitoring test passed with Vitest 5.1.2 under Node 24. The workspace typecheck did not complete cleanly because the linked `node_modules` resolves stale `@1neon/domain` types from the main checkout; CI should check against the branch's own workspace packages. Browser behavior and CI are unverified here.

Second review: verify signed-in, demo, and walkthrough screen mapping, confirm no dynamic path or input content enters requests, and confirm the collector remains dormant without the configured same-origin endpoint and an active consent receipt. The existing CSP allows same-origin connections and was not changed.
