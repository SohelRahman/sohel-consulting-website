# Current test and acceptance status — 2026-11-29

## Current local MFA Worker/D1 integration result — 2026-11-29

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

`node scripts/test-admin-mfa-d1.mjs` passed against Wrangler 4.169.0 local Worker and D1. Repository migrations 0001–0020 were applied to isolated local persistence. Covered enrollment/challenge purpose, TOTP verification, invalid and expired challenges, sequential replay, four concurrent HTTP race pairs, injected batch rollback and successful retry, recovery-code single-use/reuse, reset authentication and factor gates, session-version increment/revocation, audit-event persistence/counts and limited-role authorization. Race outcome: three conditional-batch HTTP 409 losers and one early-reader HTTP 401 loser; one accepted factor and session per pair. 403 RBAC denials did not write audit rows, consistent with the current handler contract.

`node scripts/test-page-builder-d1.mjs` also passed with actual Worker/local D1 and deterministic cleanup. All 14 Node workflow test scripts passed, including 66 authenticated Admin API mock-D1 scenarios; all four Python SQLite workflow tests passed under Python 3.13.17. Worker and shared-JS syntax, site validation (29 HTML files), and `git diff --check` passed. Ruby is unavailable, so the workflow YAML parser command could not run locally. No current-commit GitHub Actions run exists; no push was made. Local test success is not Preview or Production acceptance.

## Superseded MFA/RBAC source-only preflight — 2026-11-29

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

