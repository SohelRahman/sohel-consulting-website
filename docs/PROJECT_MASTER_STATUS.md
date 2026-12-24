## Latest verified milestone — local MFA Worker/D1 coverage (2026-11-29)

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

At local HEAD `edccf15bb0346106df0dd407fd0aa2126b9d0d8c` on `current-focus-development` (2 commits ahead of the last fetched remote), added `scripts/test-admin-mfa-d1.mjs` and an actual Wrangler local Worker/D1 MFA suite. It applies migrations 0001–0020 and tests purpose-bound challenge issuance, TOTP success, invalid/expired/replayed challenges, concurrent consumption, injected D1 rollback, recovery-code single use, password/fresh-factor reset, session-version revocation, audit persistence and limited-role RBAC. The validation workflow now includes the suite, but current-commit CI has not run because push safety remains unverified.

Four concurrent local HTTP race pairs produced three conditional-batch 409 rejections and one early-reader 401 rejection; each had exactly one accepted factor/session. Actual Page Builder Worker/D1 regression passed. All 14 workflow Node scripts and four Python SQLite tests passed, along with syntax, site validation and `git diff --check`. Ruby workflow YAML parsing was unavailable. Both actual D1 runners confirmed cleanup of isolated local state. No Preview/Production resources changed and no authenticated Preview acceptance occurred.

Next priority: verify safe GitHub synchronization without unintended Preview deployment, then obtain explicit approval for controlled authenticated Preview MFA/RBAC acceptance. Page Builder browser workflows and broader accessibility/security assessment remain open.
## Current MFA local integration milestone — 2026-11-29

At local HEAD `edccf15bb0346106df0dd407fd0aa2126b9d0d8c` on `current-focus-development` (2 commits ahead of the last fetched remote), a Wrangler local Worker/D1 MFA suite was added and passed. It applies migrations 0001–0020 and tests purpose-bound challenge issuance, TOTP success, invalid/expired/replayed challenges, concurrent consumption, injected D1 rollback, recovery-code single use, password/fresh-factor reset, session-version revocation, audit persistence and limited-role RBAC. It is wired into `.github/workflows/validate-development.yml`; current-commit CI has not run because push safety remains unverified.

Four concurrent local HTTP race pairs produced three conditional-batch 409 rejections and one early-reader 401 rejection, with one factor/session success per challenge. The actual Page Builder Worker/D1 regression and all 14 workflow Node plus four Python tests passed. Syntax, site validation and `git diff --check` passed; Ruby was unavailable for the workflow YAML parser. Both integration runners reported cleanup of their isolated local D1 fixtures. No Preview/Production resources changed and no authenticated Preview acceptance occurred.

Outstanding acceptance: controlled MFA/RBAC Preview tests, Page Builder browser workflows, and broader security/accessibility assessment. Next priority: verify safe GitHub synchronization without an unintended Preview build, then obtain explicit authorization for authenticated Preview acceptance.

## Historical baseline (superseded where stated below) — 2026-11-29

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

## 2026-11-29 — Preview D1 migration 0020 applied and verified

