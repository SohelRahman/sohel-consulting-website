# Current engineering handover — 2026-11-29

## Latest verified transaction — local MFA Worker/D1 coverage

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

On `current-focus-development`, added `scripts/test-admin-mfa-d1.mjs`, `wrangler.mfa-test.toml`, and the validation-workflow step. The actual Wrangler local Worker and D1 suite passed after applying migrations 0001–0020. It covers enrollment, TOTP, challenge purpose/expiry/replay, concurrent factor consumption, injected database rollback, recovery-code single use, reset/password/factor checks, session revocation, audit persistence and limited-role RBAC. Four concurrent challenge races produced three conditional-batch 409 rejections and one early-reader 401 rejection; exactly one factor/session succeeded per race.

The Page Builder Worker/local-D1 regression, all 14 Node tests, all four Python SQLite tests, syntax checks, site validation and `git diff --check` passed. Ruby workflow-YAML parsing could not run because Ruby is unavailable. Cleanup was reported by both local D1 runners. No Preview/Production mutation, deployment, push or current-commit CI occurred. Local evidence does not satisfy authenticated Preview acceptance.

Next: verify safe GitHub synchronization/Workers Builds behavior, then obtain explicit authorization for controlled Preview MFA/RBAC acceptance. Preserve local commits; no forced update or merge.

## Superseded MFA/RBAC preflight checkpoint — 2026-11-29

Reviewed `src/worker.js`, MFA migrations `0019`/`0020`, current test scripts and the acceptance plan at local commit `669a685085cd4ed5a31b6c5a5732b61ffbe0ce0b` on `current-focus-development`. The implementation uses signed five-minute purpose-bound challenges, persistent nonce state, conditional D1 batch claims for a challenge plus TOTP counter or recovery code, password-plus-factor MFA reset, `session_version` revocation, role permission gates, and separate audit inserts. `pages.manage` satisfies the matching `.view` gate; RBAC 403s and challenges rejected by the early challenge reader do not create audit rows.

Local checks passed: Worker/shared-JS syntax, site validation (29 HTML files), 14 workflow Node test scripts, and four SQLite Python scripts under Python 3.13.17. `scripts/test-admin-api-auth.mjs` passed 66 scenarios using mocked D1; `scripts/test-admin-mfa-challenge.py` passed its SQLite migration/model assertions. `scripts/test-page-builder-d1.mjs` could not start because Wrangler is unavailable; its runner reported cleanup of the disposable temp D1 directory. No MFA Worker-handler/local-D1 suite exists. No Preview/Production resource was accessed or changed; no authenticated Preview acceptance or current-commit CI was run. Existing CI #46241124254 applies to the earlier `9df5a9f` baseline only.

Next priority: add and verify an actual MFA Worker/local-D1 integration suite using `wrangler.test.toml` and temporary local persistence when Wrangler is available; then conduct only the explicitly approved, version-pinned Preview preflight/acceptance.
## Current verified status — 2026-11-29