The read-only review used 9df5a9feb7ed758963062dd5b686e915ee2f9749 on `current-focus-development`. Existing development validation [#46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254) passed on that baseline; it is source/mock/SQLite/CI evidence, not Preview lifecycle acceptance. The ordered test plan is [`docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md`](PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md).

Configured Preview target: Worker `current-focus-development` at `https://current-focus-development.sohelrahman118.workers.dev`; D1 binding `DB`, database `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`. Migration 0020 application is historical evidence [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492); require a fresh read-only migration audit. The last recorded deployment [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518) used SHA `0afb5c7df5335a006677963b5737e3e1c0a1ed19`; current deployed SHA/version is unverified and is a hard stop before tests.

Plan coverage: sequential/concurrent challenge replay; recovery-code single-use; MFA reset/session revocation; limited-role `pages.view` and `pages.manage` (the Worker allows matching manage-to-view access); applicable audit events; synthetic fixtures and exact cleanup. It includes rate-limit-safe phases, expected statuses, stop/rollback steps and required approvals. No Preview account, database, secret, config or Worker was changed; no acceptance test or deployment was executed. Production is excluded.

Next priority: only after explicit approval, run the read-only migration/version preflight and proceed with the synthetic-fixture Preview tests if the deployed Worker SHA matches the reviewed source; otherwise stop because deployment is outside this milestone.

This documentation change is local only. A push to the connected Worker branch triggers Cloudflare Workers Builds, which may deploy/update its branch Preview ([Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)); therefore remote GitHub CI is held behind this task's explicit no-deploy restriction. Local documentation/source checks are recorded in the completion report; no GitHub CI result is claimed for this plan commit.

Local verification: `node scripts/validate-site.mjs` passed (29 HTML files); `node scripts/test-admin-mfa.mjs` passed crypto/source/replay/reset contracts; `node scripts/test-rbac-contract.mjs` passed; `node scripts/test-admin-api-auth.mjs` passed all 66 scenarios; `git diff --check` passed. `python3 scripts/test-admin-mfa-challenge.py` could not run because the Windows `python3.exe` launcher is unavailable. The existing full development validation [#46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254) passed on the pre-change baseline; this documentation plan has no GitHub CI result. No Preview runtime test was executed.


---

## 2026-11-29 — Preview Worker deployed; public HTTP smoke checks passed

Owner-approved deployment workflow [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518) succeeded for `current-focus-development`. Preview URL: https://current-focus-development.sohelrahman118.workers.dev. Worker version: `ad07475d-b6fc-4be4-ae44-d8794e605bb6`. Deployment verified the isolated Worker name and Preview D1 ID, passed source/MFA contract checks, retained the existing Preview MFA encryption and session-signing secrets without rotation, and deployed only the Preview Worker/static assets. Public HTTP smoke checks in [#46229130084](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229130084) passed for the home, Admin shell, Bangla home and quotation response pages; protected Admin API returned 401 unauthenticated; source, migration and Wrangler config paths returned 404; quotation privacy headers passed. Responsive Chromium browser smoke checks subsequently passed in the same workflow: at 390px and 1440px viewports, the English home, Bangla home, Admin shell and quotation-response page loaded with no horizontal overflow. Preview D1 migration 0020 is applied. Authenticated MFA enrollment/login, replay, recovery-code, reset/revocation and RBAC acceptance remain outstanding. Production, `main` and PR merge remain untouched.

## 2026-11-29 — Preview D1 migration 0020 applied successfully

- Migration workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) completed successfully after explicit owner approval.
- Verified the exact remote target as dedicated Preview D1 `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`; Production ID was excluded by the workflow guard.
- The pre-apply allowlist check confirmed `0020_admin_mfa_challenge_state.sql` was the only pending migration.
- Wrangler applied exactly one migration and reported it successful. The post-apply remote check returned `No migrations to apply`.
- The workflow did not deploy the Worker or touch Production. The earlier read-only audit is [#46228349111](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228349111).
- **Result:** Preview schema migration passed. Authenticated Preview MFA and RBAC acceptance remains pending a separately approved Preview Worker deployment and runtime tests.



## 2026-11-28 — Admin account creation integration coverage added

Added a real Worker-handler POST test for creating a limited account. The stateful D1 fixture captures the inserted account and verifies the handler returns HTTP 201 with a UUID, filters unknown permissions, and persists a password hash rather than the submitted plaintext. Development validation [#46052674101](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46052674101) completed successfully for commit `cfd17013017ea2e0c82fdfa1e1f239eb8f0ea4bb`; authenticated Admin API integration tests and all other validation steps passed. The test fixture models the D1 insert; it is not a remote D1 integration test. No Preview/Production deployment or remote D1 write was performed.


## 2026-11-28 — Admin account lifecycle integration coverage expanded

Added stateful test-fixture coverage for account listing, safe response serialization, permission updates, account disablement and password reset. The tests execute the actual Worker handlers, verify unknown permissions are filtered, ensure account listings do not expose password hashes, model the target account's session-version update, and confirm a previously signed target session is rejected after disablement or password reset. Password-reset coverage exercises the real password-hashing path in the test runtime. Development validation [#46052594517](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46052594517) completed successfully for commit `bea80e9411d525ab39490d5eb12e3f67c1260b40`; authenticated Admin API integration tests and all other validation steps passed. The mock models D1 writes and is not a remote D1 concurrency or Preview runtime test. No Preview/Production deployment or remote D1 write was performed.


## 2026-11-27 — Last-active-Administrator protection integration coverage added

Extended the Admin API integration fixture to distinguish the authenticated administrator from a separate target account and to model the active-Administrator count query. Added real Worker-handler tests asserting that both PATCH disablement and DELETE are rejected with HTTP 409 when the target is the only active administrator. This validates the existing guard at the handler boundary; it does not establish behavior under concurrent D1 mutations. Development validation [#46052260866](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46052260866) completed successfully for commit `75ab74ca89850fbc37d743f394c3b22638228c47`; the Admin API integration step and all other validation steps passed. No Preview/Production deployment or remote D1 write was performed.


## 2026-11-27 — Admin self-delete integration fixture corrected

The latest Admin API integration run failed because the self-delete test used a request helper that omitted the required same-origin `Origin` header. The route correctly rejected that request with HTTP 403 before reaching its self-delete guard; the test expected HTTP 400. Updated the test to use the JSON request helper, which sends the same-origin header. This is a test-fixture correction, not a Worker behavior change. Validation for commit `a9d0e1c66c1499576f7dab28bb3265d210fff1ef` is pending. No Preview/Production deployment, remote D1 migration, or data write was performed.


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
## 2026-11-27 — MFA challenge replay remediation tests added

- Source changes: database-backed challenge issuance and validation; one-time claim is coupled to TOTP counter or recovery-code consumption in one D1 batch. Enrollment challenge consumption is coupled to MFA credential activation and recovery-code creation.
- Added static/source assertions to `scripts/test-admin-mfa.mjs` and SQLite transaction tests to `scripts/test-admin-mfa-challenge.py` covering first use, replay with a different TOTP factor, recovery-code replay, enrollment replay, expiry and purpose mismatch.
- Added the SQLite test to `.github/workflows/validate-development.yml`.
- **Result pending:** do not report these checks as passed until the new CI run completes. SQLite tests model serialized transaction outcomes; they are not a substitute for authenticated concurrent requests against D1.
- Migration 0020 has not been applied remotely; no Preview/Production deployment or D1 write was performed.

## 2026-11-27 — MFA challenge replay test gap

Source review of `src/worker.js` found that the signed five-minute MFA challenge nonce is not persisted or consumed after successful verification. The current MFA tests cover TOTP vectors, encryption, recovery-code hashing and static source contracts, but do not test single-use challenge replay or concurrent verification against one challenge. This is a high-priority unresolved security finding. No live exploit test was performed. Required retests: sequential replay, concurrent replay, wrong-purpose, expiry and successful fresh challenge after new password login.


### Additional Cloudflare usage-model finding (official docs checked 2026-11-27)

Cloudflare's current limits documentation also lists the deprecated legacy **Bundled** usage model, whose HTTP-request CPU limit is 50 ms; legacy Unbound has limits matching Workers Paid. This is another possible explanation to investigate, but it does not resolve the observed 51–97 ms samples or establish which model applies to this Worker. Confirm the exact Worker Usage Model in the Dashboard. Official source: https://developers.cloudflare.com/workers/platform/limits/ (sections “CPU time” and “Unbound and Bundled plan limits”).
## 2026-11-27 — CPU budget interpretation limitation

Runtime #45879657641 is a test PASS for its isolated runtime and cleanup scope. It does not establish plan compatibility. The 11 non-zero route-level CPU samples (44–97 ms) conflict with the earlier recorded Workers Free 10 ms/request assumption. Account/Worker usage model and effective CPU limit are not yet verified. No compliance conclusion is made. See `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md`.

# Test Report — Sohel Consulting Website

**Updated:** 2026-11-27  
**Branch:** `current-focus-development`  
**Evidence rule:** A test is passed only for the scope and run stated. Source tests do not prove live workflow acceptance.

## Historical verified run: Isolated Argon2id Cloudflare runtime — PASS (recorded 2026-11-27)

- Workflow [#45879657641](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45879657641), run number 67.
- Commit: `275c122fd11019670823902e4e41a1e9bde86543`.
- Job `runtime`: conclusion `success`.
- Precompiled WASM build and bindings passed.
- Disposable Worker deployment, health, hash/verify, correct/wrong password checks, sequential and concurrent request exercise passed.
- Telemetry report succeeded and returned 12 invocation records for the exact disposable Worker.
- Cleanup passed: DELETE HTTP 200; follow-up absence check HTTP 404.
- No application authentication integration, existing Preview deployment, D1 operation, Production change, `main` update or PR merge occurred.

## Request-level invocation observations

The telemetry event source URL included the request path and each event's script name matched the exact disposable Worker. This supports attribution to individual Worker route requests, not isolation of the Argon2 primitive from other route work.

| Route | Count | CPU-time samples (ms) | Wall-time samples (ms) |
|---|---:|---|---|
| POST /hash | 6 | 45, 48, 44, 51, 78, 66 | 63, 48, 44, 51, 79, 66 |
| POST /verify | 5 | 84, 73, 63, 51, 97 | 85, 74, 63, 52, 100 |
| GET /health | 1 | 0 | 0 |

These are small samples from one disposable Worker run. They are not a stable performance distribution, pure KDF-only measurements, or proof of CPU-limit compliance. Reconcile them with the account's actual plan and effective CPU limit before any compliance statement.

## Other recorded validation

- Development website validation run #1557 was triggered by documentation updates. Check its final conclusion before claiming the latest documentation commit passed CI.
- Earlier Preview browser smoke run #45 passed HTTP/security checks and responsive checks for four pages at 390px and 1440px, including unauthenticated Admin entry-state assertions. This is historical smoke evidence, not complete authenticated acceptance.
- Preview deployment Run #16 (2026-11-24) was recorded as successful. Do not assume current development head is deployed.
- Argon2id prototype CI #45856402852 previously passed locked RustSec audit, host tests, Clippy, WASM build/bindings and artifact upload. Check later run history before treating this as latest prototype CI status.

## Acceptance matrix

| Area | Current evidence | Status |
|---|---|---|
| JS syntax/source validation | Development CI #46239914597 passed at f894aff | Passed for that commit |
| Public EN/BN page smoke | Prior HTTP and responsive smoke passed | Partial |
| Admin login entry state | Unauthenticated browser checks passed | Partial |
| Authenticated Admin dashboard | User confirmed access on 2026-11-26 | Access confirmed only |
| MFA enrollment and fresh MFA login | Owner reported a successful fresh Preview password-plus-authenticator sign-in; not independently observed | Owner-reported Preview journey |
| Recovery code single use | Automated source/SQLite checks; live Preview single-use remains open | Partial |
| RBAC direct API allow/deny | Worker handler/contract tests pass in CI; limited-role Preview acceptance remains open | Partial |
| CMS concurrency and stale-write 409 | Source implementation exists; two-session Preview acceptance pending | Not tested |
| Page Builder | Actual Worker/local D1 lifecycle, persistence and injected rollback tests pass locally and in CI; Preview/browser acceptance remains open | Local and CI passed; Preview incomplete |
| Cloudinary upload/media inventory | End-to-end acceptance pending | Not tested |
| Courses, pricing and registration | End-to-end acceptance pending | Not tested |
| Inquiry, quotation and enrollment | End-to-end acceptance pending | Not tested |
| Chat workflow | End-to-end acceptance pending | Not tested |
| OWASP ASVS Level 2 | No completed requirement-by-requirement report | Not tested |
| Production backup/migration/secrets | Preflight evidence incomplete | Not tested |
| Production deployment | Not performed in this checkpoint | Not deployed |

## MFA migration compatibility and CI — 2026-11-27

- Branch: `current-focus-development`; tested commit: `0832630d1b3dd034db064a7d778df5a5eeaa1ea0`.
- GitHub Actions [validation run #46002420731](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002420731): validation job completed successfully.
- The test applies migrations `0019_admin_mfa.sql` then `0020_admin_mfa_challenge_state.sql` to SQLite and checks challenge replay, expiry, purpose, TOTP counter, recovery-code replay, enrollment replay and MFA-disable/reset factor/session atomicity.
- The initial failure was a test fixture violating migration 0019's enabled-credential CHECK constraint (enabled credentials require `secret_ciphertext`). The fixture was corrected; no production code change was needed for this failure.
- This is SQLite transaction/schema compatibility evidence, not a live Cloudflare D1 migration or Preview runtime test. Migration 0020 remains unapplied remotely pending explicit authorization.
- Preview deployment and runtime smoke workflows were skipped; Production remains untouched.

## Test execution policy

Record run ID/URL, tested commit, environment, exact scope, result, metrics, limitations, cleanup and side effects. Use synthetic records only with explicit authorization. Never submit real business records as test data.

## Preview deployment MFA gate — 2026-11-27

The guarded Preview deployment workflow now runs `python3 scripts/test-admin-mfa-challenge.py` alongside the existing MFA cryptographic/source-contract checks before any Preview deployment step. This adds the SQLite migration-order, challenge replay, expiry, purpose, recovery-code and factor/session transaction checks to the deployment gate. It does not apply migration 0020 or deploy the Worker. The workflow change is on `current-focus-development`; its CI validation is pending.

## Preview workflow and development CI gate — 2026-11-27

- Validation run [#46002620627](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002620627) passed for commit `0bf2e16032b97bab504170caa8d1738aded25c74` on `current-focus-development`.
- The successful job parsed the Preview deployment workflow YAML and passed all listed source, contract and SQLite tests, including `scripts/test-admin-mfa-challenge.py`.
- The guarded Preview deployment workflow now includes that MFA transaction test before its deployment steps. The workflow change was syntax-validated; this CI run did not dispatch the deployment workflow.
- No remote migration, Preview deployment or Production operation occurred. The last known Preview D1 migration state still requires a fresh read-only audit to confirm it remains current.


## 2026-11-27 — Executable Admin RBAC route matrix added

Added an executable test matrix to `scripts/test-rbac-contract.mjs`. It extracts and runs the actual `requiredPermission(path, method)` function from `src/worker.js` and asserts representative read/manage mappings across dashboard, courses, registrations, inquiries, CMS, site content, styles, pages, media, analytics and chat. It also checks Admin-only identity/user routes, unknown paths, the media-audit unsupported-method case, and ensures an unsupported method does not receive a read permission. This is a deterministic unit-level check of the permission mapper, not an authenticated API test: it does not prove role/session enforcement, HTTP status codes or Cloudflare D1 behavior. CI is pending. No Preview deployment, migration, D1 write or Production change was performed.


## 2026-11-27 — Admin and limited-user permission normalization tests added

Extended the RBAC test to execute the actual `permissionsFor()` implementation. New cases assert that Admin receives the complete permission set, limited users retain only allowlisted permissions, malformed JSON grants no permissions, and non-array permission data grants no permissions. Combined with the route-to-permission matrix, this strengthens deterministic unit coverage of the permission model. It still does not exercise authenticated HTTP requests, session revocation, 401/403 responses or live D1. CI is pending. No remote migration, Preview deployment or Production change was performed.


## 2026-11-27 — Read-only Admin route method allowlist

- Updated `requiredPermission()` so Admin summary, registrations, inquiries, analytics, and chat-conversation collection endpoints receive their view permission only for `GET`.
- Extended `scripts/test-rbac-contract.mjs` to execute the real permission mapper and assert that `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS` return no permission requirement for those read-only routes.
- Validation status: CI pending. These are isolated function/contract tests, not authenticated Worker HTTP tests or Preview runtime checks.
- No D1 migration, Preview deployment, or Production action was performed.


## 2026-11-27 — Authenticated Admin API handler tests

- Added `scripts/test-admin-api-auth.mjs`; it invokes the actual Worker `fetch()` handler with signed test sessions and a controlled D1 mock.
- Scenarios: unauthenticated request 401; Admin summary read 200; limited user lacking `dashboard.view` 403; revoked session version 401; disabled account 401; MFA-not-enrolled account 401.
- Added the test to `.github/workflows/validate-development.yml`.
- Validation status: CI pending. The test uses mocked D1 and does not establish remote D1/Preview behavior.
- No Preview or Production deployment/migration was performed.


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

## 2026-11-28 — Admin account self-protection tests

Added three real-Worker-handler assertions in `scripts/test-admin-api-auth.mjs`: an authenticated Admin receives HTTP 400 when attempting to disable their own account, demote their own account, or delete their own account. The tests use signed sessions and mocked D1 and do not perform writes to a real database.

The expected suite count is 32 (previously documented 29 plus three); the CI output must confirm the actual emitted counter. CI for commit `240ec22c2cb733db2cba285a09920616c5e0ff00` is pending. This does not verify target-account updates, last-active-Admin protection, password reset, or actual session revocation against D1. No Preview/Production deployment or migration occurred.

## 2026-11-28 — Self-protection test fixture correction

CI identified that the new DELETE self-account test did not reach the route's self-delete check because the fixture user ID was not UUID-shaped. Updated `sessionCookie()` to accept a test identity override and use the same UUID in the signed token and route path. This corrects the test setup only. Previous run failed on the DELETE assertion (403 versus expected 400); rerun for fix commit `d56c8ecdfecb8b208b109b1f10535ef7230f5066` is pending.


## 2026-11-28 — Atomic last-active-Admin protection added (CI pending)

- Replaced the separate active-Admin count followed by an account update with a single conditional SQL UPDATE for both account PATCH and DELETE paths. When an active Admin is being demoted or disabled, the UPDATE succeeds only if another active Admin row exists at statement evaluation time.
- Added optimistic role/active-state predicates so a concurrent change to the target account causes a conflict rather than silently applying an update based on stale state.
- The handler checks D1's reported affected-row count. A rejected last-Admin transition returns HTTP 409; a target deleted during the operation returns 404.
- Updated the mocked Worker-handler tests and added scripts/test-admin-last-admin-sqlite.py, which executes the conditional SQL against SQLite and verifies that two sequential removal attempts cannot remove both active Admins, and that the sole active Admin is preserved for both PATCH and DELETE forms.
- Evidence limitation: SQLite tests validate SQL behavior and serialized statement outcomes. They are not a live Cloudflare D1 concurrency test and do not prove concurrent request behavior in the deployed Worker. CI must pass before this change is recorded as validated.
- No remote D1 migration, Preview deployment, Production deployment, secret/configuration change, main update or PR merge was performed.


## 2026-11-29 — Competing last-Admin removal transaction coverage

- Extended `scripts/test-admin-last-admin-sqlite.py` to run five rounds of concurrent PATCH-demotion and DELETE-disable attempts using separate SQLite connections.
- Each round requires one conditional update to succeed, the competing update to affect zero rows, and exactly one active Admin to remain.
- The existing `Validate development website` workflow already runs this script; no workflow change was required.
- CI status for this new test: pending.
- Limitation: SQLite serializes the competing write transactions. This is not proof of Cloudflare D1 concurrency semantics or deployed Worker behavior.
- No remote D1 migration/write, Preview deployment, Production change, `main` update or PR merge occurred.


## 2026-11-29 — Development CI completed successfully; Preview MFA runtime remains open

- Run [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) completed with conclusion **success** for commit `31303544a89a517294cf77b536284456faa77cee` on `current-focus-development`.
- All 22 validation/test steps passed, including Worker/site validation, RBAC contract, authenticated Admin API integration, five-round competing last-active-Admin SQLite transactions, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, MFA crypto/source-contract and challenge persistence/replay transaction tests, course pricing, registration and quotation tests.
- Review of migration `0020_admin_mfa_challenge_state.sql` and Preview deployment/audit configuration was read-only. SQLite migration-order tests do not prove Cloudflare D1 migration behavior or deployed Worker behavior.
- Migration 0020 has not been applied in this checkpoint. No remote D1 write, Preview deployment, Production change, `main` update or PR merge occurred.
- Next evidence required: fresh manual read-only Preview D1 migration audit; explicit approval before any Preview migration/deploy; then authenticated Preview MFA enrollment/login, sequential/concurrent replay, recovery-code single-use, reset/session revocation and RBAC tests.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Authenticated Preview acceptance remains blocked pending a safe, verified test-account path. Next: inspect existing account/bootstrap design and implement a secure owner-controlled Preview-only onboarding path if needed; obtain explicit approval before creating or modifying any Admin account. Then run authenticated MFA enrollment/login, challenge expiry and replay (sequential/concurrent), recovery-code single-use, MFA reset/session revocation, role-boundary and CMS/Page Builder acceptance.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## 2026-11-29 — Owner-reported Preview Admin access

**Result:** The owner reports successful sign-in and use of the existing Preview Admin account. This verifies that the account-access prerequisite is no longer blocking owner-operated Preview checks.

**Evidence classification:** Owner-reported functional access. It is not an automated authenticated browser test and does not independently prove MFA enrollment state, challenge expiry/replay, recovery-code single-use, reset/session revocation, limited-user RBAC, CMS or Page Builder behavior. Those acceptance items remain open.

## 2026-11-29 — Owner-observed Preview MFA status

**Result:** The owner reports that the existing Preview Admin dashboard displays MFA as enabled.

**Evidence classification:** Owner-observed dashboard status. It does not independently prove successful fresh second-factor authentication, challenge expiration, sequential or concurrent replay rejection, recovery-code single-use, or reset/session revocation. Those tests remain open.

## 2026-11-29 — Owner-confirmed Preview MFA sign-in test passed

**Environment:** deployed Preview Worker, existing Preview Admin account.

**Procedure/result:** owner signed out, initiated a fresh sign-in, observed password acceptance and the second-factor verification screen, submitted a fresh authenticator code, and successfully entered the Admin dashboard. **Result: PASS (owner-observed end-to-end login).** An earlier attempt displayed an invalid/expired challenge message; the fresh sign-in and fresh code succeeded. No OTP or other authentication secret was shared or recorded.

**Evidence boundary:** this is manual owner acceptance for a normal MFA login path. It does not establish challenge replay resistance under sequential/concurrent requests, expiry edge cases, recovery-code single-use, MFA reset/session revocation, role-boundary enforcement, or ASVS Level 2 completion. Those tests remain open.

## 2026-11-29 — Page Builder and Media Library RBAC integration tests passed

Added actual Worker-handler tests proving: (1) `pages.view` can read `/api/admin/pages` but cannot create pages; (2) `pages.manage` passes RBAC and reaches page validation; (3) `media.view` can read `/api/admin/media` but cannot upload or delete; and (4) `media.manage` passes RBAC and reaches the Cloudinary configuration check. Validation [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 workflow steps, including RBAC contract and authenticated Admin API integration tests, for commit `3cd73f527678772ab2764952d1f534dbfa8eaaa1`.

**Limitations:** mocked D1 and synthetic signed sessions; no remote Preview D1/API mutation or real limited-user account was used. Live Preview role acceptance and the remaining security matrix remain open.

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
## 2026-11-29 — Page Builder local Worker/D1 integration suite added and run

`node scripts/test-page-builder-d1.mjs` passed locally using Wrangler 4.169.0, the actual Worker handlers, and the complete 0001–0020 migration chain applied to a fresh local D1 database. The suite verified create/save/publish/delete persistence, CMS/version/audit cleanup, rollback after injected create and delete failures, duplicate-slug rejection, missing-page update/delete, language immutability, and two concurrent saves. Both concurrent saves succeeded and the final D1 row contained one complete submitted edit, matching the existing handler behavior (no Page Builder revision token/conflict response).

Isolation evidence: Wrangler printed `Resource location: local`; all D1 calls passed `--local` with `wrangler.test.toml`, whose binding uses the test-only ID `00000000-0000-0000-0000-000000000001`; Worker and D1 CLI child environments blank Cloudflare API credentials. The test stopped Wrangler and removed its unique OS-temp persistence directory and seed/trigger files. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed on implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`. This is local Worker/D1 evidence only. No Preview/Production mutation or live acceptance is claimed.

## 2026-11-29 — Local MFA/RBAC preflight command results

All commands below were run on local `current-focus-development` HEAD `669a685085cd4ed5a31b6c5a5732b61ffbe0ce0b`; no remote resources were accessed.

Passed:

- `Get-Content src/worker.js -Raw | node --input-type=module --check`
- `node --check assets/site.js`
- `node scripts/validate-site.mjs` — 29 HTML files, links and inline JavaScript passed.
- Node workflow tests: `scripts/test-rbac-contract.mjs`, `scripts/test-admin-api-auth.mjs` (66 scenarios), `scripts/test-page-builder-worker.mjs`, `scripts/test-cms-atomicity.mjs`, `scripts/test-page-builder-atomicity.mjs`, `scripts/test-cms-initialization-atomicity.mjs`, `scripts/test-cms-initialization-recovery.mjs`, `scripts/test-cms-revision-contract.mjs`, `scripts/test-password-hash.mjs`, `scripts/test-admin-mfa.mjs`, `scripts/test-course-pricing.mjs`, `scripts/test-registration-workflow.mjs`, and `scripts/test-quotation-response.mjs`.
- Four Python 3.13.17 SQLite tests: `scripts/test-admin-last-admin-sqlite.py`, `scripts/test-page-builder-sqlite.py`, `scripts/test-cms-revision-sqlite.py`, and `scripts/test-admin-mfa-challenge.py`.
- Documentation consistency: all six status documents contain the preflight baseline; relevant technical files are listed in the transaction diff; `git diff --check` passed after the updates.

Unavailable, not passed:

- `node scripts/test-page-builder-d1.mjs` exited 1 because Wrangler is not installed/available (`'wrangler' is not recognized`). Its cleanup output confirmed the temporary `sohel-page-builder-d1-*` directory and disposable local D1 state were removed. Thus actual Wrangler Worker/local-D1 Page Builder coverage and actual Worker/local-D1 MFA coverage were not run here.
- Full GitHub Actions CI was not run for this local commit. Existing baseline CI #46241124254 passed for the earlier commit `9df5a9feb7ed758963062dd5b686e915ee2f9749`; it does not validate this HEAD.
- No Preview acceptance, Preview database operation, Worker deployment, or Production operation was performed.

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

Executed command set for this rerun:
- `node scripts/test-admin-mfa-d1.mjs` with `WRANGLER_BIN` pointed to the temporary Wrangler 4.169.0 JavaScript entry point; passed.
- `node scripts/test-page-builder-d1.mjs` with `WRANGLER_BIN` pointed to the temporary Wrangler 4.169.0 Windows command shim; passed.
- Individual Node commands passed: `scripts/validate-site.mjs`, `test-rbac-contract.mjs`, `test-admin-api-auth.mjs`, `test-page-builder-worker.mjs`, `test-cms-atomicity.mjs`, `test-page-builder-atomicity.mjs`, `test-cms-initialization-atomicity.mjs`, `test-cms-initialization-recovery.mjs`, `test-cms-revision-contract.mjs`, `test-password-hash.mjs`, `test-admin-mfa.mjs`, `test-course-pricing.mjs`, `test-registration-workflow.mjs`, and `test-quotation-response.mjs` (14/14).
- Python 3.13.17 commands passed: `test-admin-last-admin-sqlite.py`, `test-page-builder-sqlite.py`, `test-cms-revision-sqlite.py`, and `test-admin-mfa-challenge.py` (4/4).
- `Get-Content -Raw src/worker.js | node --input-type=module --check`, `node --check assets/site.js`, and `node --check` on both modified D1 runners passed; `git diff --check` passed.
- Ruby and PyYAML were unavailable, so the workflow YAML parse step was not reproduced locally.


Local test-runner commit: 6b6484e2146ca009940a5f464844e1632e4f87d7 (parent 4825243969531a9c1ffa6da9b7dfd0e17078a9df). It is present only on local current-focus-development; the fetched GitHub branch remains d15fc2cdb2455974a97d5cfad9f47174a90d67db and the local branch is 7 commits ahead. No push was made and no CI run exists for this local commit.

## 2026-11-30 — Synchronization and acceptance preflight

Evidence for local HEAD `e421ba267dd074c8da9da7a1851f1e5a8cc814f4` on `current-focus-development`: actual Wrangler Worker/local-D1 MFA and Page Builder integration suites passed after stabilization; 14/14 non-D1 Node scripts and 4/4 Python 3.13.17 SQLite suites passed; syntax checks passed; site validation covered 29 HTML files. Local D1 runners confirmed fixture/database cleanup. Ruby and PyYAML were unavailable for local workflow YAML parsing. These results are local only.

Latest available Actions evidence is for remote SHA `d15fc2cdb2455974a97d5cfad9f47174a90d67db`: [development validation #46249533703](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533703) and [PR validation #46249535478](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249535478) succeeded; [Preview deployment #46249533708](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533708) was skipped. No CI run exists for local commits. No authenticated Preview or Production acceptance occurred.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.