The Preview migration workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) completed successfully after explicit owner approval. It verified the dedicated `consulting-preview-db` target (ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`), confirmed `0020_admin_mfa_challenge_state.sql` was the only pending migration, applied exactly that one migration, and verified Wrangler reported no migrations remaining. The workflow is restricted to the development branch and contains an exact pending-migration allowlist. The earlier read-only audit [#46228349111](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228349111) had established the pre-migration state. No Worker deployment, Production database action, `main` update or PR merge occurred. Migration application is complete; Preview Worker deployment still requires separate approval. Authenticated MFA enrollment/login, sequential/concurrent replay, recovery-code single-use, reset/revocation and RBAC acceptance remain outstanding.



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
## 2026-11-27 — MFA challenge single-use remediation implemented in source

- Added additive migration `migrations/0020_admin_mfa_challenge_state.sql` to persist challenge nonce, user, purpose, expiry and one-time consumption claim.
- Updated `src/worker.js`: issue a database-backed challenge, reject absent/expired/consumed or purpose-mismatched challenge state, and atomically claim the challenge with the TOTP counter or recovery-code consumption in a D1 batch. Enrollment confirmation consumes its challenge in the same batch as credential activation and recovery-code issuance. Expired challenge rows are cleaned when a new challenge is issued.
- Added source-contract checks to `scripts/test-admin-mfa.mjs` and SQLite transaction/replay tests in `scripts/test-admin-mfa-challenge.py`; wired the latter into `.github/workflows/validate-development.yml`.
- **Status: source implementation complete; CI result pending.** Migration 0020 has not been applied to Preview or Production. No Preview deployment, D1 write, Production action, `main` update or PR merge was performed.
- Required next gates: confirm CI passes; independently review D1 batch semantics and migration; obtain explicit approval before Preview migration/deployment; then test sequential and concurrent replay against the deployed Preview Worker with controlled test account.
## 2026-11-27 — MFA challenge replay gap found in source review

- Read-only review of `src/worker.js` found the signed five-minute MFA challenge nonce is not persisted or consumed. A successful MFA verification issues a session without invalidating that challenge. TOTP counter and recovery-code one-time checks do not prevent using a different valid factor against the same challenge during its lifetime.
- This is a high-priority source-review finding, not a live exploit demonstration. MFA acceptance is blocked until challenge state is persisted and consumed atomically with factor consumption; add sequential and concurrent replay tests.
- Next code task: implement single-use MFA challenge persistence/consumption on `current-focus-development`, with a new additive migration and deterministic tests. No migration application or Preview deployment without explicit approval.


### Additional Cloudflare usage-model finding (official docs checked 2026-11-27)

Cloudflare's current limits documentation also lists the deprecated legacy **Bundled** usage model, whose HTTP-request CPU limit is 50 ms; legacy Unbound has limits matching Workers Paid. This is another possible explanation to investigate, but it does not resolve the observed 51–97 ms samples or establish which model applies to this Worker. Confirm the exact Worker Usage Model in the Dashboard. Official source: https://developers.cloudflare.com/workers/platform/limits/ (sections “CPU time” and “Unbound and Bundled plan limits”).


## 2026-11-27 — Argon2id CPU-limit discrepancy blocks integration

- Runtime #45879657641 passed and returned route-identifiable invocation CPU metrics: /hash 44–78 ms (6 events), /verify 51–97 ms (5 events), health 0 ms (1 event). These are Worker invocation metrics, not isolated KDF primitive timings.
- This conflicts with the prior recorded assumption that the linked account was Workers Free at 10 ms/request. Current Cloudflare documentation still states Free 10 ms/request, Paid Standard 30-second default (up to 5 minutes), and limited flexibility only for infrequent over-limit invocations. Eleven non-zero route samples exceeded 10 ms.
- The prototype Wrangler config has no explicit `limits.cpu_ms`; effective account/Worker usage model remains unverified. Do not infer that the account upgraded or that the 10 ms limit was exceeded/ignored without dashboard evidence.
- **Blocker:** obtain read-only Cloudflare Dashboard evidence for account plan/usage model, disposable Worker Usage Model and CPU limit, invocation outcome details, and the application Preview Worker's own effective limit. No plan upgrade, charge, CPU-limit change or config change is authorized.
- Argon2id remains isolated and not approved for application authentication. See `docs/PASSWORD_STORAGE_DESIGN_ASSESSMENT.md` and `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md`.


## 2026-11-27 — Argon2id request-level telemetry verified; project records expanded

- Isolated runtime workflow [#45879657641](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45879657641) passed at commit `275c122fd11019670823902e4e41a1e9bde86543`. The corrected jq telemetry reporter succeeded and Cloudflare returned 12 invocation records for the exact disposable Worker.
- Event source URLs provided request paths: 6 `POST /hash` invocations (CPU ms: 45, 48, 44, 51, 78, 66), 5 `POST /verify` invocations (CPU ms: 84, 73, 63, 51, 97), and one `GET /health` invocation (0 ms). These are route-level Worker invocation metrics, not isolated Argon2 primitive timings; sample sizes are small and do not establish a stable distribution.
- CPU values of 44–97 ms must be reconciled with the account's actual Cloudflare plan and effective per-request CPU limit. Do not claim CPU-limit compliance. Resolve this before any KDF integration decision.
- Cleanup verified: disposable Worker DELETE HTTP 200 and follow-up GET HTTP 404. No application authentication integration, existing Preview deployment, D1 operation, Production change, `main` update or PR merge.
- Created `NEXT_CHAT_HANDOVER.md`, `DEVELOPMENT_STRATEGY_WBS.md`, `docs/TEST_REPORT.md` and `docs/SECURITY_BASELINE.md`; updated `README.md` with the project-document index. The six requested project-control documents now exist on `current-focus-development`.
- Next engineering gate: verify current Cloudflare plan/CPU limit against the observed invocation metrics, then resume authenticated Preview MFA/RBAC and CMS/workflow acceptance. Formal OWASP ASVS Level 2 remains incomplete.


## 2026-11-27 — Argon2id telemetry reporter correction; TinyFish ground rule

- Corrected the isolated Argon2id runtime workflow's jq field access quoting for the Cloudflare invocation report. Commit: `6a776de5e9f6cd58462d0dd086d1845aebfcd99e`.
- This is a reporting-only source correction. A fresh workflow run is required before claiming the parser is fixed or telemetry correlation is validated; the previous run remains failed.
- TinyFish operating rule: use it when it materially improves engineering execution, browser testing, Preview inspection or research; avoid unnecessary calls and avoidable charges. Never perform unauthorized data mutations, authenticated actions, Production changes or configuration changes. Record meaningful evidence in project docs.
- Existing boundaries remain: work on `current-focus-development`; do not merge PR #1 or update `main`; no Production, D1 write/migration, existing Preview deployment or secret changes without explicit approval.


## 2026-11-27 — Third Argon2id telemetry run; correlation improvement queued

- Isolated runtime [#45878008941](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45878008941) passed on current-focus-development at commit 69a68d0af39f705dcb722bb408e2657ae2383893.
- Cloudflare returned two invocation records for the exact disposable Worker: **59 ms CPU / 59 ms wall** and **96 ms CPU / 99 ms wall**. Event keys were $metadata, $workers, dataset, source and timestamp; no request path/method appeared in the inspected fields. Endpoint attribution remains unproven.
- Two concurrent hashes took 123.828 ms combined client wall time. WASM memory stabilized at 323 pages after growth from 17. Cleanup was verified (DELETE 200, GET 404).
- Runtime workflow commit 065c0e16cc99d621508ab8a2b35dbb3bc56dc243 adds a client request timeline and exposes invocation timestamp/source/dataset plus nested field names to test timestamp-based correlation. Runtime validation is pending.
- These remain invocation-level samples only. No per-operation CPU claim, CPU-limit compliance claim, application authentication integration, Production deployment, D1 operation, main update or PR merge.


## 2026-11-27 — Second isolated Cloudflare telemetry run

- Runtime [#45877435363](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45877435363) passed on `current-focus-development` at commit `db0b46bec19cda5c78080d86963ea9060aeb00fd`.
- Cloudflare Observability returned two records for the exact disposable Worker: **59 ms CPU / 60 ms wall** and **0 ms / 0 ms**. The records are invocation-level and cannot be attributed to individual hash or verify routes. Do not claim per-operation CPU cost or CPU-limit compliance.
- Sequential JavaScript hash/verify timing fields rounded to 0 ms; two concurrent hashes took 134.572 ms combined client wall time. WASM memory grew 17 → 323 pages and remained stable.
- Cleanup verified: temporary Worker DELETE HTTP 200; subsequent GET HTTP 404.
- Together with run #45876662415 (58 ms CPU / 60 ms wall in one event), this is a second independent runtime with a non-zero invocation sample, not a sufficient distribution. Request-level correlation and additional samples remain the next gate.
- No application authentication integration, existing Preview deployment, D1 operation, Production change, `main` update or PR merge.
## 2026-11-27 — First Cloudflare CPU-time sample captured

- Runtime #45876662415 passed and returned one Cloudflare invocation event filtered to the exact disposable Worker. Platform telemetry: **58 ms CPU time**, **60 ms wall time**. This is the first actual CPU-time sample; it is not derived from JavaScript timers.
- One invocation event is insufficient for endpoint attribution, stable performance characterization, or CPU-limit compliance claims. Repeat independent runs and collect a distribution.
- Same run: two concurrent hash requests took 126.997 ms combined client wall-clock; WASM memory grew 17 → 323 pages and remained stable; temporary Worker deletion and absence were verified.
- Website validation #45876662428 passed. CPU-time characterization remains open.
## 2026-11-27 — Argon2id runtime passed; Observability query corrected

- Isolated runtime run [#45875891768](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45875891768) passed precompiled WASM build, temporary Worker deployment, health, hash/verify, correct/wrong password checks, sequential/concurrent requests and cleanup (delete HTTP 200; absence HTTP 404).
- Runtime observations: two concurrent hash requests; 683.469 ms combined wall-clock; WASM memory 17 → 323 pages and stable after subsequent requests. JS `performance.now()` samples rounded to 0 ms and are not CPU-time measurements.
- Cloudflare Observability keys discovery exposed CPU and wall-time fields, but the query returned zero invocation groups. Review against current Cloudflare API documentation identified a query-shape error: `view` belongs at the top level of the query request, not inside `parameters`. The query also lacked a script-name filter.
- Corrected `.github/workflows/test-argon2id-cloudflare-preview.yml` to use top-level `view: "invocations"`, dataset parameters and a `$workers.scriptName` equality filter for the exact disposable Worker. Commit `09e84882e5eac8099dddbf3cc15dd5bf1f6ee090`.
- Runtime rerun [#45876662415](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45876662415) and website validation [#45876662428](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45876662428) were in progress at documentation time. CPU-time evidence remains unverified until actual invocation samples are returned.
- Reference: https://developers.cloudflare.com/api/resources/workers/subresources/observability/subresources/telemetry/methods/query/ .
- No application authentication integration, existing Preview deployment, D1 operation, Production change, `main` update or PR merge.

## 2026-11-27 — Runtime harness follow-up correction

- The health-probe correction worked: runtime #45875591303 successfully deployed the isolated Worker, uploaded its temporary test token, passed the health probe and proceeded through hash/verify and sequential/concurrent request checks.
- The run then failed in its result-reporting code with `ReferenceError: concurrent is not defined`; the harness declared `concurrentBodies` but reported `concurrent.length`. The EXIT cleanup still deleted the temporary Worker (HTTP 200) and verified absence (HTTP 404).
- Corrected `.github/workflows/test-argon2id-cloudflare-preview.yml` to report `concurrentBodies.length`. Commit: `fa48da65de2aec6d34c0611ba834fda0dced8976`.
- A fresh runtime run and final prototype CI result are required. No CPU-time evidence was captured; do not treat this as runtime acceptance.
- No application authentication, existing Preview, D1, Production or `main` changes.

## 2026-11-26 — Argon2id runtime health probe diagnostic correction

- Inspected failed isolated runtime #45860426221. Precompiled WASM build and deployment succeeded, temporary test secret upload succeeded, but the health probe received HTTP 404 after ten retries. The Worker intentionally returned the same 404 for unauthorized requests and unknown routes, preventing the harness from distinguishing a token/configuration issue from route propagation.
- Changed only `prototypes/argon2id-wasm/worker.mjs`: the non-sensitive `GET /health` response now runs before the test-token guard. `POST /hash` and `POST /verify` remain protected by the temporary test token. This is limited to the isolated prototype Worker.
- Commit: `4d513470159e48e3a7f18790974fa56c8c110dcc` on `current-focus-development`.
- Website validation run #45875591292 passed. Prototype CI #45875591553 and isolated runtime run #45875591303 were in progress at documentation time; their results must be checked before marking this correction verified.
- No application authentication integration, D1 operation, existing Preview deployment, Production change, `main` update, branch reconciliation or PR merge occurred.
- CPU-time evidence remains outstanding and must not be inferred from JavaScript wall-clock timing.

## 2026-11-26 — Node.js toolchain patch pin

- Pinned Node.js `22.23.5` across the Argon2id prototype CI, isolated Cloudflare runtime workflow and password-KDF benchmark workflow.
- Pinned the benchmark workflow's setup-node action to immutable v4.4.0 commit `49933ea5288caeca8642d1e84afbd3f7d6820020`.
- Prototype CI #45860260434 is running the audit/test pipeline; isolated runtime rerun #45860426221 is queued. Exact-patch CI verification remains pending.

## 2026-11-26 — Argon2id runtime transient response handling

- Unfiltered diagnostic run #45859485701 deployed the Worker but a `/verify` request returned HTML instead of JSON. The exact HTTP status/content type was not captured by the previous client. The run failed before telemetry query; no invocation samples were captured.
- Cleanup still passed: temporary Worker deletion HTTP 200 and absence check HTTP 404.
- Updated the isolated runtime harness with bounded retry/backoff for transient non-JSON, HTTP 5xx and HTTP 429 responses, and clearer persistent-error diagnostics. Rerun #45859898860 is queued.
- CPU-time evidence remains outstanding. Cloudflare exposes CPU/wall-time keys, but a usable invocation query has not yet returned records.

## 2026-11-26 — Argon2id invocation query diagnostic

- Runtime #45857773930 passed deployment, hash/verify, correct/wrong password, sequential/concurrent checks and cleanup (HTTP 200 deletion; HTTP 404 absence verification). Two concurrent hashes: 124.138 ms combined wall-clock; WASM memory grew from 17 to 323 pages and remained stable.
- Cloudflare keys API exposed `$workers.cpuTimeMs` and `$workers.wallTimeMs`. Invocation query completed successfully but returned zero invocation groups. No CPU-time result is claimed.
- Removed the unverified `$metadata.service` script-name filter and added sanitized event/metadata inspection. Unfiltered diagnostic runtime #45859485701 is in progress.
- Prototype CI #45856402852 passed locked RustSec audit (34 dependencies, 1,568 advisories loaded), full tests/build and provenance artifact upload (ID `15134694932`).
- No application authentication, D1, `main`, existing Preview or Production resources changed. Integration remains blocked pending CPU-time evidence, independent rebuild, signed provenance, dependency/license review and external security assessment.

## 2026-11-26 — Argon2id CI and isolated runtime verification update

- Prototype CI [#45856402852](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45856402852) passed formatting, host tests, Clippy, WASM compilation/bindings, Node integration/memory-growth tests, locked RustSec audit and provenance artifact upload. `cargo audit` scanned 34 locked dependencies against 1,568 loaded advisories and exited successfully.
- Provenance artifact ID `15134694932`; uploaded ZIP SHA-256 `23a22e405dbd50f682fe00eb50f5cc6bb8866a7544caf0594c5d83c600399f77`. License inventory is captured but still needs manual review; signed attestation and independent clean rebuild remain open.
- Isolated runtime [#45856609844](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45856609844) passed deployment, health, PHC hash/verify, correct/wrong password checks, sequential/concurrent checks and cleanup (deletion HTTP 200; absence HTTP 404).
- WASM memory grew from 17 to 323 pages and remained stable. Two concurrent hashes took 160.404 ms combined wall-clock; per-operation timer samples were 0 ms. These are not CPU-time measurements.
- The telemetry API key discovery returned only `$metadata.service`. Current Cloudflare API docs confirm `$metadata.service` as a common filter field and support full key discovery with a limit. Runtime workflow corrected in commit `8ee6e9e`; rerun is required before CPU-time can be measured.
- Rust build emitted a future-incompatibility warning for `buf_redux 0.8.4` and `multipart 0.18.0`; inspect their dependency paths. Node is still pinned only to major version 22.
- No application authentication, D1, `main`, existing Preview or Production resources changed. Prototype remains isolated and not approved for integration.

## 2026-11-26 — CPU-time logging deployment queued

- Native invocation logging configuration and measurement procedure are committed.
- Logging-enabled isolated runtime workflow [#45841415366](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45841415366) is in progress at the precompiled-WASM build stage.
- No CPU-time values have been collected yet. Next step after deployment is to inspect the temporary Worker invocation records in Cloudflare Workers Observability and record separate hash/verify CPU-time samples.

## 2026-11-26 — PHC corpus CI and failure-path cleanup verified

- Prototype CI [#45838494936](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45838494936) passed formatting, host tests including the deterministic PHC corpus, Clippy, release WASM compilation, wasm-bindgen bindings, Node adapter/memory-growth tests and artifact upload.
- Controlled failure-path Cloudflare runtime [#45840895843](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45840895843) passed: after runtime checks, the workflow injected the expected failure; cleanup deleted the temporary Worker (HTTP 200), and a follow-up Cloudflare API GET verified absence (HTTP 404).
- In that run, the two-request concurrent batch took 201.874 ms wall-clock; per-operation timer samples remained 0 ms. Memory grew from 17 to 323 Wasm pages and remained stable. No CPU-time value was captured.
- Native Workers invocation logging is now configured in the isolated Wrangler file. Added `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md` with dashboard and API steps. A new runtime deployment is required to activate logging before CPU-time samples can be inspected.
- Failure-path cleanup is resolved for the tested workflow; actual invocation CPU-time evidence remains the next release blocker.

## 2026-11-26 — Native CPU-time observability enabled for isolated Argon2id Worker

- Added native Workers invocation logging at 100% head sampling to `prototypes/argon2id-wasm/wrangler.toml`.
- Added `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md` describing dashboard and Observability API steps, sample association and acceptance criteria.
- Cloudflare documentation confirms invocation CPU time and wall time are separate fields; Workers Logs is included on Workers Free. No Logpush job, external log destination or paid service was configured.
- Actual hash/verify CPU-time samples have not yet been collected. This is instrumentation setup, not CPU-limit compliance evidence.
- The failure-injection workflow #45840895843 status must be checked independently; no failure-path cleanup result is recorded by this documentation change.

## 2026-11-26 — Second Argon2id runtime exercise passed

- Isolated runtime run [#45837980987](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45837980987) passed compiled-WASM build/deploy, Worker health, hash/verify, correct/wrong password checks, sequential and concurrent request checks, and temporary Worker deletion (HTTP 200).
- Memory grew from 17 to 323 Wasm pages and remained stable. Two-request concurrent batch wall-clock was 145.017 ms. Per-operation hash/verify timer samples were again 0 ms; no CPU-time metric was captured.
- This was an ordinary runtime run, not the controlled failure-injection test. Failure-path cleanup remains open.

## 2026-11-26 — Cleanup failure-injection run status correction

- The first opt-in failure-injection runtime run #45838191990 was canceled before execution when a newer push superseded it. No failure-path cleanup result is claimed.
- The latest ordinary runtime run #45838254764 is queued; it does not activate the failure injection.
- The cleanup trap implementation is committed, but failure-path behavior remains unverified until a dedicated marker run completes.

## 2026-11-26 — PHC corpus and failure-path cleanup tests added

- Added deterministic PHC structural/canonical-Base64 mutations and 4,096 arbitrary bounded ASCII parser inputs in `prototypes/argon2id-wasm/tests/phc_input_corpus.rs`.
- Prototype CI #45837980772 passed formatting, host tests (including the corpus) and Clippy; WASM binding generation and Node integration tests were still in progress at this checkpoint.
- Added opt-in post-deployment failure injection to the isolated Cloudflare runtime workflow. Its EXIT trap deletes the temporary Worker and verifies a follow-up Cloudflare API GET returns 404. Runtime CI #45838191990 is pending.
- No Production or application authentication changes.

## 2026-11-26 — Argon2id runtime benchmark completed; next gates opened

- Dedicated prototype CI [Run #45836658113](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45836658113) passed formatting, host tests, Clippy, release WASM build, wasm-bindgen web/Node binding generation, adapter/memory-growth tests and artifact upload.
- Isolated Cloudflare runtime/benchmark [Run #45836666885](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45836666885) passed precompiled-WASM deployment, health, PHC hash/verify, correct/wrong password checks, repeated sequential requests, two concurrent hash requests and temporary Worker deletion (HTTP 200).
- Memory grew from 17 to 323 Wasm pages and remained at 323 pages after the sequential/concurrent exercise.
- Concurrent batch wall-clock was 108.956 ms. Per-operation `performance.now()` samples were all 0 ms, so the per-operation timer did not provide usable resolution. This single run is not a stable latency/load characterization and is not Cloudflare CPU time.
- README and source-level security review were updated. CPU-time evidence (`CPUTimeMs`), meaningful repeated load/memory characterization, broader PHC interoperability, failure-path cleanup and provenance review remain open.
- **Next priority started:** added a deterministic malformed-PHC and arbitrary bounded-input corpus in `prototypes/argon2id-wasm/tests/phc_input_corpus.rs`. CI verification is pending.
- No application authentication, D1, existing Preview, Production or `main` changes.

## 2026-11-26 — Cloudflare Workers runtime compatibility passed

- Isolated runtime CI [Run #45827375696](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45827375696) passed compiled-Wasm import, Worker startup/health, hash generation, correct-password acceptance, wrong-password rejection, memory growth (17 to 323 pages), and temporary Worker cleanup.
- The first attempt failed because the health request raced Worker propagation and Wrangler cleanup hit an authentication API error. The retry added propagation retries and direct Cloudflare API deletion. It confirmed the previous Worker name was already absent and deleted the current Worker with HTTP 200.
- The runtime harness now reports higher-precision `performance.now()` wall-clock durations and tests repeated sequential hash/verify requests plus a two-request concurrent hash batch. These timings are wall-clock measurements, not Cloudflare CPU time.
- A new benchmark/runtime workflow is running at [Run #45836666885](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45836666885). Do not record performance results until the job completes and logs are inspected.
- Cloudflare's Workers Trace Events dataset exposes `CPUTimeMs`; obtaining that metric requires the relevant observability/log access. No CPU-time figure has been verified yet.
- The prototype remains isolated. No application authentication, D1, existing Preview or Production changes.

## 2026-11-26 — Argon2id WASM source-level security review

- Added `docs/ARGON2ID_WASM_SECURITY_REVIEW.md` covering the Rust implementation, JavaScript adapter, temporary Worker harness and CI workflows.
- Positive controls include fixed Argon2id costs, bounded inputs, Web Crypto salt generation, owned working-memory wiping, mutable-buffer cleanup and full-tag comparison.
- Release blockers remain: Cloudflare runtime acceptance, actual invocation CPU-time evidence, concurrency/memory testing and broader interoperability/fuzz coverage.
- The review is source-level only, not an external audit. The prototype remains isolated; no application authentication, stored hashes, D1, existing Preview or Production resources changed.

## 2026-11-26 — Argon2id WASM binding and adapter CI passed

- Development head at this checkpoint: `2c7ceaf635b737694c826b77865c6b2816b0d1d0` on `current-focus-development`.
- Dedicated CI [Run #45818799624](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45818799624) passed formatting, Rust host tests, Clippy, release Wasm compilation, `wasm-bindgen` web/Node binding generation, JavaScript adapter integration tests, explicit Wasm memory-growth testing and artifact upload.
- The Node integration build uses a feature-gated test-only memory-growth export; the ordinary release Worker build does not enable this feature.
- The adapter uses `crypto.getRandomValues` for salt generation and validates input bounds. JavaScript buffer clearing is best effort; immutable strings and runtime/allocator copies cannot be guaranteed erased.
- Independent PHC fixture and working-memory wipe tests are included in the passing host test suite. Interoperability coverage remains a single independent fixture, not a broad fuzz suite.
- The precompiled module is built and bindings are generated in CI. Wrangler compiled-Wasm import, Cloudflare Workers runtime compatibility, CPU-time measurement and temporary Worker cleanup still require a successful isolated runtime workflow.
- No application authentication change, D1 operation, existing Preview deployment, Production action or `main` modification occurred.

## 2026-11-26 — Follow-up rustfmt correction for Argon2id ABI

- The first formatting correction did not cover the second `wasm_hash_phc` export; dedicated CI Run [#14](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45815086593) still failed only at `cargo fmt --all -- --check` for that remaining line wrap. Host tests, Clippy and WASM compilation were skipped.
- Corrected the remaining formatter difference. The next dedicated run must pass before the ABI source is considered verified.

## 2026-11-26 — Argon2id ABI CI formatting failure corrected

- Inspected dedicated prototype CI Run [#13](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45812972475) and its job log. The failure was exclusively `cargo fmt --all -- --check`; host tests, Clippy and WASM compilation were skipped, not failed.
- Applied the exact rustfmt changes reported by the runner. A new dedicated CI run is required before treating the ABI source as verified.
- The next technical gates remain generated wasm-bindgen glue, a JavaScript adapter with CSPRNG salt generation and memory-growth-safe handling, Worker precompiled-module import, and runtime validation. No Preview/Production deployment or application authentication change.

## 2026-11-26 — Bounded wasm-bindgen ABI source added (CI pending)

- Added wasm32-only `wasm-bindgen` exports for fixed-output tag derivation, PHC generation and PHC verification.
- Exports accept `Uint8Array`; password/salt/PHC lengths are checked before copying into Wasm memory. Password copies use `Zeroizing<Vec<u8>>`.
- Added host tests for accepted/rejected ABI lengths. Actual generated JS glue, JS memory-growth tests and Cloudflare Worker module instantiation remain pending.
- No deployment or application authentication change.

## 2026-11-26 — Working-memory zeroization test added (CI pending)

- Refactored the owned matrix wipe into one explicit method used by `Drop`.
- Added a unit test that fills every word in a three-block working matrix with a non-zero pattern, invokes the wipe method and asserts every word is zero.
- This tests the wrapper's zeroization routine; it does not establish guarantees against compiler, allocator, crash or process-termination behavior.
- CI must pass before this source change is considered verified. No WASM ABI, Worker integration, deployment or application authentication change.
## 2026-11-26 — Independent Argon2id PHC fixture added

- Generated a fixed Argon2id PHC string independently using Python `argon2-cffi 25.1.0`, with the prototype's exact v=19 / m=19,456 KiB / t=2 / p=1 profile.
- Added a Rust test that verifies the independent fixture, rejects a wrong password, and requires Rust-generated PHC output to match the independent encoding exactly.
- This is one cross-implementation fixture; CI must pass before it is considered verified. It does not establish WASM ABI safety, memory-wipe correctness, Cloudflare runtime compatibility or performance.
- No application authentication, stored password hashes, Preview Worker, D1 database, secrets or Production resources were changed.

## 2026-11-26 — Argon2id prototype source validation passed

Dedicated CI [#45777843556](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45777843556) passed formatting, three host tests including the Argon2id v=19 KAT, Clippy with warnings denied and optimized wasm32 compilation. Broader development validation [#45777849748](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45777849748) passed. Preview deployment and runtime benchmark were skipped. No Worker or application authentication was deployed or changed. PHC compatibility, ABI, independent interop, memory-wipe test coverage and Worker runtime benchmarks remain pending.

## 2026-11-26 — Argon2id isolated prototype source stage

- Added `prototypes/argon2id-wasm`, pinned to RustCrypto Argon2 0.6.0 immutable commit `dc7e0c25cda9a8421d2604debf548d663886b431`.
- Source implements fixed Argon2id v=19 baseline parameters, bounded password/salt inputs and explicit working-matrix block zeroization on Drop.
- Added upstream KAT, deterministic/differentiation/input-bound tests and dedicated CI for host tests, formatting, Clippy and wasm32 compilation.
- **CI is pending.** No ABI, PHC compatibility, Cloudflare Worker benchmark or app integration is complete. No Preview/Production resources or app auth code changed.
- Release decision: keep this as an isolated source-only prototype until CI, interoperability, memory cleanup and Worker runtime gates pass. Deploy only when the relevant stage is verified and safe.

# Project Master Status

**Latest handover update:** 2026-11-26
**Repository:** `SohelRahman/sohel-consulting-website`  
**Development branch:** `current-focus-development`  
**Latest development head before this status refresh:** `2691600c665e2fbd6703be5264b1ded17ea7fd55` (`current-focus-development`).
**Latest verified source CI:** [Run #1076](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45756744386) passed on application-equivalent merge commit `4aed95bba0af650f3e8c913405852d62dc88e5a0`.

## Active priority — Authenticated Preview acceptance and Production readiness

**Status:** Development validation and Preview HTTP/responsive browser smoke checks have passed. The PBKDF2 runtime compatibility fix is deployed to Preview. The user explicitly confirmed access to the authenticated Admin dashboard with management navigation on 2026-11-26. This is user-confirmed authenticated access; MFA enrollment and recovery-code consumption have not been independently verified from server-side evidence. RBAC and management workflows remain to be tested. Production D1, secrets, environment protections and backup readiness remain unverified. PR #1 remains draft with no recorded reviews.

### Deployment evidence
- Preview URL: https://current-focus-development.sohelrahman118.workers.dev
- Deployment workflow [Run #16](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45319857793) succeeded.
- Deployed source commit: `dd58978d36e1014c3bd99772fe681521d4aa3458`.
- Worker version: `bd3a71ff-a09c-46f1-897c-8b9a07a6d214`.
- Preview D1 identity verified; migrations 0018 and 0019 are applied.
- Source validation, CMS revision contract/SQLite tests and Admin MFA tests passed during deployment.
- Preview-only `MFA_ENCRYPTION_KEY` was provisioned without exposing its value.
- No Production deployment or `main` modification occurred.

### Runtime smoke tests
- Added `.github/workflows/preview-runtime-smoke.yml`, gated to `current-focus-development` commits containing `[preview-smoke]`.
- Checks English and Bangla homepage delivery, Admin and quotation-response pages, unauthenticated Admin API rejection, source/migration/config path denial, and quotation-response privacy headers.
- Workflow [run](https://github.com/SohelRahman/sohel-consulting-website/actions/workflows/preview-runtime-smoke.yml) must pass before marking these HTTP checks accepted.

### Remaining acceptance sequence
1. Confirm whether the opened Admin page is the authenticated dashboard, not only the login/enrollment screen.
2. Complete MFA enrollment and test a fresh MFA login, recovery-code single use and RBAC using the authorized Preview account.
3. Execute two-session CMS concurrency tests and verify stale-write HTTP 409, revision increments and history/audit consistency.
4. Test Page Builder, Media Library/Cloudinary, course, registration, inquiry, quotation and chat workflows.
5. Complete formal OWASP ASVS Level 2 verification and release-readiness review.
6. Complete Production D1 identity/backup/migration-ledger and runtime-secret/environment preflight, obtain required PR review, then merge and deploy.

Do not treat deployment success or CI as browser/runtime acceptance. Keep all tests on Preview and preserve the Production/`main` boundary.

## Completed source priority — Bulk CMS initialization recovery
- Admin preflight blocks more than 400 eligible items before network submission.
- Ambiguous network failures explain safe retry behavior; existing keys are preserved.
- Initialization remains draft-only and content/history/audit writes use one D1 batch.
- Previous development CI run [#45149919998](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45149919998) passed.

## Completed source priority — Admin MFA
MFA source implementation and automated checks passed in [CI run #45149126646](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45149126646). Migration `0019_admin_mfa.sql` is applied to Preview D1 by Run #11. The development Preview deployment workflow provisions `MFA_ENCRYPTION_KEY` if absent without rotating an existing value and runs the CMS/MFA tests. It now has an explicit commit-message-gated push trigger on `current-focus-development`, avoiding changes to `main`. Actual secret provisioning, Preview deployment and browser acceptance remain pending.

## Mandatory operating gates
- Work only on `current-focus-development`; do not modify, merge, rebase or reconcile `main`.
- Never access or expose secret values.
- No migration, D1 write, Cloudflare configuration change or deployment without explicit approval.
- Distinguish source implementation, CI, Preview deployment, Preview runtime acceptance and Production release.
- Update this file, relevant technical documentation and `CHANGELOG.md` in the same implementation commit.


## 2026-11-24 — Preview D1 migrations applied and verified

The authorized Preview migration workflow [Run #11](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/4516057616) completed successfully. Job `migrate-preview` verified the dedicated remote Preview D1 ID `e0317397-77cb-4f36-9d19-2594ff75b0c2` before migration activity. The pre-apply migration list contained `0018_cms_content_revision.sql` and `0019_admin_mfa.sql`. Wrangler reported both migrations with successful status after execution. The final remote migration-list step returned **No migrations to apply!** The job steps `Apply pending migrations to Preview D1 only` and `Verify Preview migration state` both completed successfully.

This is direct GitHub Actions execution evidence for the Preview D1 migration ledger. It confirms the two migrations were applied to the dedicated Preview database. It does not establish that a Worker containing the corresponding source code has been deployed or that runtime/browser acceptance has passed. Production and `main` were not targeted by this workflow.


## Preview deployment trigger gate — 2026-11-24

The guarded Preview deployment workflow now supports a branch-scoped `push` trigger on `current-focus-development` in addition to manual `workflow_dispatch`. The job runs only when the pushed commit message contains the exact marker `[deploy-preview]` or when the event is a manual workflow dispatch. Ordinary pushes to the development branch skip the deployment job. This avoids modifying `main` merely to expose the workflow in the Actions UI, while retaining an explicit deployment gate. The trigger itself does not authorize or execute deployment. No marker commit has been created and no deployment has been run.


## 2026-11-24 — Preview runtime smoke testing initiated

A marker-gated HTTP smoke workflow was added to test the deployed Preview origin. The checks cover the English/Bangla homepage, Admin and quotation-response static pages, unauthenticated Admin API rejection, sensitive source/config path denial, and quotation-response privacy headers. The workflow does not mutate D1 or deploy code. Browser-based functional acceptance remains pending.


### Runtime smoke checkpoint — 2026-11-24

Initial Preview HTTP smoke execution confirmed static page delivery (English/Bangla home, Admin and quotation page), unauthenticated Admin API rejection, and denial of source/migration/config paths. The first run failed only at the quotation-response privacy-header assertion; the workflow's header parser and diagnostic output were corrected. Rerun is pending. Do not mark quotation privacy headers or overall runtime acceptance passed until the rerun succeeds.


### Quotation-response privacy routing remediation — 2026-11-24

The Preview smoke run found that `/quote-response.html` bypassed Worker middleware because it was absent from `wrangler.preview.toml`'s `run_worker_first` list. The response therefore lacked the intended no-store, no-referrer and noindex headers. Added the exact path to the Preview-only Worker-first route list. Deployment and a passing smoke rerun are pending; do not mark this privacy control accepted until both complete.


### Preview privacy routing deployment — 2026-11-24

The Preview-only routing correction for `/quote-response.html` was deployed successfully via [Run #34](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320348541). Deployed commit `55585c4fa3f6927df14776eac508c2eed6efd290`; Worker version `8f6489b1-7ef9-4423-a01a-6bdf63a48755`. Deployment source/CMS/MFA checks passed. Final HTTP smoke confirmation of the no-store, no-referrer and noindex headers remains pending.


### Preview HTTP smoke acceptance — 2026-11-24

Guarded Preview runtime smoke [Run #20](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320457740) passed. It confirmed public English/Bangla homepage, Admin and quotation page HTTP delivery; unauthenticated Admin summary rejection (401); direct source/migration/config path denial (404); and quotation-response no-store, no-referrer and noindex headers. The Preview-only Worker-first route correction for `/quote-response.html` was deployed in Run #34. This closes the listed HTTP smoke gate only. Browser interaction, responsive/accessibility QA, authenticated Admin/MFA, CMS concurrency, Page Builder, Cloudinary/media and business workflow acceptance remain open.


### Responsive browser smoke expansion — 2026-11-24

Expanded the guarded Preview runtime smoke workflow with Playwright/Chromium checks at 390px and 1440px for the English homepage, Bangla homepage, Admin and quotation-response pages. Checks cover successful load, title/body presence, uncaught page errors and horizontal overflow. This provides automated browser smoke evidence but not full manual visual/accessibility or authenticated functional acceptance. The expanded workflow is pending execution.


### Playwright runner adjustment — 2026-11-24

Responsive Chromium smoke execution reached the browser-install step but failed because `ubuntu-latest` resolved to Ubuntu 26.04, unsupported by Playwright 1.55.0. The workflow now uses `ubuntu-24.04`. HTTP smoke checks remain passed; responsive browser results remain pending the rerun.


### Browser smoke workflow checkout correction — 2026-11-24

Playwright/Chromium installed successfully on Ubuntu 24.04, but the browser test failed because the workflow had not checked out the repository containing `scripts/test-preview-browser.py`. Added `actions/checkout@v4` before the smoke steps. Responsive browser assertions remain pending the next run.


### Responsive Preview browser smoke accepted — 2026-11-24

Preview smoke [Run #39](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320815398) passed for the English homepage, Bangla homepage, Admin page and quotation-response page at mobile (390px) and desktop (1440px) viewports. All eight combinations loaded successfully, had title/body content, produced no uncaught browser page errors and had no horizontal overflow. HTTP/API/path/privacy checks passed in the same run. This is public-page smoke acceptance only, not full visual/accessibility or authenticated functional acceptance.

### Next acceptance job — Admin login/MFA entry-state UI

Added read-only browser assertions for visible Admin login controls, required email/password fields, hidden unauthenticated dashboard/MFA panels, and bilingual MFA enrollment/recovery guidance. The next guarded smoke run will execute these checks. Live authenticated MFA enrollment, recovery-code lifecycle and RBAC verification remain blocked on a separately authorized test Admin account; no password or TOTP seed will be requested in chat or committed to GitHub.


### Admin MFA entry-state smoke diagnosis — 2026-11-24

Preview smoke [Run #44](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45321214679) failed only two new MFA copy assertions. All HTTP/security checks, eight responsive page/viewport checks and the development validation workflow passed. The test incorrectly searched visible body text for copy inside panels intentionally hidden before authentication. Corrected the browser test to inspect the enrollment and recovery panels' DOM text directly, including English and Bangla wording. Correction commit: 72d5c51a2b038445943a5b32ea442ed0d1eb4eaa. Guarded Preview smoke rerun is pending. This was a test-only change; no application deployment, D1 mutation, or main-branch change occurred.


### Admin unauthenticated/MFA entry-state smoke accepted — 2026-11-24

Preview runtime smoke [Run #45](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45322065022) passed. HTTP/security checks and all eight responsive page/viewport checks succeeded. Admin assertions verified the visible login panel and email/password fields, hidden dashboard/enrollment/verification/recovery panels before authentication, and English/Bangla MFA enrollment and recovery wording in the hidden-panel DOM. The prior Run #44 failure was a test assertion visibility mistake and has been corrected. This does not establish authenticated MFA, recovery-code lifecycle, replay prevention or RBAC acceptance. No credentials, Worker deployment, D1 mutation or main-branch change was involved.


## 2026-11-26 — Website 8 startup audit and continuity update

### Repository baseline
- Repository: `SohelRahman/sohel-consulting-website` (public; default branch `main`).
- Development branch: `current-focus-development` at `48f87901f2609db8d8b82050087ec67490c43312` (latest branch head observed during this audit).
- Production branch: `main` at `cae9a07bb20b509459231ee43be9f0601770c664` (latest branch head observed during this audit).
- Open PR #1: `current-focus-development` to `main`, title “Build bilingual training registration and admin platform foundation”; it remains open and unmerged in the inspected GitHub response.
- The development branch contains the application, 19 numbered D1 migrations (0001–0019), Worker/API code, English and Bangla pages, Admin UI, CMS, Cloudinary integration, tests, workflows and technical documentation.
- `docs/PROJECT_MASTER_STATUS.md` exists on the development branch. A root-level `PROJECT_MASTER_STATUS.md` does not exist; the authoritative path remains `docs/PROJECT_MASTER_STATUS.md`.

### Fresh CI/runtime evidence
- Development validation [Run #1068](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45322210311), commit `48f87901f2609db8d8b82050087ec67490c43312`, completed successfully on 2026-11-24.
- Preview runtime smoke [Run #45](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45322065022), commit `72d5c51a2b038445943a5b32ea442ed0d1eb4eaa`, completed successfully. Job steps confirmed public page/security checks and responsive Chromium smoke for English homepage, Bangla homepage, Admin and quotation-response pages at 390px and 1440px.
- These are CI and Preview smoke results. They do not establish authenticated Admin/MFA workflow acceptance, complete CMS/business workflow acceptance, or Production release.
- The latest `main` commit found is `cae9a07` (“Fix false-positive read-only migration audit guard”). This is not evidence that the development PR was merged.

### Reconciled current status
- **Implemented on development branch:** bilingual public site, Worker API, D1 migrations 0001–0019, Admin/CMS and documented module capabilities; consult module documents for details.
- **CI passed:** latest source validation run #1068.
- **Preview smoke passed:** HTTP/security checks and public-page responsive smoke run #45.
- **Preview deployment:** previous documentation records Preview Worker deployment and Preview D1 migration application. This audit did not independently re-confirm the live Worker version or re-read the remote D1 migration ledger.
- **Not accepted yet:** authenticated Admin login/MFA enrollment and verification, recovery-code lifecycle/replay prevention, live RBAC, deployed CMS stale-write/concurrency, full Page Builder/Cloudinary and business workflows, comprehensive accessibility/browser QA, and formal ASVS Level 2 sign-off.
- **Production:** no Production deployment or migration is authorized by this audit. The open PR is not merged; keep `main` untouched during routine development.

### Immediate next execution priority
1. Inspect Preview workflow history and deployed Preview commit/version against the current development branch head; read-only only.
2. Review the latest test scripts/workflows and run or extend automated checks that do not require credentials or mutate remote data.
3. Prepare authenticated Admin/MFA acceptance using a designated test account; never request credentials or secrets in chat.
4. Execute CMS concurrency and module-level Preview acceptance only when required test access and explicit remote-action approvals exist.
5. Update this status and changelog after each verified milestone.

### Operational boundary
- Work only on `current-focus-development` for Website 8 development.
- Do not merge, rebase, force-push, alter, or commit to `main` without explicit separate authorization.
- Do not run remote migrations, D1 writes, Cloudflare secret/configuration changes, or Worker deployments without explicit approval.
- Never read, print, request, or commit secret values.
- No work from other projects is in scope for this repository or chat.


## 2026-11-26 — Preview deployment reconciliation (read-only)

- Latest confirmed successful Preview deployment found in the inspected GitHub Actions history: [Deploy run #34](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320348541), deploying commit `55585c4fa3f6927df14776eac508c2eed6efd290` to the isolated Preview Worker. All deployment job steps completed successfully, including Preview Worker/D1 identity verification, source and CMS/MFA checks, secret-presence handling, and Preview-only Worker/static-asset deployment.
- Subsequent deployment workflow runs inspected for commits `02cb4ef`, `72d5c51`, `48f8790`, `adb5dff` and `45fed5a` were skipped by the commit-message/manual-dispatch gate. No later successful deployment was identified in the inspected run history.
- GitHub compare from deployed commit `55585c4` to current development head `45fed5a` reports 39 commits ahead and 0 behind. The changed paths are limited to the Preview smoke workflow, changelog, Preview deployment/status/testing documentation, and `scripts/test-preview-browser.py`. No Worker source, public site asset, Wrangler configuration, or migration file changed in this range. This supports source-level application parity between the last confirmed deployment and current development head; it does not prove that no manual Cloudflare-side change occurred.
- Preview smoke [Run #45](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45322065022) passed against the Preview origin after the #34 deployment. It confirms the specified HTTP/security and responsive public-page smoke assertions at that time, not a current live-edge check on 2026-11-26.
- A direct live-origin check could not be completed in this audit because the web retrieval service could not access either documented Worker hostname. Therefore **current live Worker availability/version remains unverified**; do not report the current live deployment as freshly confirmed.
- No deployment was triggered. The deployment workflow can bootstrap/deploy the Preview Worker and create the Preview-only `MFA_ENCRYPTION_KEY` if missing, so it is a mutating operation. Obtain explicit user approval before running it. No remote D1 read/write, migration, secret read, secret change, Worker deployment, or Production action was performed.

### D1 reconciliation result
- **Source parity:** confirmed for application/runtime files relative to the last confirmed deployment.
- **Last confirmed deployed source:** `55585c4fa3f6927df14776eac508c2eed6efd290` (Run #34).
- **Current development head:** `45fed5af355be5b4bf7a52f539ac5c1b44f361f7` (documentation/test-only changes since deployment).
- **Live Worker state:** pending independent current-origin verification.
- **Next priority:** perform an approved Preview deployment only if a fresh live deployment is required; otherwise continue with non-mutating automated acceptance work and authenticated test-plan preparation.


## 2026-11-26 — Production release authorization and preflight

The project owner authorized the Production release, including the required merge to `main`, Production D1 migrations and Worker deployment, provided release safeguards are met. This authorization does not waive review, database backup/identity checks, migration verification, authenticated acceptance or release gates.

### Current GitHub release state
- PR #1 remains open and marked draft; GitHub reports it is not mergeable. No approvals or review threads are recorded.
- Development head: `9a3548b86bf9a94ed5c7c860767f974eb4f38b1e`.
- Main head at audit: `cae9a07bb20b509459231ee43be9f0601770c664`.
- Branch comparison reports development 833 commits ahead and 14 commits behind; six workflow files changed on both branches. The overlapping workflow contents are not identical in all cases. Do not merge until the branch divergence and conflicts are reconciled and the final diff is reviewed.
- The Production deployment workflow `.github/workflows/deploy-cloudflare.yml` exists on the development branch but is absent from `main`. Production Worker configuration and application files are likewise not present at the checked paths on `main`; the current PR is the first proposed introduction of this application to the production branch.
- The development-branch Production workflow only invokes `wrangler deploy`; it does not itself run application validation, verify the Production D1 migration ledger, or apply migrations.
- No PR review approvals or commit status checks were returned for the current head through the connected GitHub integration. Cloudflare's latest PR comment reports Preview build/deployment success for commit `9a3548b`; this is Preview deployment evidence, not Production release acceptance.

### Production release blockers
- Production D1 database identity, backup/restore readiness and remote migration ledger have not been independently verified.
- Production runtime secret presence and the protected GitHub `production` environment/reviewer configuration are not verified.
- Authenticated Admin/MFA, RBAC, CMS concurrency and full business workflows remain unaccepted on Preview.
- Business content, course fees and policy copy still require owner approval as recorded in the launch checklist.

### Actions taken
- Read-only inspection of repository metadata, PR #1, branch comparison, release workflow and Wrangler configuration.
- No PR merge, branch rewrite, Production D1 operation, secret change or Production deployment was performed.

### Next release action
Reconcile the 14-commit branch divergence and six overlapping workflow files without force-pushing; then rerun required validation and complete the Production D1/secret/environment preflight before merge and deployment.


## 2026-11-26 — Development/main ancestry reconciliation

### Completed
- Reconciled the development branch with the current `main` history using a non-force-forward merge commit: `4aed95bba0af650f3e8c913405852d62dc88e5a0`.
- The merge commit retains the audited development tree and adds the exact current `main` head as its second parent. The branch update used an expected-head lease; no force push was used.
- Re-audit of all six files changed on both sides found two identical files and four where the development version contains the safer/fixed logic: correct Cloudflare token whitespace normalization and strict parsing of the Preview D1 array-of-table configuration. Those development versions were retained.
- Branch comparison now reports development is 0 commits behind `main`; PR #1 is reported mergeable by GitHub.
- PR #1 remains a draft. The current diff contains 110 files. Development validation workflow Run #1076 was observed in progress at the time of this update; final result remains pending.

### Not yet complete
- No merge to `main` has occurred.
- PR review/approval and readiness transition remain outstanding.
- Production D1 identity, backup, migration ledger, protected environment and secret readiness remain unverified.
- Authenticated Admin/MFA and end-to-end acceptance remain outstanding.
- Final owner approval of business content, pricing and policies remains outstanding.

### Safety
No Production deployment, Production D1 operation, secret mutation, or change to the `main` ref was performed.

### Next action
Wait for the validation run on the reconciled head, inspect its jobs and results, then address any failures before proceeding with the remaining release gates.


## 2026-11-26 — Current MFA and release acceptance checkpoint

- The Admin MFA implementation is present in `src/worker.js`, `src/admin-mfa.js`, `admin.html` and migration `0019_admin_mfa.sql`. The historical assessment dated 2026-11-23 below describes an earlier commit and must not be read as the current implementation state.
- Development validation Run #1076 passed. Its workflow explicitly ran `scripts/test-admin-mfa.mjs`, which covers TOTP vectors, verification windows, encrypted-secret round-trip and associated-data binding, recovery-code generation/hash normalization, restricted password-login challenge, MFA replay/recovery SQL guards, challenge-cookie properties and bilingual Admin UI source contracts.
- Project history records Preview migration 0019 applied by migration Run #11. This is historical workflow evidence; current remote ledger has not been re-read during this checkpoint.
- Preview browser smoke Run #45 passed unauthenticated entry-state checks only. It did not submit credentials or exercise authenticated MFA enrollment, second-factor verification, recovery-code consumption or role-specific access.
- The latest development branch head includes documentation and ancestry commits after Run #1076; no application source changed in those commits. The successful run was on the reconciled merge commit.
- Production remains blocked pending current Production D1 identity/backup/ledger verification, secret/environment verification, authenticated Preview acceptance, content approval and authorized PR review.

### Next acceptance action
Complete authenticated Preview Admin/MFA acceptance using an authorized test account through a secure browser/session workflow. Do not send passwords, TOTP values, recovery codes or secret values in chat. If no test account exists, provision one only through a reviewed Preview-only procedure and record the state change.


## 2026-11-26 — Preview Admin login configuration remediation

The Preview deployment workflow now checks the Worker secret-name list for `SESSION_SECRET`. If absent, it generates a cryptographically random 32-byte base64url signing secret and stores it only on the Preview Worker. Existing values are preserved and never printed. This complements the existing non-rotating `MFA_ENCRYPTION_KEY` provisioning.

The change is committed to `current-focus-development`. It is not yet evidence of a successful Preview deployment or a working Admin login. The next guarded Preview deployment must complete, then the login endpoint must be rechecked. If login proceeds to MFA enrollment, the bootstrap Admin account still requires valid Preview bootstrap credentials or an existing active account. No credentials are included in source or documentation. Production and `main` remain untouched.


## 2026-11-26 — Preview sign-in PBKDF2 failure diagnosed

The Preview Admin diagnostic exposed the exact failure: Cloudflare Workers production Web Crypto rejects PBKDF2 iteration counts above 100,000, while the application requested 600,000. The password-hash module now uses 100,000 iterations, and its parser rejects unsupported stored iteration counts. The updated password-hash tests pass in development CI [Run #45758627145](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45758627145).

**Security qualification:** 100,000 PBKDF2-SHA-256 iterations are below OWASP's current 600,000 recommendation. This is a Workers runtime compatibility workaround, not the final preferred password-storage posture. A stronger production design requires a Worker-compatible memory-hard KDF or a dedicated authentication service. Preview deployment and live login acceptance remain pending; no Production changes have been made.


## 2026-11-26 — PBKDF2 compatibility fix deployed to Preview

- Preview deployment workflow Run [#45758679816](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45758679816) completed successfully for commit `df6b7a311c1d92e3091a6b3c80f0aa142afd43be`.
- The Worker now has the Workers-compatible 100,000-iteration PBKDF2 implementation. Development validation passed on the tested code commit `90a47a50f3d052eceda82d97a67d6095ec1bb2d6`; subsequent changes were documentation only.
- The existing Preview smoke workflow was skipped because its explicit `[preview-smoke]` commit-message gate was not met. A docs-only commit will trigger that smoke workflow without redeploying the Worker.
- Admin sign-in has not yet been retested after this deployment. The 100,000-iteration PBKDF2 setting remains a documented security compromise requiring a stronger future KDF design.


## 2026-11-26 — Preview runtime acceptance and Production gate audit

### Verified
- Preview deployment Run [#45758679816](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45758679816) succeeded for PBKDF2 compatibility fix commit `df6b7a311c1d92e3091a6b3c80f0aa142afd43be`.
- Development validation Run [#45759504101](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45759504101) passed.
- Preview runtime smoke Run [#45759498860](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45759498860) passed, including public page delivery, unauthenticated Admin API rejection, sensitive path denial, privacy headers and responsive Chromium checks.
- The user reports that the Preview Admin link opens. This is not sufficient evidence of a completed authenticated session; a dashboard screenshot or successful authenticated API check is still required.
- PBKDF2 at 100,000 iterations is a compatibility workaround and remains below OWASP's current 600,000 PBKDF2-SHA-256 recommendation. Do not treat this as the final password-storage security design.

### Production release gate audit
- PR #1 is still **open and draft**, with 856 commits ahead of `main`, 0 behind, 110 changed files, and no recorded PR reviews or review threads.
- The current Production workflow `.github/workflows/deploy-cloudflare.yml` only runs `wrangler deploy` from `main`. It does not run the repository validation suite, verify the exact Production D1 identity, check the remote migration ledger, or apply/verify pending migrations.
- Production D1 identity is configured in `wrangler.toml` as `consulting-db` / `3a4f765a-46c2-4040-9753-36e9483893a4`; this is configuration evidence, not independent confirmation of the live Cloudflare database.
- Production backups/restore readiness, remote migration ledger, runtime secret presence and GitHub `production` environment protection/reviewer configuration remain unverified.
- No merge, Production D1 operation, Production secret mutation or Production deployment was performed.

### Next engineering priority
Complete authenticated Preview Admin/MFA acceptance, then harden the Production deployment workflow with validation and read-only target/migration preflight. Do not merge or deploy while PR review, Production database/backup and secret/environment gates remain open.


## 2026-11-26 — User-confirmed authenticated Admin dashboard access

The user explicitly confirmed that the Preview Admin dashboard opens with management navigation after the MFA setup and sign-in troubleshooting. Record this as user-confirmed successful authenticated dashboard access. Do not overstate it as independent server-side evidence of every MFA, recovery-code or RBAC control. Those controls and role-specific authorization still require explicit acceptance tests.

### Next engineering priority
1. Verify Admin and limited-User permission boundaries at the Worker API layer, including direct API requests and denied mutations.
2. Test the Admin dashboard's read/write management workflows on Preview using authorized test data.
3. Resolve the password-hashing security limitation: Preview currently uses 100,000 PBKDF2-SHA-256 iterations for Cloudflare Workers compatibility, below OWASP's 600,000 iteration recommendation. Do not release this compromise as final Production password storage without an approved stronger Worker-compatible design.
4. Harden Production deployment workflow with source validation, exact Production D1 identity verification, read-only migration-ledger inspection, and explicit backup/restore readiness checks.
5. Verify Production secrets by name/presence only and inspect the GitHub `production` environment protection/reviewer configuration.
6. Obtain required PR review and approvals before merge; then deploy Production and run live smoke tests.

No Production resource was changed.
## 2026-11-26 — RBAC acceptance record clarified

`docs/TESTING.md` now records the user's confirmation of authenticated Preview Admin dashboard access separately from the still-pending live permission-limited User acceptance. The Worker source review confirms that Admin API requests reload the active account/session version, require MFA enrollment, apply route-to-permission mapping, and deny unauthorized non-Admin requests with HTTP 403. Unknown Admin API routes fail closed for limited Users; account-management routes are handled separately.

These are source-review findings backed by existing static contract tests, not live limited-User API acceptance. No Preview account or D1 data was changed. A live limited-User account and direct read/write denial tests remain required before RBAC acceptance can be marked complete.

Latest documentation commit: `3db5302519ceeb8e3dcfdc87f793451a452fb5b9` (`docs/TESTING.md`). Production and `main` remain unchanged.
## 2026-11-26 — Production deployment workflow validation gate added

The manual Production deployment workflow now runs the repository's development validation suite before the deployment job. The Production job remains restricted to `main` and the GitHub `production` environment, and now runs `wrangler deploy --dry-run` before the actual deploy command. This is a workflow-source change on `current-focus-development`; it has not been executed against Production.

Important remaining gates: validate the workflow through GitHub Actions; independently verify the Production D1 identity and remote migration ledger; confirm backup/restore readiness, runtime secret presence and environment protection; complete stronger password-storage design and live RBAC/MFA acceptance; obtain PR review and approval. The dry-run is not a substitute for D1 migration or backup preflight. No Production resource was changed.

Latest workflow commit: `24a6480d20baa34807733ab378f6e90cc6e93a7a`.
## 2026-11-26 — Password-storage architecture assessment

Added `docs/PASSWORD_STORAGE_DESIGN_ASSESSMENT.md` after reviewing current OWASP, Cloudflare Workers, WebAssembly and Argon2 references. The assessment confirms that the current 100,000-iteration PBKDF2-HMAC-SHA-256 setting is below OWASP's recommended 600,000 iterations. Argon2id via WebAssembly is a plausible candidate, but it is not approved until actual Preview CPU-time, isolate-memory, concurrency, compatibility and dependency checks pass. Cloudflare documents a 10 ms CPU limit per HTTP request on Workers Free and 128 MB per isolate; this account's plan and Worker CPU configuration remain unverified.

Decision: do not alter the current hash format yet, do not treat a pepper as a replacement for a suitable KDF, and do not release the 100,000-iteration workaround as the final Production design. A controlled Preview benchmark and architecture decision remain required. No Preview Worker, database, secret or Production resource was changed.

Validation workflow commit `9bc1fb47b5156cd155ae46e355858e77f1155162` also adds a YAML parse step for the Production deployment workflow; its run result is pending.
## 2026-11-26 — Isolated Argon2id benchmark harness prepared

Added a separate, short-lived Cloudflare Worker benchmark using pinned `hash-wasm` 4.12.0 and OWASP's Argon2id baseline (19,456 KiB, 2 passes, parallelism 1). The harness performs a single hash/verify and a two-operation concurrent test. It has no D1 binding, no Admin routes, and requires a random ephemeral bearer token. The workflow deletes the benchmark Worker on exit, including failure paths.

The benchmark Worker explicitly sets a 10 ms CPU budget to test the Cloudflare Workers Free constraint; this is not the production Worker and cannot modify the production application. The response reports wall-clock durations only; these are not represented as CPU-time or memory measurements. If the request exceeds the runtime limit, the workflow will report the failure and remove the Worker.

The benchmark workflow is tagged to run only on a development commit containing `[kdf-benchmark]` or by manual dispatch. Workflow YAML validation was added to development CI. No password hash implementation or existing Admin credential was changed.

Benchmark harness execution trigger commit. The isolated workflow is configured to run for this tagged development commit and remove its temporary Worker after the test.
## 2026-11-26 — Cloudflare Free plan confirmed; benchmark configuration corrected

The first isolated benchmark deployment was rejected by Cloudflare with API error 100328: CPU limits are not supported for the Free plan. This is direct account-plan evidence that the linked Cloudflare deployment account is on Workers Free. The benchmark did not deploy or execute in that attempt. The failure was caused by setting an explicit `cpu_ms` limit in the benchmark Wrangler config, not by Argon2 execution.

Removed the explicit CPU limit from the isolated benchmark config so the Worker uses the Free plan's default 10 ms request CPU limit. The benchmark remains isolated, authenticated with an ephemeral token, has no D1 binding, and is configured for automatic deletion. Its next tagged run will determine whether the Argon2id baseline fits the Free runtime. No application Worker or database was changed.

The isolated benchmark is now configured to use the default Workers Free CPU budget. A tagged development commit triggers the corrected run; the temporary benchmark Worker will be removed automatically after execution.
## 2026-11-26 — Isolated benchmark deployment path verified; request retry added

The corrected benchmark deployment successfully uploaded the isolated Worker and its temporary bearer secret. The first authenticated request returned HTTP 401 immediately after secret creation, consistent with a deployment/secret propagation delay; the benchmark did not run. The workflow's exit cleanup ran. Added bounded retries for HTTP 401 to allow the new Worker version and secret to propagate. The next tagged run will verify this. No existing Worker, Admin credential, D1 database or Production resource was changed.

Retry-enabled isolated Argon2id benchmark execution trigger.
## 2026-11-26 — Argon2id Free-tier runtime test requires error detail

The isolated benchmark Worker deployed successfully on Workers Free, and the ephemeral authentication secret was accepted after bounded retries. The benchmark request then returned HTTP 500 with a sanitized generic KDF failure; no timing data was produced. The workflow's cleanup trap ran. The failure does not yet establish whether the cause is WebAssembly initialization, Argon2 parameter handling, or a runtime resource limit.

Added a bounded, non-secret error reason to the isolated benchmark response so the next run can distinguish initialization/parameter errors from runtime resource failures. This diagnostic exists only in the temporary benchmark Worker source; no Admin password hashes or application authentication behavior were changed.

Retry trigger for the isolated Argon2id benchmark with sanitized runtime diagnostics.
## 2026-11-26 — Argon2id benchmark compatibility finding

The isolated benchmark ran on the Cloudflare Workers Free plan. The selected `hash-wasm` implementation failed before hashing with `WebAssembly.compile(): Wasm code generation disallowed by embedder`. Cloudflare's current Workers documentation states that Worker code must instantiate precompiled WebAssembly modules; Wrangler can import `.wasm` assets as `WebAssembly.Module` values. Therefore this result identifies a library packaging/runtime incompatibility, not proof that Argon2id cannot run on Workers.

Next candidate: inspect a maintained Argon2id implementation that ships a precompiled `.wasm` module and imports it through Wrangler's compiled-Wasm module mechanism. Review source, license, release provenance, API, PHC format and test coverage before benchmarking it. Do not integrate a package into Admin authentication solely because its README claims Workers compatibility.

The benchmark workflow cleanup now reports success/failure for deletion rather than silently ignoring delete errors. The prior benchmark run's cleanup attempt was not independently verified because its delete output was suppressed. No application authentication code or existing password hashes were changed.


## 2026-11-26 — Precompiled-Wasm Argon2id candidate review

Reviewed the public README for `@hallaxius/argon2w`. Its documented standalone SIMD Wasm asset and Cloudflare Workers compiled-module import make it a technically relevant candidate, but the package is not approved: the exact published tarball, npm provenance, source/build workflow, release-to-commit correspondence, maintainer identity and upstream tests were not independently verified. A third-party listing reports version 0.0.1, Apache-2.0, zero dependencies, zero weekly downloads and an incomplete health report; this is a weak adoption signal, not a security finding. The README's `m16t2` profile is below OWASP's 19 MiB / 2-pass / p=1 baseline; its `standard` profile is documented as 19,456 KiB / 3 passes. No package was added and no password/authentication code changed.

Next: verify the exact registry artifact and provenance, inspect the source and licences, run known-answer tests, then benchmark a verified 19,456 KiB / 2-pass / p=1 configuration in the isolated Worker. If package provenance cannot be established, reject it and build a reproducible precompiled module from the PHC reference implementation. Production and the `main` branch remain untouched.


## 2026-11-26 — Argon2id fallback source review

The unverified `@hallaxius/argon2w` candidate remains rejected pending exact npm artifact, signature/provenance and source-to-build verification. As a fallback, inspected the official PHC reference Argon2 C source: it supports Argon2id, provides PHC encoded hash handling and known-answer tests, includes memory-clearing code, and offers a `NO_THREADS=1` build option. Its licence permits use under CC0 1.0 or Apache 2.0. This was source inspection only; the upstream branch has not yet been pinned to an immutable commit and no Emscripten build or Workers benchmark has been run.

**Next build gate:** pin the upstream commit and source manifest; create a minimal single-thread hash/verify wrapper; compile a standalone prebuilt Wasm module; verify upstream vectors, PHC compatibility, malformed input and memory handling; then test Wrangler import and the isolated Free-plan OWASP-baseline benchmark. Do not modify application authentication or stored hashes before all gates pass. No application, Preview or Production resources were changed.


## 2026-11-26 — Preferred Argon2id prototype candidate updated

The PHC reference C repository remains useful as a reference and known-answer source, but its latest published release is shown as 2019-07-02 and the inspected master commit is dated 2021-06-25. Its maintenance gap is a concern for a new security-critical integration.

Preferred isolated prototype candidate is RustCrypto Argon2 0.6.0 pinned to signed commit `dc7e0c25cda9a8421d2604debf548d663886b431` (2026-11-05). Source review confirms pure Rust/no_std, Argon2id, PHC interfaces, single-thread default, optional zeroize support and MIT OR Apache-2.0 licensing. Its documented default matches OWASP's m=19,456 KiB, t=2, p=1 baseline. **Important:** the inspected allocated block-buffer Drop deallocates without wiping the full matrix; a wrapper must explicitly zeroize its owned matrix on all exit paths. Do not assume enabling the optional zeroize feature solves that issue.

Next: build a bounded single-thread `wasm32-unknown-unknown` prototype with fixed Argon2id v=19 parameters, PHC-compatible input/output, pre-allocation PHC parameter limits, RAII full-matrix wiping and KAT/interop/ABI tests. Then import the precompiled module in the isolated Workers Free benchmark and measure CPU/memory. This is candidate selection only: no dependency or application code was changed; Production remains blocked.

## 2026-11-26 — Isolated Argon2id prototype CI milestone

The isolated Rust Argon2id prototype now includes bounded PHC-style generation and fixed-profile verification. Commit `a2809a78ea8f490d206ecaaf03d1bb274a1f4fef` passed CI Run [#9](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45781931534): formatting, five host tests, Clippy with warnings denied and release `wasm32-unknown-unknown` compilation.

**Evidence boundary:** the local PHC round-trip is not independent interoperability testing; the C/WASM ABI, JavaScript adapter, explicit memory-wipe test, precompiled Wrangler module import and isolated Workers Free runtime benchmark remain open. The Preview deployment and benchmark workflows were skipped for this source-only commit. No application authentication, stored password hash, D1, secret or Production resource changed. No deployment was performed.

### Next execution gate

1. Design and implement a bounded WASM ABI with checked pointer/length ranges, explicit buffer capacities and status codes; prevent panics crossing the ABI.
2. Add a JavaScript adapter that uses `crypto.getRandomValues` for 16-byte salts and handles WASM memory growth safely.
3. Add independent PHC fixtures and a test proving matrix zeroization on all exits.
4. Verify the compiled module is imported as a precompiled Wrangler Wasm module, then benchmark only in the isolated Worker.
5. Keep application authentication and stored hashes unchanged until every gate passes.


## 2026-11-26 — Argon2id prototype verification update

- Prototype CI [#45843299302](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45843299302) passed formatting, host tests, Clippy, WASM compilation, wasm-bindgen bindings, JS adapter/memory-growth tests and artifact upload.
- Host-test evidence confirms both independent PHC fixtures (argon2-cffi and libsodium) and the deterministic malformed-PHC corpus (including 4,096 bounded arbitrary ASCII inputs) passed.
- Adapter tests passed Web Crypto salt generation, input-boundary rejection, memory-growth handling and best-effort cleanup of adapter-owned mutable buffers on success and controlled WASM failures.
- Controlled Worker cleanup failure-path test [#45840895843](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45840895843) passed: injected post-runtime failure, deletion HTTP 200 and follow-up API absence HTTP 404.
- Runtime test [#45843299379](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45843299379) passed hash/verify and cleanup. Cloudflare Logs query for that Worker over the last 24 hours returned zero records; CPUTimeMs and WallTimeMs remain unmeasured.

**Current gate:** the prototype remains isolated and not approved for application integration or Production. Remaining work: obtain invocation CPU-time evidence while the Worker is live; perform repeatable load/latency and memory characterization; review dependency lockfile and generated artifact provenance; complete security review. No application password hashes, authentication routes, D1 data or Production resources have been changed.


## Dependency reproducibility checkpoint — 2026-11-26

- Retrieved the generated lockfile from successful prototype CI artifact `argon2id-wasm-f541b2a72b4aba872c294af035c9aa3257ae3a96` (GitHub Actions artifact ID `15131972377`).
- Committed it as `prototypes/argon2id-wasm/Cargo.lock` in commit `e67b6e669be50fe6922c3df3bf1b01979ba51aa2`. The committed file is 7,682 bytes, 293 lines and contains 34 package entries including the prototype root package.
- Prototype CI now uses `--locked` for host tests, Clippy, WebAssembly builds and wasm-bindgen crate resolution; the CLI installation itself uses `--locked`.
- The post-commit clean-checkout workflow [#45852609412](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45852609412) completed successfully: lockfile setup, formatting, host tests, Clippy, locked WebAssembly compilation, wasm-bindgen generation, Node adapter/memory-growth tests and artifact upload all passed. The dependency reproducibility CI gate is closed for the currently pinned graph; provenance documentation and security review remain separate work.
- The Cloudflare runtime workflow was also updated to use the committed lockfile with `--locked`. Its next run [#45852694342](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45852694342) is queued. It includes a bounded 150-second post-test hold so Cloudflare invocation telemetry can be inspected before the existing EXIT cleanup removes the temporary Worker.

The Argon2 source remains pinned to immutable revision `dc7e0c25cda9a8421d2604debf548d663886b431`. Dependency version pinning is now implemented; full reproducibility remains pending until the post-commit CI completes all steps, and provenance review must still record the Rust toolchain, wasm-bindgen CLI version and artifact checksums. This does not constitute an external security audit or approval for application integration.


## 2026-11-26 — Argon2id build provenance and dependency audit

- Added `docs/ARGON2ID_BUILD_PROVENANCE.md` documenting build inputs, artifact evidence and remaining supply-chain risks.
- Pinned Rust to 1.100.0 in the prototype and isolated runtime workflows. Prior CI logs confirm rustc 1.100.0 (commit `0ef1bc386`, dated 2026-11-09).
- The Argon2 implementation remains pinned to immutable revision `dc7e0c25cda9a8421d2604debf548d663886b431`; Cargo.lock is committed and builds use `--locked`.
- Added pinned `cargo-audit 0.23.0` to CI, together with a license/source inventory, build tool versions and SHA-256 artifact checksums.
- Prototype CI [#45855759095](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45855759095) is still running. Vulnerability findings, license review and provenance artifact are not yet verified.
- Remaining supply-chain hardening: immutable GitHub Action SHAs, exact Node.js patch pinning and signed provenance/independent rebuild.
- Cloudflare invocation CPU-time evidence remains open; the latest telemetry-enabled runtime attempt is still in progress.
- No application authentication, D1 or Production changes.

**Decision:** isolated prototype only; no application integration or Production approval.


## Toolchain warning classification — 2026-11-26

The future-incompatibility warning for `buf_redux 0.8.4` and `multipart 0.18.0` was emitted while compiling the separately installed `wasm-bindgen-cli` build tool, not while compiling the Argon2id crate. A direct check of the committed application `Cargo.lock` confirms neither package is present in its 34-package dependency graph. Keep this as a tooling dependency warning for follow-up; do not misclassify it as an application runtime dependency or a RustSec advisory. The pinned `wasm-bindgen-cli` version remains 0.2.130.


## MFA migration CI checkpoint — 2026-11-27

- Fixed the SQLite MFA transaction-test fixture to satisfy the credential-table CHECK constraint introduced by migration 0019.
- Validation run [#46002420731](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002420731) completed successfully for `current-focus-development` commit `0832630d1b3dd034db064a7d778df5a5eeaa1ea0`.
- Migration 0019 followed by 0020 now passes the SQLite schema/transaction test path, including challenge replay and factor/session claim checks.
- This does not establish live Cloudflare D1 compatibility or Preview acceptance. Migration 0020 has not been applied remotely. Preview deployment and Production actions remain unauthorized and untouched.

## Preview deployment MFA gate — 2026-11-27

The guarded Preview deployment workflow now runs `python3 scripts/test-admin-mfa-challenge.py` alongside the existing MFA cryptographic/source-contract checks before any Preview deployment step. This adds the SQLite migration-order, challenge replay, expiry, purpose, recovery-code and factor/session transaction checks to the deployment gate. It does not apply migration 0020 or deploy the Worker. The workflow change is on `current-focus-development`; its CI validation is pending.


## 2026-11-27 — Development validation and Preview gate passed

Validation run [#46002620627](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46002620627) passed for `current-focus-development` commit `0bf2e16032b97bab504170caa8d1738aded25c74`. The run parsed both the general validation workflow and the guarded Preview deployment workflow; all listed JavaScript, site, RBAC, CMS, MFA (including SQLite challenge replay/migration-order tests), course pricing, registration and quotation checks passed. The Preview deployment workflow now runs the MFA challenge transaction test before any deployment step. This is CI evidence only: no workflow dispatch, Preview D1 migration or Worker deployment occurred. Next gate is a fresh read-only Preview D1 migration audit; applying migration 0020 and deploying remain separately approval-gated.


## 2026-11-27 — Executable Admin RBAC route matrix added

Added an executable test matrix to `scripts/test-rbac-contract.mjs`. It extracts and runs the actual `requiredPermission(path, method)` function from `src/worker.js` and asserts representative read/manage mappings across dashboard, courses, registrations, inquiries, CMS, site content, styles, pages, media, analytics and chat. It also checks Admin-only identity/user routes, unknown paths, the media-audit unsupported-method case, and ensures an unsupported method does not receive a read permission. This is a deterministic unit-level check of the permission mapper, not an authenticated API test: it does not prove role/session enforcement, HTTP status codes or Cloudflare D1 behavior. CI is pending. No Preview deployment, migration, D1 write or Production change was performed.


## 2026-11-27 — Admin and limited-user permission normalization tests added

Extended the RBAC test to execute the actual `permissionsFor()` implementation. New cases assert that Admin receives the complete permission set, limited users retain only allowlisted permissions, malformed JSON grants no permissions, and non-array permission data grants no permissions. Combined with the route-to-permission matrix, this strengthens deterministic unit coverage of the permission model. It still does not exercise authenticated HTTP requests, session revocation, 401/403 responses or live D1. CI is pending. No remote migration, Preview deployment or Production change was performed.


## 2026-11-27 — Read-only Admin route method allowlist tightened

The centralized RBAC permission mapper now grants read permissions on the Admin summary, registrations, inquiries, analytics, and chat-conversation collection routes only for `GET`. Unsupported methods return no permission requirement, so limited users are denied by the existing RBAC guard before reaching route handlers. The RBAC contract test executes the real mapper and checks `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS` are rejected for each read-only collection. This is source-level/isolated-function validation; it is not yet an authenticated HTTP integration test. CI validation is pending. No Preview/Production migration or deployment was performed.


## 2026-11-27 — Authenticated Admin API handler integration test added

Added `scripts/test-admin-api-auth.mjs`, which imports the actual Worker entrypoint and calls its `fetch()` handler with a signed test session and a controlled in-memory D1 mock. It covers six scenarios: missing session (401), valid Admin summary access (200), limited user without `dashboard.view` (403), revoked session-version mismatch (401), disabled account (401), and incomplete MFA enrollment (401). Added the test to the development validation workflow. This exercises the real HTTP handler/authentication guard, but the D1 implementation is mocked; it is not Cloudflare D1 or Preview runtime proof. CI is pending. No Preview deployment, migration 0020 application, or Production action was performed.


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

## 2026-11-28 — Admin account self-protection handler tests added

Extended `scripts/test-admin-api-auth.mjs` with three authenticated Worker-handler cases for Admin account management: an administrator cannot disable their own account, demote their own account, or delete their own account. Each request is checked through the real Worker `fetch()` entrypoint with a signed test session and mocked D1. The suite is expected to contain 32 scenarios after this addition, based on the prior documented 29 plus these three cases; verify the emitted test counter in CI before treating the count as confirmed.

**Validation:** CI is pending for commit `240ec22c2cb733db2cba285a09920616c5e0ff00`. This is mocked-D1 handler coverage, not remote D1 or Preview runtime acceptance. No Preview deployment, migration 0020 application, or Production operation was performed. Production remains unreleased and unchanged.

## 2026-11-28 — Admin self-protection test identity correction

The first CI run for the self-protection cases exposed a test-fixture mismatch: the signed test session used a non-UUID user ID while the account route accepts UUID-form target IDs. The test now signs the session with the same UUID used in the request path, so the Worker can reach its self-account guard. This is a test correction, not an application behavior change. Fix commit: `d56c8ecdfecb8b208b109b1f10535ef7230f5066`. Validation is pending; the previous CI run failed at the DELETE self-account assertion (actual 403, expected 400). No Preview or Production changes.


## 2026-11-28 — Atomic last-active-Admin protection added (CI pending)

- Replaced the separate active-Admin count followed by an account update with a single conditional SQL UPDATE for both account PATCH and DELETE paths. When an active Admin is being demoted or disabled, the UPDATE succeeds only if another active Admin row exists at statement evaluation time.
- Added optimistic role/active-state predicates so a concurrent change to the target account causes a conflict rather than silently applying an update based on stale state.
- The handler checks D1's reported affected-row count. A rejected last-Admin transition returns HTTP 409; a target deleted during the operation returns 404.
- Updated the mocked Worker-handler tests and added scripts/test-admin-last-admin-sqlite.py, which executes the conditional SQL against SQLite and verifies that two sequential removal attempts cannot remove both active Admins, and that the sole active Admin is preserved for both PATCH and DELETE forms.
- Evidence limitation: SQLite tests validate SQL behavior and serialized statement outcomes. They are not a live Cloudflare D1 concurrency test and do not prove concurrent request behavior in the deployed Worker. CI must pass before this change is recorded as validated.
- No remote D1 migration, Preview deployment, Production deployment, secret/configuration change, main update or PR merge was performed.


## 2026-11-29 — Competing last-Admin removal transaction test added

Extended `scripts/test-admin-last-admin-sqlite.py` with five rounds of competing PATCH-demotion and DELETE-disable attempts using two independent SQLite connections and write transactions. Each round asserts exactly one operation succeeds and one active administrator remains. The existing CI workflow already invokes this test. **CI status: pending for this commit.** This is serialized SQLite transaction evidence, not a Cloudflare D1 concurrency guarantee or Preview runtime acceptance. No remote D1 migration/write, Preview deployment, Production change, `main` update or PR merge was performed.


## 2026-11-29 — Last-active-Admin CI complete; MFA Preview gate reviewed

Development validation [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) completed successfully for commit `31303544a89a517294cf77b536284456faa77cee`; all 22 validation steps passed, including the five-round competing SQLite PATCH/DELETE test. Read-only source review confirmed migration `0020_admin_mfa_challenge_state.sql` adds the challenge table, indexes, and factor-claim columns; local migration-order/transaction coverage passes in CI. The migration has not been applied to Preview or Production. The Preview deployment workflow pins the isolated Worker/D1 and validates identity, but it performs bootstrap/deploy and secret provisioning; no workflow was dispatched. Preview runtime MFA/RBAC acceptance remains blocked on a fresh read-only D1 migration audit, explicit approval for any Preview migration/deployment, and controlled authenticated tests. No remote D1 operation, Preview deployment, Production change, `main` update or PR merge occurred.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Superseded by the 2026-11-29 owner report confirming access to the existing Preview Admin and one fresh MFA login. Do not create another account. Remaining acceptance: concurrent challenge replay, recovery-code single-use, reset/revocation, limited-role RBAC/data isolation and CMS/Page Builder browser workflows. These require controlled, approved testing; no credentials or codes are to be collected.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## 2026-11-29 — Existing Preview Admin access confirmed by owner

- The owner reports that they can successfully sign in to the existing Preview Admin account and use it. This clears the account-access prerequisite; creating another Admin account is unnecessary and remains out of scope.
- This is owner-reported evidence of successful account access. It does **not** independently verify the MFA enrollment state, challenge expiry, sequential/concurrent replay resistance, recovery-code single-use, MFA reset/session revocation, limited-user RBAC, CMS or Page Builder runtime behavior.
- Preview migration 0020 and Preview deployment are already complete under the prior explicit approvals. Production remains untouched; no PR merge or `main` update is authorized.
- Next acceptance sequence: (1) confirm MFA enrollment is active without sharing any secret/code; (2) execute safe read-only Admin dashboard checks; (3) run the remaining controlled security and role-boundary tests using a separate, approved test identity or non-destructive harness. Do not reset MFA, consume recovery codes, alter roles, disable accounts, or create users without a separate explicit approval.

## 2026-11-29 — Owner confirmed Preview MFA is enabled

- The owner reports that the existing Preview Admin dashboard shows MFA as enabled. Record this as owner-observed configuration state, not as independent verification of a fresh MFA login, challenge expiry/replay, recovery-code single-use, or reset/session-revocation behavior.
- Account access and visible MFA-enabled status prerequisites are now owner-confirmed. Keep all security lifecycle and live authorization acceptance checks open until separately tested.
- Do not ask for or store OTPs, recovery codes, session cookies, passwords, or secret material. Do not consume recovery codes, reset MFA, change account roles, or disable accounts without explicit approval.

## 2026-11-29 — Owner-confirmed Preview MFA login passed

The owner completed a fresh sign-out/sign-in test using the existing Preview Admin account. Password authentication succeeded, the Worker presented the second-factor verification screen, and a fresh authenticator code was accepted; the owner then entered the Admin dashboard successfully. This is direct owner-reported end-to-end Preview MFA login acceptance for that account and session. The earlier invalid/expired challenge message was resolved by signing in again and using a fresh code. No credentials, OTPs, recovery codes or session material were collected. No account, role, secret, database, Production, `main` or PR state was changed. This does not independently prove concurrent challenge replay resistance, recovery-code single-use, MFA reset/session revocation, limited-user RBAC, or full ASVS Level 2 compliance; those remain open.

## 2026-11-29 — Page Builder and Media Library RBAC handler coverage expanded

Expanded `scripts/test-admin-api-auth.mjs` to exercise the actual Worker authorization boundary for custom-page and Media Library endpoints. The tests confirm `pages.view` can read the custom-page collection but cannot create pages; `pages.manage` passes authorization and reaches input validation. They also confirm `media.view` can read the Media Library but cannot upload or delete assets, while `media.manage` passes authorization and reaches the Cloudinary configuration guard. Development validation [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 workflow steps, including RBAC contract and authenticated Admin API handler integration tests, for commit `3cd73f527678772ab2764952d1f534dbfa8eaaa1`. These handler tests use a mocked D1 binding and do not prove live Preview D1 or deployed API behavior. No account, role, Preview, Production, database, secret, `main` or PR state was changed.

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
## 2026-11-29 — Page Builder local Worker/D1 integration milestone

Implemented `scripts/test-page-builder-d1.mjs` and `wrangler.test.toml` to run actual `src/worker.js` handlers against disposable Wrangler local D1 populated from repository migrations 0001–0020. Local tests passed for draft create/save, publish snapshot persistence, deletion and CMS/version cleanup, injected database failures and batch rollback, duplicate slugs, missing-page update/delete, immutable language, and concurrent edits. The current Page Builder handler has no revision token: both concurrent edits succeed, with a complete committed edit retained; the test does not expect a conflict response or select a winner.

Isolation: explicit `--local` for migrations, SQL and Worker startup; test-only D1 binding ID; blank Cloudflare API credentials in child processes; unique OS-temp persistence and seed/trigger files removed at completion. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed on implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`, including this suite and the existing SQLite checks. Local integration and CI success are not Preview or Production acceptance.


## 2026-11-29 — Sohel Website 11 handover reconciliation

Reviewed the latest available Sohel Website 11 conversation findings against the live development-branch configuration and workflow source. Confirmed `wrangler.preview.toml` pins Worker `current-focus-development`, `ENVIRONMENT=preview`, and D1 `consulting-preview-db` (ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`). Confirmed `.github/workflows/deploy-cloudflare-preview.yml` listens for pushes to `current-focus-development`, but the deployment job proceeds only for `workflow_dispatch` or a push commit message containing `[deploy-preview]`; ordinary pushes skip deployment. The workflow remains fail-closed on exact Preview Worker/D1 identity and keeps deployment separate from Production.

Reconciled stale and contradictory statements in `docs/PREVIEW_DEPLOYMENT.md`: it now documents the marker-gated push path, the default-branch limitation on manual Actions UI dispatch, the separate credentials used for D1 identity verification versus Wrangler deployment, the bootstrap/secret/final-deploy sequence, and the latest verified Preview deployment and smoke evidence from runs [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518), [#46229130084](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229130084), and migration run [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492).

Documentation-only commit: `584f70a043751ba8f787a76485abc653381c801d`. No Worker source, Preview/Production resource, D1 data, secrets, `main`, or PR merge state was changed. Authenticated Preview MFA/RBAC and Page Builder/media acceptance remain open; Production release remains blocked.


## 2026-11-29 — Handover documentation CI verified

The documentation reconciliation at commit `9dfd7f514269fe2e118dd4e86b8dfeb82e23c979` has now passed both required GitHub Actions validations: development push run [#46248928803](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46248928803) and PR run [#46248931164](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46248931164). Both jobs completed with conclusion `success`. The workflow jobs endpoint also confirms each run has a completed successful `validate` job. These runs validate the current branch head; they do not constitute authenticated Preview acceptance or a production release.

Current gate: authenticated Preview MFA/RBAC and Page Builder/media browser acceptance. The Admin UI already provides a User Access module. Owner-controlled setup is required for a temporary least-privilege Preview account (role `User`, permissions `dashboard.view` and `courses.view` only). No password should be sent through chat. After the account is created in Preview Admin, verify permitted reads and denied writes, then continue MFA/recovery/reset and Page Builder/media workflows. PR #1 remains open, Draft and unmerged; Production remains blocked.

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

## 2026-11-30 — Current synchronization and acceptance gate (supersedes earlier pending-runner notes)

Current local branch is clean at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`, eight commits ahead of the last verified remote tip `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. Merge `7ef7f4600942836c20215398fbc8e79a1498b946` has expected parents `d479c129330e44758c4c35db0d8c5c86507fa5a9` and `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. MFA and Page Builder actual Worker/local-D1 integration suites passed after runner stabilization; 14/14 non-D1 Node scripts and 4/4 Python SQLite suites passed, plus syntax/site checks (29 HTML files). These are local results; CI evidence remains only for remote `d15fc2c...` (validation runs #46249533703 and #46249535478 succeeded; Preview deployment run #46249533708 skipped).

Cloudflare dashboard inspection showed Worker `current-focus-development` has no connected Git repository under Workers Builds. Source workflow inspection confirms ordinary pushes have no deployment marker; Preview deployment and Preview smoke/diagnostic jobs are guarded, and targeted D1 workflow push triggers are path-filtered to their own workflow files. The Production deployment workflow is manual only. The repository is public and the standard validation runner is `ubuntu-latest`, so paid Actions charges are not expected; the connector did not expose the account's exact remaining-minute balance. Synchronization is pending final remote verification. No Preview or Production deployment, database write, migration, PR merge or `main` change occurred. Authenticated Preview MFA/RBAC and Page Builder/media browser acceptance remain outstanding; no limited-role account has been verified as available.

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


## SC-DEV-002 verification closeout — 2026-12-24

- Final development head for this activity: `1fa41fce760c25e17dff24e0876d141cfbdc1b0b`.
- Development validation [run #2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049) completed successfully. All 30 job steps passed, including actual Worker/local-D1 Page Builder and MFA integration tests, RBAC/API tests, SQLite atomicity/recovery tests, syntax/site validation, registration and quotation checks.
- Read-only Preview D1 audit [run #7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) completed successfully. It verified the exact dedicated database `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2`; Wrangler reported `No migrations to apply!`. The audit contained no migration-apply or data-write operation.
- Cloudflare Workers & Pages branch Preview build for this exact SHA succeeded: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deployment [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), public runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- The fresh migration audit supersedes the earlier SC-DEV-002 note that the audit was still required. No Preview migration was applied and no remote application data was changed.
- Remaining blockers are unchanged: exact live Preview runtime version/source verification; authenticated MFA lifecycle and limited-role RBAC/data-isolation acceptance; CMS/Page Builder and media workflows; session expiry/logout and authenticated browser acceptance; GitHub branch protection and Production Environment reviewer configuration; PR #1 merge conflict/divergence.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