Evidence baseline: repository commit `9df5a9feb7ed758963062dd5b686e915ee2f9749` on `current-focus-development`; development validation [run #46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254) completed successfully for that commit.

Documentation reconciliation commit: `e35595973251567cff1b20fa0ab0be9e05fa6486`. Development CI push validation [#46240856215](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46240856215) and PR validation [#46240851515](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46240851515) both passed all 29 workflow steps, including the Page Builder local Worker/D1 integration suite and existing regression checks. Local documentation checks passed: `node scripts/validate-site.mjs` (29 HTML files; local links and inline JavaScript syntax), inline consistency assertions for all six status documents/AGENTS/history, and `git diff --check`. This transaction changed documentation only; no Preview/Production resource was accessed or changed.

- **MFA implementation:** Worker code enforces MFA completion for administrator sessions, stores purpose/expiry/single-use challenge state, conditionally consumes TOTP/recovery factors and revokes sessions. Migrations 0019 and 0020 define this state. Preview migration 0020 was applied and verified by [run #46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492). The owner reported a successful fresh password-plus-authenticator sign-in on Preview; concurrent replay, recovery-code single-use, reset/revocation and limited-role RBAC acceptance remain open.
- **Page Builder:** create/save/publish/delete and related CMS/version/audit writes use D1 batches. The local suite invokes actual Worker handlers against disposable Wrangler local D1 with repository migrations and asserts persistence, cleanup and failure rollback. It covers duplicate slugs, missing-page operations and immutable language. CI includes that suite.
- **Evidence boundaries:** unit/source/mock tests, SQLite tests, Wrangler local D1 tests, GitHub CI and Preview checks are distinct evidence. The local D1 suite makes no remote calls. Public Preview HTTP/responsive smoke passed for four pages; this does not establish Page Builder browser acceptance. No Production acceptance is recorded.
- **Known gaps:** Page Builder has no revision token or conflict response; concurrent valid writes can both succeed and the last D1 batch to commit remains. Limited-role Preview authorization/data isolation and Page Builder browser workflows are not accepted. Broader bilingual accessibility/browser checks and formal ASVS Level 2 assessment remain incomplete.

Older pending statements below are historical checkpoints and are superseded only where this current evidence explicitly says so. Production, `main`, and PR merge remain outside this documentation transaction.


## 2026-11-29 — Preview MFA/RBAC acceptance plan prepared (not executed)

The read-only review used 9df5a9feb7ed758963062dd5b686e915ee2f9749 on `current-focus-development`. Existing development validation [#46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254) passed on that baseline; it is source/mock/SQLite/CI evidence, not Preview lifecycle acceptance. The ordered test plan is [`docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md`](docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md).

Configured Preview target: Worker `current-focus-development` at `https://current-focus-development.sohelrahman118.workers.dev`; D1 binding `DB`, database `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`. Migration 0020 application is historical evidence [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492); require a fresh read-only migration audit. The last recorded deployment [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518) used SHA `0afb5c7df5335a006677963b5737e3e1c0a1ed19`; current deployed SHA/version is unverified and is a hard stop before tests.

Plan coverage: sequential/concurrent challenge replay; recovery-code single-use; MFA reset/session revocation; limited-role `pages.view` and `pages.manage` (the Worker allows matching manage-to-view access); applicable audit events; synthetic fixtures and exact cleanup. It includes rate-limit-safe phases, expected statuses, stop/rollback steps and required approvals. No Preview account, database, secret, config or Worker was changed; no acceptance test or deployment was executed. Production is excluded.

Next priority: only after explicit approval, run the read-only migration/version preflight and proceed with the synthetic-fixture Preview tests if the deployed Worker SHA matches the reviewed source; otherwise stop because deployment is outside this milestone.

This documentation change is local only. A push to the connected Worker branch triggers Cloudflare Workers Builds, which may deploy/update its branch Preview ([Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)); therefore remote GitHub CI is held behind this task's explicit no-deploy restriction. Local documentation/source checks are recorded in the completion report; no GitHub CI result is claimed for this plan commit.

Local verification: `node scripts/validate-site.mjs` passed (29 HTML files); `node scripts/test-admin-mfa.mjs` passed crypto/source/replay/reset contracts; `node scripts/test-rbac-contract.mjs` passed; `node scripts/test-admin-api-auth.mjs` passed all 66 scenarios; `git diff --check` passed. `python3 scripts/test-admin-mfa-challenge.py` could not run because the Windows `python3.exe` launcher is unavailable. The existing full development validation [#46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254) passed on the pre-change baseline; this documentation plan has no GitHub CI result. No Preview runtime test was executed.


---

## 2026-11-29 — Preview Worker deployed; public HTTP smoke checks passed

Owner-approved deployment workflow [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518) succeeded for `current-focus-development`. Preview URL: https://current-focus-development.sohelrahman118.workers.dev. Worker version: `ad07475d-b6fc-4be4-ae44-d8794e605bb6`. Deployment verified the isolated Worker name and Preview D1 ID, passed source/MFA contract checks, retained the existing Preview MFA encryption and session-signing secrets without rotation, and deployed only the Preview Worker/static assets. Public HTTP smoke checks in [#46229130084](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229130084) passed for the home, Admin shell, Bangla home and quotation response pages; protected Admin API returned 401 unauthenticated; source, migration and Wrangler config paths returned 404; quotation privacy headers passed. Responsive Chromium browser smoke checks subsequently passed in the same workflow: at 390px and 1440px viewports, the English home, Bangla home, Admin shell and quotation-response page loaded with no horizontal overflow. Preview D1 migration 0020 is applied. Authenticated MFA enrollment/login, replay, recovery-code, reset/revocation and RBAC acceptance remain outstanding. Production, `main` and PR merge remain untouched.

## 2026-11-29 — Preview Worker deployment completed

Owner-approved deployment of `current-focus-development` to the isolated Preview Worker completed successfully in workflow [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518). Preview URL: https://current-focus-development.sohelrahman118.workers.dev. Deployed Worker version: `ad07475d-b6fc-4be4-ae44-d8794e605bb6`. Source validation and MFA contracts passed before deployment. The existing Preview MFA encryption key and session signing secret were retained without rotation. The Worker binding was confirmed as `consulting-preview-db`. Next: execute public HTTP/browser smoke tests, then separately arrange authenticated MFA/RBAC acceptance. Successful deployment alone is not runtime acceptance. Production remains untouched.

## 2026-11-29 — Preview Worker deployment authorized

The owner explicitly approved deploying branch `current-focus-development` to the isolated Cloudflare Preview Worker only. This authorization excludes Production, `main`, PR merge and further database migrations. Preview D1 migration 0020 has already been applied and verified. The deployment workflow must validate the Preview Worker name, Preview D1 ID, active Cloudflare token and source-level test suite before deploying. After deployment, perform public smoke checks first, then authenticated MFA/RBAC acceptance with a controlled Preview account. Do not claim runtime acceptance from a successful deploy alone.

## 2026-11-29 — Preview D1 migration 0020 applied; Preview deployment is next approval gate

Explicit owner approval was received for migration 0020 on Preview D1 only. Workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) passed: it verified `consulting-preview-db` ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`, asserted `0020_admin_mfa_challenge_state.sql` was the sole pending migration, applied exactly one migration, and confirmed no pending migrations remain. No Worker deployment or Production operation occurred. The migration adds `admin_mfa_challenges`, its expiry/user indexes, and nullable `last_factor_claim_id` / `used_by` columns. Next: request separate explicit approval to deploy `current-focus-development` to Preview, then run authenticated enrollment/login, sequential/concurrent replay, recovery-code single-use, reset/revocation and RBAC tests. Production, `main`, and PR merge remain out of scope.



## 2026-11-27 — MFA migration compatibility test strengthened

The SQLite challenge test now builds its schema by applying the existing `migrations/0019_admin_mfa.sql` followed by `migrations/0020_admin_mfa_challenge_state.sql`, instead of manually creating simplified MFA tables. It asserts the added `last_factor_claim_id`, `used_by`, and challenge-consumption columns exist, then exercises challenge replay, factor single-use and reset/session-revocation transactions against that migrated schema. This improves migration-order coverage but is still SQLite validation, not a remote Cloudflare D1 migration rehearsal. CI for this latest change is pending. No Preview/Production migration or deployment was performed.


## 2026-11-27 — MFA challenge and disable/reset hardening CI passed

- Development validation [#45997274827](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45997274827) completed successfully for branch head `a4f93af07ac9df33ad19cc8a4c8a722ec7910d37`.
- The passing job includes Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, MFA cryptographic/source-contract tests, SQLite challenge replay/expiry/purpose tests, and MFA disable/reset factor-claim transaction checks, plus course pricing, registration and quotation tests.
- The MFA disable route now assigns a unique factor claim marker to the consumed TOTP counter or recovery-code row. Session-version revocation is conditional on that exact marker, then MFA credential and recovery-code state are removed. This prevents a competing reset request from relying only on a factor value already consumed by another request.
- This remains CI/source-level evidence. No authenticated D1 runtime replay/reset test has run. Migration 0020 has not been applied remotely and Preview deployment was skipped.
- Next gate requires explicit authorization to apply migration 0020 and deploy the development Worker to Preview, then test fresh enrollment, MFA login, sequential/concurrent challenge replay, recovery-code single use, MFA reset and RBAC using a controlled Preview account. No Production action is included.


## 2026-11-27 — MFA disable/reset atomicity hardening added

A further source review found MFA disable previously consumed the TOTP counter or recovery code before the separate session-revocation/deletion batch. The route now updates the factor and assigns a unique `factorClaimId` in the same guarded batch sequence; session-version increment is permitted only when that exact claim marker is present, followed by recovery-code and credential deletion. Migration 0020 adds `last_factor_claim_id` and `used_by` columns for these claim markers. Added source assertions and SQLite transaction coverage. CI result is pending for this additional change. No remote migration or deployment has occurred.


## 2026-11-27 — MFA single-use challenge CI validation passed

- Development validation [#45996901546](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45996901546) completed successfully for branch head `782cec9dfd2951d0571d64e5baaf9d6f321b35e5`.
- Passed Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, Admin MFA cryptographic/source-contract checks, the new MFA challenge SQLite transaction/replay test, course pricing, registration and quotation response tests.
- This is CI/source-level evidence only. It does not prove remote D1 migration compatibility or authenticated Preview replay resistance.
- Migration 0020 remains unapplied remotely; Preview deploy job was skipped. No D1 write, Preview deployment, Production action, `main` update or PR merge occurred.
## 2026-11-27 — MFA single-use challenge source remediation

Implemented on `current-focus-development`: migration `0020_admin_mfa_challenge_state.sql`; persisted challenge issuance/validation; one-time challenge claim coupled to TOTP counter or recovery-code consumption in a D1 batch; enrollment challenge claim coupled to MFA activation; expired challenge cleanup. Added source assertions and SQLite transaction tests, and wired them into development CI.

**Do not treat as runtime accepted yet.** CI is pending. Migration 0020 has not been applied to Preview/Production, and no deployment or D1 write occurred. After CI, review D1 batch behavior and obtain explicit authorization for Preview migration/deployment before authenticated sequential/concurrent replay tests. Never merge PR #1 or touch Production without explicit authorization.

## New security blocker — MFA challenge replay

Read-only review on 2026-11-27 found the signed five-minute MFA challenge nonce is not persisted/consumed after successful MFA verification. The same challenge may be reused with a different valid TOTP time-step or unused recovery code during its lifetime. This is a high-priority source-review finding, not a live exploit demonstration. Fix with a new additive migration for challenge state and atomic one-time consumption coupled to factor consumption; add sequential/concurrent replay tests. Do not merely increment global session_version on every login unless global session revocation is intended. See `docs/ADMIN_AUTH_MFA_SECURITY_ASSESSMENT.md` and `docs/SECURITY_BASELINE.md`.



### Additional Cloudflare usage-model finding (official docs checked 2026-11-27)

Cloudflare's current limits documentation also lists the deprecated legacy **Bundled** usage model, whose HTTP-request CPU limit is 50 ms; legacy Unbound has limits matching Workers Paid. This is another possible explanation to investigate, but it does not resolve the observed 51–97 ms samples or establish which model applies to this Worker. Confirm the exact Worker Usage Model in the Dashboard. Official source: https://developers.cloudflare.com/workers/platform/limits/ (sections “CPU time” and “Unbound and Bundled plan limits”).
## Critical open blocker — Cloudflare CPU limit

Runtime #45879657641 returned 6 /hash invocation CPU samples (44–78 ms) and 5 /verify samples (51–97 ms), while the previous account assessment recorded Workers Free at 10 ms/request. Current Cloudflare documentation confirms Free 10 ms/request and Paid Standard 30-second default, with flexibility only for infrequent overruns. This discrepancy is unresolved. Before any Argon2id integration decision, obtain read-only Cloudflare Dashboard evidence for account plan/usage model, disposable Worker usage model/CPU limit, invocation outcome details, and the application Preview Worker's effective limit. No plan upgrade, billing change or configuration adjustment is authorized. See `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md`.

# Next Chat Handover — Sohel Consulting Website

**Last updated:** 2026-11-27  
**Repository:** https://github.com/SohelRahman/sohel-consulting-website  
**Active branch:** `current-focus-development`  
**Open PR:** #1, Draft, base `main`. Do not merge without explicit instruction.

## Start here

1. Read `docs/PROJECT_MASTER_STATUS.md` for current status and active priority.
2. Read this file for operational boundaries and next actions.
3. Read `docs/TEST_REPORT.md` for evidence-based test status.
4. Read `docs/SECURITY_BASELINE.md` before security or authentication changes.
5. Read `DEVELOPMENT_STRATEGY_WBS.md` for workstreams and dependencies.
6. Read `README.md` for architecture and setup.

## Immediate engineering status

- Argon2id isolated Cloudflare runtime workflow #67 passed: https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45879657641
- The reporting-only jq quoting correction is validated. Cloudflare Observability returned 12 invocation records for the exact disposable Worker: 6 POST /hash, 5 POST /verify and 1 GET /health.
- Hash invocation CPU samples: 45, 48, 44, 51, 78, 66 ms. Verify invocation CPU samples: 84, 73, 63, 51, 97 ms. These are platform invocation metrics for route requests, not pure Argon2 primitive timings.
- Each request was correlated using the Cloudflare event source URL and the disposable Worker script name. Sample counts are small and must not be treated as a stable performance distribution or compliance proof.
- Temporary Worker cleanup passed: DELETE HTTP 200 and follow-up GET HTTP 404.
- Development validation #1557 was triggered by documentation updates; check its final result before treating docs as CI-validated.

## Next actions

1. Reconcile the observed 44–97 ms invocation CPU samples with the account's current Workers plan and effective per-request CPU limit. Do not claim CPU-limit compliance; obtain authoritative account/plan evidence.
2. Repeat isolated runtime measurements if needed for reproducibility, with no unnecessary paid operations. Preserve exact per-run telemetry and cleanup evidence.
3. Return to authenticated Preview acceptance: MFA enrollment/login/recovery-code single use, RBAC denial for limited users, session revocation, CMS optimistic-concurrency conflict handling, Page Builder, Cloudinary/media, registration, inquiry, quotation and chat flows.
4. Complete formal OWASP ASVS Level 2 verification and document each requirement as pass/fail/not tested with evidence.
5. Complete Production readiness preflight only after acceptance: Production D1 identity, migration ledger, backup/restore evidence, secret presence without disclosure, environment protections, PR review and release approval.

## Non-negotiable operating rules

- Work only on `current-focus-development`.
- Do not change `main`, merge/rebase PR #1, or rewrite branch history unless explicitly authorized.
- Do not deploy to Production, modify Production configuration, apply migrations, write D1 data, rotate secrets, or deploy the existing Preview Worker without explicit authorization.
- Never request or expose credentials, tokens, TOTP seeds, secret values or password hashes.
- Keep Argon2id prototype isolated. Do not integrate it into application authentication until technical, security, licensing, provenance and owner-approval gates pass.
- Distinguish source implementation, CI pass, Preview deployment, Preview runtime acceptance and Production release.
- Use TinyFish only when it materially improves browser testing, Preview inspection, research or execution. Avoid unnecessary operations and charges. Do not perform unauthorized authenticated actions or data mutations. Record meaningful evidence.
- Update the six project-control documents after meaningful changes: `docs/PROJECT_MASTER_STATUS.md`, this handover, `README.md`, `DEVELOPMENT_STRATEGY_WBS.md`, `docs/TEST_REPORT.md`, and `docs/SECURITY_BASELINE.md`.

## Environment facts

- Preview Worker URL: https://current-focus-development.sohelrahman118.workers.dev
- Preview Worker name: `current-focus-development`
- Preview D1: `consulting-preview-db` (ID recorded in `docs/PREVIEW_DEPLOYMENT.md`)
- The last confirmed Preview deployment was the documented 2026-11-24 deployment. Do not infer the currently deployed commit from development branch head.
- User confirmed authenticated Admin dashboard access on 2026-11-26; MFA enrollment and full RBAC workflows remain unverified.

## Latest MFA checkpoint — 2026-11-27

- Current branch: `current-focus-development`; latest fix commit: `0832630d1b3dd034db064a7d778df5a5eeaa1ea0`.
- Validation run [#46002420731](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002420731) has a successful validation job, including the MFA migration/transaction test and the remaining course, registration and quotation contract tests.
- The preceding failure was caused by a test fixture missing `secret_ciphertext` for an enabled credential, contrary to migration 0019's CHECK constraint. The fixture is corrected.
- SQLite schema/transaction tests are not live D1 proof. Migration 0020 is still not applied to Preview D1. Do not deploy or apply it until explicit user authorization.

## Evidence policy

Every test entry must include the test/run identifier, commit when known, scope, result, limitations and cleanup/side-effect status. Never mark an item complete from source inspection alone when runtime evidence is required.

## Preview deployment MFA gate — 2026-11-27

The guarded Preview deployment workflow now runs `python3 scripts/test-admin-mfa-challenge.py` alongside the existing MFA cryptographic/source-contract checks before any Preview deployment step. This adds the SQLite migration-order, challenge replay, expiry, purpose, recovery-code and factor/session transaction checks to the deployment gate. It does not apply migration 0020 or deploy the Worker. The workflow change is on `current-focus-development`; its CI validation is pending.


## Latest verified CI — 2026-11-27

- [Validation run #46002620627](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002620627) passed for commit `0bf2e16032b97bab504170caa8d1738aded25c74` on `current-focus-development`.
- YAML parsing now includes `.github/workflows/deploy-cloudflare-preview.yml`; the guarded Preview workflow runs `scripts/test-admin-mfa-challenge.py` before deployment.
- No Preview deployment or remote migration was triggered by this run. Obtain a fresh read-only Preview D1 migration audit before requesting any apply/deploy approval.
- The audit workflow `.github/workflows/audit-preview-d1-migrations.yml` is manual-dispatch only and branch-guarded to `current-focus-development`. No workflow-dispatch action is available in the connected GitHub tools; start it from GitHub Actions UI. It only verifies the Preview D1 identity and runs `wrangler d1 migrations list --remote`; it contains no migration-apply command.


## 2026-11-27 — Executable Admin RBAC route matrix added

Added an executable test matrix to `scripts/test-rbac-contract.mjs`. It extracts and runs the actual `requiredPermission(path, method)` function from `src/worker.js` and asserts representative read/manage mappings across dashboard, courses, registrations, inquiries, CMS, site content, styles, pages, media, analytics and chat. It also checks Admin-only identity/user routes, unknown paths, the media-audit unsupported-method case, and ensures an unsupported method does not receive a read permission. This is a deterministic unit-level check of the permission mapper, not an authenticated API test: it does not prove role/session enforcement, HTTP status codes or Cloudflare D1 behavior. CI is pending. No Preview deployment, migration, D1 write or Production change was performed.


## 2026-11-27 — Admin and limited-user permission normalization tests added

Extended the RBAC test to execute the actual `permissionsFor()` implementation. New cases assert that Admin receives the complete permission set, limited users retain only allowlisted permissions, malformed JSON grants no permissions, and non-array permission data grants no permissions. Combined with the route-to-permission matrix, this strengthens deterministic unit coverage of the permission model. It still does not exercise authenticated HTTP requests, session revocation, 401/403 responses or live D1. CI is pending. No remote migration, Preview deployment or Production change was performed.


## 2026-11-27 — RBAC read-only method allowlist update

Latest development changes on `current-focus-development`:
- `src/worker.js`: read-only Admin summary, registrations, inquiries, analytics, and chat-conversation collection routes now map only `GET` to their view permissions; unsupported methods map to `null` and limited users are denied by the RBAC guard.
- `scripts/test-rbac-contract.mjs`: exercises the real permission mapper for those routes and checks unsupported verbs `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS` are not granted permissions.
- CI for these commits is pending at handover. Tests remain isolated/source-level; authenticated HTTP integration and Preview runtime checks are still outstanding.
- Continue only on `current-focus-development`. Do not merge, deploy, apply migration 0020, or alter Cloudflare configuration without explicit approval.


## 2026-11-27 — Authenticated Admin API handler tests added

- New `scripts/test-admin-api-auth.mjs` imports the real Worker entrypoint and exercises the actual `fetch()` handler with signed sessions and mocked D1.
- Six cases cover 401 unauthenticated, 200 Admin summary access, 403 limited user without dashboard permission, 401 revoked session, 401 disabled account, and 401 missing MFA enrollment.
- Development workflow now runs this test after RBAC contract tests. CI result is pending at handover; verify the run before claiming success.
- This is handler-level HTTP testing with mocked D1, not Cloudflare D1 or Preview runtime verification.
- Continue only on `current-focus-development`; do not deploy, apply migration 0020, merge, or change Cloudflare configuration without explicit approval.


## 2026-11-27 — Authenticated Admin API handler integration CI passed

Development validation [#46030635598](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46030635598) completed successfully. The authenticated Admin API handler integration step passed, along with the workflow's remaining validation steps. The test uses a mocked D1 adapter, so this does not replace remote Preview/D1 runtime verification. The Preview runtime smoke and Preview deployment jobs for this commit were skipped by workflow conditions; no Preview deployment occurred.


## 2026-11-27 — Authenticated Admin API permission boundary coverage expanded

Expanded `scripts/test-admin-api-auth.mjs` beyond the initial six authentication scenarios. New real-Worker-handler cases verify that a limited user with only `courses.view` cannot POST to the course collection, a dashboard-only user cannot read courses, and a limited user is denied GET/POST/PATCH/DELETE access to Admin-only account-management routes even when holding unrelated manage permissions. An Admin account-list GET is also checked. The test now contains 13 scenarios. These checks use signed test sessions and mocked D1; they do not establish live Cloudflare D1 or Preview runtime behavior. CI is pending. No Preview deployment, migration 0020 application, or Production action was performed.


## 2026-11-27 — Authenticated course view/manage boundary tests added

Extended `scripts/test-admin-api-auth.mjs` with three real Worker-handler cases: a `courses.view` user can read the course collection (200); a `courses.manage` user passes the RBAC gate and reaches course input validation (400 for an intentionally empty payload); and a `courses.view`-only user is denied the same POST (403). The invalid manage request is deliberately rejected before any database write, so this tests permission routing without mutating data. The suite now contains 16 scenarios. D1 remains mocked; CI is pending and this is not Preview runtime evidence. No deployment, remote migration, or Production change was performed.


## 2026-11-27 — Authenticated inquiry, registration and chat permission tests added

Extended `scripts/test-admin-api-auth.mjs` with real Worker-handler coverage for inquiry collection read and status mutation boundaries, registration quote-history read and quote-creation boundaries, and chat conversation read/reply boundaries. View-only inquiry/registration users and chat.view users are denied mutation (403); corresponding manage/reply permissions reach handler validation (400 for deliberately invalid input); permitted collection/history reads return 200. The invalid mutation payloads are rejected before writes. The suite now contains 24 scenarios. All use signed test sessions and mocked D1, not live Cloudflare D1 or Preview. CI is pending. No Preview deployment, migration application or Production action was performed.


## 2026-11-28 — Authenticated CMS permission coverage and release status

Added three authenticated Worker-handler cases to `scripts/test-admin-api-auth.mjs`: a `content.view` user can read a CMS page (200) but cannot save a draft (403); a `content.manage` user passes RBAC and reaches draft validation (400 for an intentionally empty payload). The invalid save does not reach D1 writes. The authenticated Admin API suite now contains 27 scenarios. Tests use signed sessions and mocked D1; CI for this update is pending and no Preview runtime proof is claimed.

**Release / Production status:** This is a source-and-test update on `current-focus-development` only. Production Worker, Production D1, secrets and configuration were not changed. No Production deployment or migration was performed. Preview deployment remains gated/skipped; migration 0020 remains unapplied remotely. Production release is not approved and is not complete. Existing release blockers remain: fresh Preview D1 migration audit, explicit approval for Preview migration 0020 and Preview deployment, live Preview acceptance for MFA/RBAC/Admin workflows, and Production readiness review.


## 2026-11-28 — CMS publishing authorization boundary added

Added two further authenticated Worker-handler tests: `content.view` is denied CMS publish (403), while `content.manage` reaches page-identifier validation (400 for an intentionally invalid page identifier). The test rejects before any publishing query or database write. The authenticated Admin API integration suite now contains 29 scenarios. This remains mocked-D1 handler coverage, not live Preview CMS publishing evidence. CI is pending for this latest test change.

**Production update:** No Production feature was deployed. Production Worker, D1, secrets and configuration remain untouched. The Preview deployment job was inspected for the prior documentation/test update and its deploy job was skipped. No migration 0020 was applied. Production release remains blocked pending Preview migration audit, approved Preview migration/deployment, live acceptance and Production readiness checks.

## 2026-11-28 — Admin account self-protection test checkpoint

- Commit `240ec22c2cb733db2cba285a09920616c5e0ff00` adds three authenticated Worker-handler tests: Admin self-disable, self-demotion and self-delete are each rejected with HTTP 400.
- The test uses signed sessions and mocked D1. It does not yet cover another user's account update, last-active-Admin protection, password reset or post-update session invalidation.
- Expected test counter is 32 based on the previous documented 29 plus three; confirm the actual CI log before treating the number as verified.
- CI is pending. No Preview deployment, migration 0020 application, Production operation, PR merge or `main` change occurred.
- Next engineering step: expand the D1 mock into a stateful account fixture and test target-user disable/permission update, session-version revocation and last-active-Admin protection. Continue only on `current-focus-development`.

## 2026-11-28 — CI failure and test fixture fix

- CI run `46051054897` failed in `scripts/test-admin-api-auth.mjs`: the self-delete test expected 400 but got 403 because the session fixture user ID was not UUID-shaped and did not match the target route ID.
- Fixed by allowing a session identity override and using the same UUID for the token and account path. Fix commit: `d56c8ecdfecb8b208b109b1f10535ef7230f5066`.
- Awaiting CI rerun. This was a test-fixture defect; no application route change, Preview deployment, D1 migration or Production operation occurred.


## 2026-11-29 — Last-Admin concurrency test checkpoint

Added five competing SQLite transaction rounds to `scripts/test-admin-last-admin-sqlite.py`: separate connections concurrently attempt an Admin demotion and an Admin disablement. Each round must yield exactly one successful conditional update and preserve one active Admin. The existing development workflow already runs this test. CI is pending; do not treat SQLite transaction behavior as proof of Cloudflare D1 concurrency. No remote D1 action, Preview deployment, Production change, `main` update or PR merge was performed.

**Next priority:** after CI confirmation, proceed to the approval-gated Preview migration 0020 and authenticated MFA/RBAC acceptance. If Preview approval is not yet available, continue safe source/test work and formal ASVS evidence preparation without changing remote infrastructure.


## 2026-11-29 — Latest CI and Preview MFA readiness review

- Latest development commit: `31303544a89a517294cf77b536284456faa77cee` on `current-focus-development`.
- Validation run [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) completed successfully; all 22 steps passed, including the concurrent last-active-Admin SQLite test.
- Read-only review of `migrations/0020_admin_mfa_challenge_state.sql`, migration 0019, `wrangler.preview.toml`, and the Preview deployment/audit workflows completed. Migration 0020 is additive and has local SQLite migration-order/transaction coverage; that is not remote D1 proof.
- Next: start the manual read-only workflow **Audit Cloudflare Preview D1 migrations (read-only)** from GitHub Actions on `current-focus-development`; record the exact run and whether migration 0020 is pending. Do not apply it yet. Obtain explicit approval before any Preview migration or deployment. Then run authenticated Preview MFA enrollment/login, sequential and concurrent challenge replay, recovery-code single-use, MFA reset/session revocation, and RBAC acceptance.
- No migration, D1 write, Preview deployment, Production action, `main` update or PR merge was performed. Codex remains skipped.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Authenticated Preview acceptance remains blocked pending a safe, verified test-account path. Next: inspect existing account/bootstrap design and implement a secure owner-controlled Preview-only onboarding path if needed; obtain explicit approval before creating or modifying any Admin account. Then run authenticated MFA enrollment/login, challenge expiry and replay (sequential/concurrent), recovery-code single-use, MFA reset/session revocation, role-boundary and CMS/Page Builder acceptance.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## 2026-11-29 — Owner confirmed existing Preview Admin access

The owner reports successful sign-in and use of the existing Preview Admin account. No additional Admin account is needed. Treat this as owner-reported access confirmation only; do not infer independent MFA/security acceptance from it. Remaining live acceptance: MFA state confirmation, challenge expiry and sequential/concurrent replay, recovery-code single-use, reset/session revocation, limited-user RBAC, CMS and Page Builder. Keep tests in Preview; do not request passwords, OTPs, recovery codes, cookies or secrets in chat. Destructive account/MFA changes require separate approval. Production remains untouched.

## 2026-11-29 — Preview MFA status confirmed by owner

The owner reports that the existing Preview Admin dashboard shows MFA as enabled. This is owner-observed status only; it does not prove a fresh MFA login flow or challenge expiry/replay, recovery-code single-use, reset/session revocation. Keep these live acceptance checks open. Do not request secrets or perform destructive account/MFA actions without separate approval.

## 2026-11-29 — Preview Admin MFA login owner acceptance

Owner completed sign-out and fresh sign-in with the existing Preview Admin account. Password was accepted, MFA challenge appeared, a fresh authenticator code was accepted, and the Admin dashboard opened. Record as owner-confirmed end-to-end Preview MFA login success. Do not request or store OTPs, passwords, recovery codes, cookies or secret material. No new Admin account or security configuration change was made. Remaining independent acceptance: sequential/concurrent challenge replay, challenge expiry, recovery-code single-use, reset/session revocation, limited-user RBAC, CMS/Page Builder authorization. Production, `main` and PR merge remain untouched.

## 2026-11-29 — RBAC handler coverage milestone

Added actual Worker-handler integration scenarios for Page Builder and Media Library permissions: `pages.view` read allowed/create denied; `pages.manage` reaches validation; `media.view` read allowed/upload and delete denied; `media.manage` reaches the Cloudinary configuration guard. CI [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 steps at commit `3cd73f527678772ab2764952d1f534dbfa8eaaa1`. Evidence uses mocked D1. Next: add live Preview authorization checks with a safe controlled limited-user identity and verify role-boundary behavior for styles, CMS, registrations, inquiries and chat. Do not create or modify real accounts/roles without explicit approval; no Preview or Production changes were made.

## 2026-11-29 — Page Styles RBAC handler coverage added

Expanded authenticated Worker API integration tests for Page Styles. A limited user with `styles.view` can read `/api/admin/page-styles` but receives 403 when attempting a write. A limited user with `styles.manage` passes the authorization gate and reaches supported-element validation (400) using an invalid key, so no style write is performed. The route permission contract now checks the actual POST method used by the handler. CI [#46231667995](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231667995) passed all 25 steps at commit `ed2fbff9d6b6f12c90f86981bfeefbb722333e20`. Tests use synthetic signed sessions and mocked D1; they do not establish live Preview limited-user behavior or data isolation. No real account/role, Preview/Production resource, secret, `main` or PR state was changed.

## 2026-11-29 — Analytics permission isolation tests added

Expanded the authenticated Worker API integration suite to verify that a limited user with `analytics.view` can read the Analytics endpoint, while `dashboard.view` alone receives HTTP 403. The test mock returns an empty analytics dataset; no analytics data is changed. CI [#46231748997](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231748997) passed all 25 steps at commit `b91804e9a1d0a56e6ccdb93070a1c3a25274d27a`. This remains mocked-D1 evidence, not live Preview authorization or data-isolation acceptance. No real account/role, Preview/Production resource, secret, `main` or PR state was changed.


## 2026-11-29 — Media Library audit and inventory RBAC handler coverage

Extended `scripts/test-admin-api-auth.mjs` with authenticated Worker-handler tests for the read-only Media Library audit and remote inventory endpoints. A `media.view` user can read the audit and inventory status but cannot start an inventory scan; `dashboard.view` alone grants neither endpoint; `media.manage` passes the inventory mutation authorization gate and reaches the Cloudinary configuration guard (503 in the test environment). The mock returns an empty audit/inventory state and does not contact Cloudinary or mutate inventory records. The authenticated Worker API suite now reports **60 scenarios**.

Development validation [#46232475713](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46232475713) passed all 22 workflow steps, including the RBAC contract, authenticated Admin API integration suite, SQLite atomicity checks, CMS/Page Builder contracts, MFA tests and registration workflow tests. This remains synthetic-session/mocked-D1 handler evidence, not live Preview limited-user authorization, Cloudinary integration, D1 data isolation or browser acceptance.

No real account or role was created or changed. No Preview/Production deployment, database write, migration, secret/configuration change, `main` update or PR merge was performed. The next gate remains controlled live Preview role-boundary acceptance using a separately approved test identity or non-destructive harness.


## 2026-11-29 — Legacy site-content RBAC handler coverage

Extended the authenticated Worker API suite to cover the legacy `/api/admin/site-content` collection. A `content.view` user can read the collection but receives 403 when attempting to save; a `content.manage` user passes the authorization gate and reaches payload validation (400 for an empty payload, before any D1 write). The route-contract matrix now explicitly checks GET/POST on the collection and DELETE on an item path.

Development validation [#46232558611](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46232558611) completed successfully. All 22 workflow steps passed, including RBAC source-contract checks and authenticated Worker API tests. Evidence remains synthetic-session/mocked-D1 only; live Preview limited-user behavior and real data isolation are still unverified.

No real account/role, Preview/Production resource, database, secret, `main` or PR state was changed. The next acceptance gate remains controlled live Preview role-boundary testing with a separately approved limited-user identity or a non-destructive test harness.


## 2026-11-29 — CMS archive and restore permission coverage

Extended authenticated Worker API tests for CMS archive, restore and historical-version restore operations. Each mutation now has a negative test proving `content.view` receives HTTP 403, plus a positive authorization-path test proving `content.manage` reaches input validation (HTTP 400 for deliberately invalid revision/version values, before any D1 write). The RBAC route matrix explicitly asserts POST permission mappings for all three endpoints.

Development validation [#46233698029](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46233698029) passed all 22 workflow steps, including both RBAC suites, CMS concurrency/atomicity tests, MFA tests and registration tests. This is mocked-D1/synthetic-session evidence only; it does not prove live Preview role enforcement or data isolation.

No real account/role, Preview/Production resource, database, secret, `main` or PR state was changed. Live limited-user Preview acceptance remains outstanding and requires an approved test identity or non-destructive harness.


## 2026-11-29 — Page Builder lifecycle RBAC coverage

Expanded the authenticated Worker-handler tests for custom Page Builder lifecycle operations. A `pages.view` user is denied draft save, publish, and delete requests (HTTP 403). A `pages.manage` user reaches draft validation and unsupported-section validation (HTTP 400) without reaching D1 writes; a delete request without a same-origin header is rejected (HTTP 403) after authorization and before mutation. The route-permission contract now explicitly covers collection creation, page update/publish, and page deletion mappings. These are synthetic-session/mocked-D1 handler tests, not live Preview role or data-isolation acceptance. CI verification is pending at this documentation checkpoint. No Preview/Production resource, real account/role, secret, `main`, or PR state was changed.


## 2026-11-29 — Page Builder lifecycle test-harness correction

Follow-up review found the authenticated Worker test mock did not recognize the Page Builder's existing-page lookup. Added a deterministic `pages` lookup response so the unsupported-section publish test can reach the intended validation branch instead of throwing an unexpected-mock-query error. This is a test-harness correction; it does not change Worker application behavior or perform D1 writes. Development CI is still not independently confirmed at this checkpoint. The next action is to verify the push-triggered validation run and fix any genuine failures before adding more lifecycle coverage. No deployment, migration, account/role change, secret change, `main` update or PR merge occurred.


## 2026-11-29 — Page Builder draft/publish contract coverage

- Extended `scripts/test-page-builder-atomicity.mjs` to verify draft saves preserve the published snapshot, publish copies the sanitized draft into the published snapshot and advances publication state, audit actions distinguish draft-save from publish, missing-page updates do not report success, and CMS version snapshots are conditional on successful registration.
- These are source-contract assertions over the Worker implementation. They do not establish successful live D1 writes, concurrency behavior, or Preview acceptance; those remain release gates.
- Latest pre-change validation was green on branch head `137bf3d` (push run `46234055011`, PR run `46234057694`). The new test change requires a fresh CI run before it is marked verified.


## 2026-11-29 — Page Builder contract test correction

- The first CI attempt for the added Page Builder contract assertions failed due to a missing comma between two entries in the JavaScript checks array; the Worker implementation and prior assertions were not the cause.
- Corrected the test array separator in `scripts/test-page-builder-atomicity.mjs` (commit `7b67cfd34e3d269c75eb72292558ef9dc3836b2c`).
- The corrected change requires a fresh GitHub Actions run. Do not mark the new checks green until that run completes successfully.
- Scope remains source-contract verification; live D1 runtime persistence, concurrent editing, Preview acceptance and Production release remain unverified.


## 2026-11-29 — Page Builder assertion follow-up

- The next validation run exposed one remaining test assertion mismatch: the implementation appends `changes()>0` to the `INSERT ... SELECT` predicate as `AND changes()>0`; the test incorrectly searched for the standalone text `WHERE changes()>0`.
- Corrected only the source-contract assertion in `scripts/test-page-builder-atomicity.mjs` (commit `46bf52c58035829e6b99dbc336f5b1589b1434ee`). This is a test expectation correction, not a Worker behavior change.
- CI for this correction is pending. Page Builder source-contract verification is not marked complete until the new push and PR validations pass. Runtime D1 persistence, concurrency, Preview acceptance and Production release remain unverified.


## 2026-11-29 — Page Builder SQLite lifecycle coverage added

- Added `scripts/test-page-builder-sqlite.py` with an isolated SQLite model covering draft-save preservation of published JSON/timestamp, publish snapshot/status updates, missing-page update/delete behavior, page/CMS/version-history deletion, unique-slug rejection, and transaction rollback under injected history-cleanup failure.
- Wired the test into `.github/workflows/validate-development.yml` immediately after Page Builder source-contract checks. The test uses a temporary local SQLite database; it does not access Preview or Production D1.
- Implementation commits: test `53c975f7e1940b6353bc47d000d9913c04b863e3`; CI wiring `f12ff1c8b34a233c4099773a397cd28ab8686a8a`.
- These tests model the relevant SQL statement ordering and transaction behavior, but do not execute Cloudflare D1 or Worker handlers. CI is pending; verify the new job before marking this milestone complete. No deployment or live database mutation occurred.


## Page Builder Worker mutation integration test milestone (2026-11-29)

- Added `scripts/test-page-builder-worker.mjs` to invoke the actual authenticated Worker `PUT` and `DELETE` Page Builder handlers with a test-only in-memory D1 mock.
- Coverage asserts draft-save preserves the prior published snapshot and timestamp; CMS field registration creates draft history; publish promotes the sanitized draft and records audit activity; deletion removes the page, CMS records and associated version history while recording the deletion audit.
- Added the integration test to `.github/workflows/validate-development.yml`.
- The test does not connect to Preview or Production and performs no live database writes. Its D1 mock verifies handler orchestration and expected batch effects, not Cloudflare D1 engine behavior; SQLite lifecycle tests remain the independent transaction/rollback check.
- CI verification for the new workflow step is pending at the time of this documentation update. Do not treat this milestone as fully CI-accepted until the latest push and PR runs complete successfully.
## 2026-11-29 — Page Builder local Worker/D1 integration suite

Added `wrangler.test.toml` and `scripts/test-page-builder-d1.mjs`. The suite runs real Worker handlers using Wrangler local mode and actual local D1 with migrations 0001–0020. It checks create/save/publish/delete, CMS/version/audit persistence and cleanup, injected D1 batch failures and rollback, duplicate slug, missing-page update/delete, immutable language, and concurrent updates. The current Worker has no Page Builder optimistic-concurrency token; both concurrent requests return success and the final row is one whole committed request. The test does not invent a 409 conflict policy.

Each run uses a fresh directory under the OS temp directory, a test-only DB binding ID, explicit `--local` on D1 operations and Worker startup, and removes the directory after stopping Wrangler. Child processes receive blank Cloudflare API credentials. GitHub validation installs Wrangler 4.169.0 in runner temp and runs the suite. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed on implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`. This is local runtime evidence; no Preview/Production D1 mutation or acceptance is claimed.

## 2026-11-29 — Cloudflare Builds audit and local branch reconciliation

Read the Cloudflare dashboard for Worker `current-focus-development` at Settings → Builds. Its Builds panel showed **Git repository — Connect**, so no repository is connected in Workers Builds and no production-branch, Preview-build rule, build-command, or deployment-command settings were present to inspect. The Worker overview showed the Preview D1 binding; Settings showed the runtime marker `ENVIRONMENT=preview`. The dashboard labels the selected Worker environment “Production”; this is the Worker environment selector, not evidence that the site Production Worker or database was targeted. No Cloudflare settings were changed. Therefore a GitHub push cannot trigger this Worker through the observed Workers Builds Git connection; the repository’s separate GitHub Actions deployment workflow remains an independent route, marker-gated for `[deploy-preview]` pushes or manual dispatch. Ordinary commits skip its deployment job. Source review also confirmed the Production workflow `deploy-cloudflare.yml` is `workflow_dispatch` only and its deploy job is conditional on `refs/heads/main`; a development-branch run does not satisfy that job condition. These are GitHub Actions controls, not Cloudflare Workers Builds settings.

Before local reconciliation, `current-focus-development` was clean at `d479c129330e44758c4c35db0d8c5c86507fa5a9`; fetched `origin/current-focus-development` was `d15fc2cdb2455974a97d5cfad9f47174a90d67db`; exact merge base was `9df5a9feb7ed758963062dd5b686e915ee2f9749`. The branch had four local-only commits and five remote-only commits. A non-rewriting local merge was started and the only content conflict, in this document, was reconciled to retain both marker/branch guards and the verified bootstrap → secret provisioning → final deployment sequence. The local merge is not pushed; no Preview or Production deployment, database write, migration, PR merge, or `main` change occurred.

Remote CI for the remote tip only: development validation [run #46249533703](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533703) and PR validation [run #46249535478](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249535478) succeeded on `d15fc2cdb2455974a97d5cfad9f47174a90d67db`; Preview deployment workflow [run #46249533708](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533708) was skipped. These are not validation of the local merge commit. At the time of this checkpoint, local regression validation was pending; the final results for this reconciliation are recorded below.

Outstanding: retain the local-only branch state until a push is separately authorized. Authenticated Preview MFA/RBAC and Page Builder/browser acceptance remain pending; no Production acceptance is claimed.

## 2026-11-29 — Initial reconciliation validation attempt (superseded by 2026-11-30 local Worker/D1 rerun)

Local validation on `current-focus-development`: 14/14 Node development scripts passed (site validation, RBAC contract, Admin API auth, Page Builder Worker mock, CMS/Page Builder atomicity, initialization/recovery, CMS revision, password hashing, MFA crypto, pricing, registration and quotation response); 4/4 Python 3.13.17 SQLite suites passed (last-admin guard, Page Builder lifecycle, CMS revision, MFA challenge); Worker module and shared-site JavaScript syntax checks passed; `node scripts/validate-site.mjs` validated 29 HTML files. `git diff --check` and the conflict-marker scan reported no content errors.

Wrangler 4.169.0 is not installed and neither `npm` nor `npx` is available in this Windows environment. The repository-prescribed temporary install (`npm install --prefix <temp> --no-save --no-package-lock wrangler@4.169.0`) could not start because `npm` is not recognized. Both actual Worker/local-D1 runners were attempted and stopped before runtime startup because the pinned Wrangler CLI was unavailable. They reported cleanup of their unique temporary D1/fixture directories; a follow-up filesystem check confirmed no `.mfa-local-d1-*` directory remained. Therefore this reconciliation has no new actual Worker/local-D1 result. The GitHub workflow YAML parse step was not run because Ruby is unavailable. No Preview or Production verification occurred.

The only successful GitHub Actions evidence available is for remote SHA `d15fc2cdb2455974a97d5cfad9f47174a90d67db`: development run [#46249533703](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533703) and PR run [#46249535478](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249535478) succeeded; Preview workflow [#46249533708](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533708) was skipped. These do not validate the local merge result. No push or deployment was performed.


Local merge commit: 7ef7f4600942836c20215398fbc8e79a1498b946 (parents d479c129330e44758c4c35db0d8c5c86507fa5a9 and d15fc2cdb2455974a97d5cfad9f47174a90d67db). It is present only in local current-focus-development; GitHub still points at d15fc2cdb2455974a97d5cfad9f47174a90d67db. No push was made.

## 2026-11-30 — Local Worker/D1 validation rerun

Test-harness-only changes: the MFA runner now completes all four challenge pairs concurrently and runs direct D1 assertions sequentially afterward, so concurrency remains against the actual Worker while local D1 CLI queries do not overlap across pairs. The Page Builder runner now waits for the local Worker process to exit before removing its disposable database directory.

With Wrangler 4.169.0 installed under a dedicated temporary directory using pnpm 11.25.0 (only `esbuild` and `workerd` install scripts approved for that temporary install), the actual MFA Worker/local-D1 suite passed all scenarios: enrollment/purpose/encryption, TOTP success and invalid/expired/replay rejection, injected batch rollback, one-use recovery, password/fresh-factor reset and session revocation, audit persistence, limited-role allow/deny, and concurrent consumption. Race results were three conditional-batch HTTP 409 losers and one early-reader HTTP 401 loser; each pair had exactly one success. Actual Page Builder Worker/local-D1 passed create/save/publish persistence, snapshot and audit checks, duplicate slug, immutable language, concurrent edits per the existing last-write-wins contract, injected create/delete rollback, missing-page behavior, and delete/CMS/version cleanup. Both runners reported successful removal of unique local D1 state and fixtures. The temporary Wrangler package/store and its isolated profile artifacts were also removed; no global tooling changed.

After these test-runner changes, all 14 non-D1 Node validation scripts passed, all four Python 3.13.17 SQLite suites passed, Worker/site/test-runner syntax checks passed, and site validation covered 29 HTML files. The Ruby workflow YAML parse step could not run locally because Ruby and PyYAML are absent. No GitHub Actions run was initiated for these unpushed local commits; earlier successful Actions runs are only for remote SHA `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. These are local Worker/D1 results only; no Preview/Production test, deployment, push, or database mutation occurred.

Next priority: synchronize only after a separately authorized push; then verify CI for the resulting remote SHA. Authenticated Preview MFA/RBAC and Page Builder/browser acceptance remain pending.


Local test-runner commit: 6b6484e2146ca009940a5f464844e1632e4f87d7 (parent 4825243969531a9c1ffa6da9b7dfd0e17078a9df). It is present only on local current-focus-development; the fetched GitHub branch remains d15fc2cdb2455974a97d5cfad9f47174a90d67db and the local branch is 7 commits ahead. No push was made and no CI run exists for this local commit.

## 2026-11-30 — Development synchronization and Preview acceptance gate

Start from local `current-focus-development` at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`; it was clean and eight commits ahead of remote `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. Merge `7ef7f4600942836c20215398fbc8e79a1498b946` includes the expected remote tip and prior local head. Check whether GitHub moved before any normal push. PR #1 was last verified open, draft and unmerged, with head `d15fc2c...`; verify again after synchronization.

Local actual Worker/local-D1 MFA and Page Builder suites passed using isolated, cleaned temporary resources. Fourteen Node scripts and four Python SQLite suites passed, as did syntax and site validation (29 HTML files). CI success is only known for `d15fc2...`: development #46249533703 and PR #46249535478 succeeded; Preview deploy #46249533708 skipped. Current local commits have not been validated in CI.

Cloudflare Workers Builds dashboard showed no Git repository connected for Worker `current-focus-development`. Ordinary pushes do not meet the `[deploy-preview]` workflow condition; other Preview workflows are guarded by markers or narrowly filtered paths. Production workflow is manual only. Public-repository `ubuntu-latest` runner usage is not expected to incur paid Actions charges; exact account budget was not exposed. No authenticated Preview acceptance has been performed. Use only already authorized Preview test identities. Do not reset/change credentials or MFA without explicit authorization. If no limited-role identity exists, require owner setup with only `dashboard.view` and `courses.view`. Next: finish push safety checks, sync normally if remote unchanged, verify CI, then perform authorized Preview checks without deployment or migration.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.


## 2026-12-24 — Development branch naming correction

- The canonical development branch remains `current-focus-development`, as requested. Do not use or create a separate `development` branch.
- The branch-workflow documentation and validation workflow are maintained on `current-focus-development`.
- The temporary `development` branch created during this activity is not part of the intended workflow and is scheduled for deletion. Its tip is a separate documentation-only commit; the intended branch history and changes are preserved on `current-focus-development`.
- No `main` update, PR merge, Preview/Production deployment, D1 migration, database write, or secret change occurred.



## SC-DEV-002 — Release-readiness audit (2026-12-24)

- Canonical branches: `current-focus-development` for all development and Preview work; `main` for Production. No additional branches are to be created.
- Verified heads: development `48bd4abd7817e03c57bacc3de5414da07471a911`; main `2e602f7697610f2ac60c918890a872aa8a7579e9`; temporary `development` branch absent.
- Development validation [#2102](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451554) succeeded on the exact development SHA. It included Worker/site checks, RBAC, authenticated Admin API integration, Page Builder and MFA actual Worker/local-D1 tests, SQLite atomicity/recovery, registration, and quotation checks.
- Cloudflare Workers & Pages check `Workers Builds: consulting` succeeded for the same SHA. Its details identify a branch Preview build for `current-focus-development`: [Cloudflare build](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/d490f5f3-659f-4221-842f-f8cb4245bc78). This is build evidence only; the exact live runtime version/source and authenticated behavior were not independently verified.
- Separate GitHub Actions Preview deploy [#680](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451541), runtime smoke [#662](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451707), and Admin diagnostic [#141](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451646) were skipped. Do not conflate the Cloudflare branch Preview build with the separate `wrangler.preview.toml` deployment workflow.
- PR #1 remains Draft and unmerged. GitHub reports `mergeable=false` and `mergeable_state=dirty`; main has three commits absent from development and both branches changed `DEPLOYMENT-CHECKLIST.md`. Resolve and review the conflict before approval. No merge, cherry-pick, rebase, or main update was performed.
- Both branches are unprotected and the repository rulesets list is empty. The GitHub integration cannot configure branch protection/rulesets. Production Environment reviewers and branch restrictions were not verified.
- Preview migration 0020 application is historical evidence [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492). A fresh read-only Preview D1 audit remains required; no remote DB query, migration, or write was performed.
- Owner previously reported a successful fresh Preview Admin MFA login (2026-11-29). Remaining authenticated acceptance: challenge expiry/replay, recovery-code single-use, reset/session revocation, limited-role RBAC/data isolation, audit behavior, Page Builder/CMS, media/Cloudinary, session expiry/logout, and authenticated desktop/mobile QA. These were not run in this activity.
- Production decision: **NO-GO**. No Production deployment, Production D1 operation, secret/configuration change, PR merge, or main update occurred.

## Next action

Run the fresh read-only Preview D1 migration audit and independently verify the exact live Preview Worker/version. Resolve PR #1 divergence/conflict only after review. An authorized GitHub administrator must configure branch protections and the protected `production` Environment. Then complete authenticated Preview acceptance using approved disposable test fixtures. Keep Production NO-GO until all release gates are documented and the owner gives separate deployment approval.



## SC-DEV-002 verification closeout — 2026-12-24

- Final development head for this activity: `1fa41fce760c25e17dff24e0876d141cfbdc1b0b`.
- Development validation [run #2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049) completed successfully. All 30 job steps passed, including actual Worker/local-D1 Page Builder and MFA integration tests, RBAC/API tests, SQLite atomicity/recovery tests, syntax/site validation, registration and quotation checks.
- Read-only Preview D1 audit [run #7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) completed successfully. It verified the exact dedicated database `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2`; Wrangler reported `No migrations to apply!`. The audit contained no migration-apply or data-write operation.
- Cloudflare Workers & Pages branch Preview build for this exact SHA succeeded: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deployment [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), public runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- The fresh migration audit supersedes the earlier SC-DEV-002 note that the audit was still required. No Preview migration was applied and no remote application data was changed.
- Remaining blockers are unchanged: exact live Preview runtime version/source verification; authenticated MFA lifecycle and limited-role RBAC/data-isolation acceptance; CMS/Page Builder and media workflows; session expiry/logout and authenticated browser acceptance; GitHub branch protection and Production Environment reviewer configuration; PR #1 merge conflict/divergence.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
