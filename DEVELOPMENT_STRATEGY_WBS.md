# Current WBS status — 2026-11-29

## Latest verified milestone — local MFA Worker/D1

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

`scripts/test-admin-mfa-d1.mjs` implements and passed the actual Worker/local D1 suite with repository migrations 0001–0020. Coverage includes MFA enrollment and purpose binding, TOTP/challenge lifecycle, sequential and concurrent replay, failure rollback, recovery-code one-use, authenticated/fresh-factor reset, session revocation, audit rows and RBAC allow/deny behavior. The CI workflow now includes the runner. Local Page Builder Worker/D1 and the full available Node/Python regression matrix passed. No CI run for this unpushed transaction, Preview test, or Production action occurred.

Next gated work: verify synchronization safety before push; then perform separately approved authenticated Preview MFA/RBAC acceptance. Page Builder concurrent edits remain last-commit-wins without a conflict token. Broader browser acceptance and formal security assessment are outstanding.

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

## 2026-11-29 — Preview migration 0020 applied

Workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) applied exactly `0020_admin_mfa_challenge_state.sql` to the dedicated Preview D1 database after verifying it was the only pending migration. The post-apply remote check reported no migrations to apply. WBS 3.0 is now schema-migrated on Preview but is not runtime-accepted. Next dependency: separate explicit approval for Preview Worker deployment, followed by authenticated MFA enrollment/login, sequential/concurrent replay, recovery-code single-use, reset/revocation and RBAC acceptance. Production is not in scope.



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
## 2026-11-27 — WBS 3.0 MFA challenge replay remediation

Source remediation implemented: persisted challenge records, purpose/expiry validation, single-use claim coupled with accepted factor consumption, enrollment challenge consumption and CI tests. Acceptance remains pending until CI passes, migration 0020 is reviewed/applied to an authorized Preview database, and authenticated sequential/concurrent replay tests pass against the exact deployed commit. No remote migration/deployment authorized or performed.

## 2026-11-27 — Authentication acceptance sequencing update

A source review identified that the signed five-minute MFA challenge nonce is not persisted/consumed after success. Add a remediation subtask under WBS 3.0: persist challenge state, atomically consume it with the accepted TOTP/recovery factor, and test sequential/concurrent replay. This remediation precedes authenticated MFA Preview acceptance and ASVS sign-off. Do not apply the new migration or deploy without explicit approval.



### Additional Cloudflare usage-model finding (official docs checked 2026-11-27)

Cloudflare's current limits documentation also lists the deprecated legacy **Bundled** usage model, whose HTTP-request CPU limit is 50 ms; legacy Unbound has limits matching Workers Paid. This is another possible explanation to investigate, but it does not resolve the observed 51–97 ms samples or establish which model applies to this Worker. Confirm the exact Worker Usage Model in the Dashboard. Official source: https://developers.cloudflare.com/workers/platform/limits/ (sections “CPU time” and “Unbound and Bundled plan limits”).
## 2026-11-27 — Argon2id CPU-budget gate clarification

The latest isolated runtime produced route-level Worker CPU samples of 44–78 ms for /hash and 51–97 ms for /verify. This conflicts with the previously recorded Workers Free 10 ms/request assumption. The actual account and Worker usage model/limit must be verified read-only in Cloudflare Dashboard before the prototype can be accepted or rejected for the target runtime. No paid-plan upgrade, billing change, CPU-limit change or deployment configuration change is authorized. This gate blocks Argon2id integration, not unrelated Preview acceptance work.

# Development Strategy and Work Breakdown Structure

**Project:** Sohel Consulting Website  
**Updated:** 2026-11-27  
**Execution branch:** `current-focus-development`  
**Status:** Planning baseline; task completion is governed by repository evidence.

## Strategy

Complete engineering and acceptance in gated workstreams. Keep the bilingual website and Preview environment isolated from Production. Close authentication, data-integrity and security acceptance gaps before release. Keep the Argon2id prototype isolated until independent technical, security, licensing and owner-approval gates pass.

## Work breakdown

| WBS | Workstream | Deliverables / acceptance evidence | Current status |
|---|---|---|---|
| 1.0 | Repository and documentation control | Six maintained project-control documents; branch/PR state and evidence log | In progress |
| 2.0 | Argon2id prototype verification | Locked build/tests, PHC interoperability, Cloudflare runtime, request-level telemetry, memory/zeroization, provenance and license review | Runtime workflow passed; adoption blocked |
| 3.0 | Authentication and MFA | Enrollment, challenge, fresh MFA login, recovery-code single use, throttling, session revocation | Source implemented; Preview acceptance incomplete |
| 4.0 | RBAC | Positive/negative permission tests for Admin and limited roles, including direct API calls | Source review/tests exist; live acceptance incomplete |
| 5.0 | CMS integrity | Two-session concurrent edits, stale revision HTTP 409, revision increments, history/audit consistency | Source implemented; live acceptance pending |
| 6.0 | Page Builder and Media | Create/edit/preview/publish/delete, Cloudinary upload, folder permissions, media inventory and access controls | Local Worker/D1 lifecycle and rollback integration passed; live Preview authorization/media/browser acceptance pending |
| 7.0 | Business workflows | Courses, pricing/discounts, registrations, inquiries, quotations, enrollment and chat | End-to-end Preview acceptance pending |
| 8.0 | Public website quality | English/Bangla routes, navigation, responsive layouts, accessibility, SEO, performance and browser console | Basic HTTP/responsive smoke passed; broader acceptance pending |
| 9.0 | Security verification | OWASP ASVS Level 2 requirement-by-requirement assessment and remediation | Not complete |
| 10.0 | Production readiness | Production D1 identity/backup/migration ledger, runtime secret presence, environment protections | Not verified |
| 11.0 | Release approval and execution | PR review, content/legal approval, migration plan, explicit release approval, deploy and post-deploy verification | Blocked |

## Dependency sequence

1. Maintain accurate documentation and verify current CI state.
2. Close or explicitly defer the isolated Argon2id prototype gate; do not silently make it an application authentication dependency.
3. Complete authenticated Preview MFA and RBAC tests.
4. Complete CMS concurrency and Page Builder/media acceptance.
5. Complete business workflow and public-site acceptance.
6. Perform formal ASVS Level 2 assessment and remediate findings.
7. Verify Production infrastructure, backup/restore and secrets without exposing values.
8. Obtain PR review, content/legal approval and explicit Production release authorization.
9. Deploy only after gates pass; verify health, critical journeys, logs and rollback readiness.

## Release gates

- **G0 — Source quality:** syntax, static checks and automated tests pass.
- **G1 — Preview environment:** exact Worker/D1 identity and deployed commit confirmed.
- **G2 — Functional acceptance:** authenticated workflows and negative authorization cases pass.
- **G3 — Security:** ASVS assessment complete; no unresolved release-blocking findings.
- **G4 — Operations:** backup/restore, migration, secret and environment checks complete.
- **G5 — Governance:** PR approval, content approval and explicit deployment authorization recorded.
- **G6 — Production verification:** post-deployment smoke and critical journey evidence recorded.

Green CI alone does not satisfy G1–G6.

## Schedule

No new completion date is committed. The earlier 15–25 working-day estimate was a planning estimate, not a measured remaining-duration forecast. Re-estimate after authenticated Preview acceptance and the ASVS gap review. External approvals, Cloudflare access and test-account availability can change the schedule.

## Operating constraints

- Work only on `current-focus-development`.
- No `main` updates, PR merge/rebase, Production deployment, D1 mutation/migration, secret rotation or existing Preview deployment without explicit authorization.
- Never expose credentials, tokens, TOTP seeds or password hashes.
- Keep Argon2id isolated pending security, provenance, licensing and owner approval.
- Use TinyFish only when materially useful; avoid unnecessary calls/costs and unauthorized authenticated actions or data mutations.
- Update the six project-control documents after meaningful changes.


## 2026-11-29 — WBS 3.0 / Admin lifecycle source-test refinement

Added concurrent competing-removal transaction coverage to the last-active-Admin SQLite test. This strengthens source-level data-integrity evidence under serialized SQLite write transactions. It does not close live D1 concurrency acceptance, authenticated Preview acceptance, MFA migration 0020, or ASVS verification. CI is pending. No remote mutation or deployment occurred.


## 2026-11-29 — Development validation and Preview acceptance gate

**Completed:** CI run [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) passed all 22 steps on commit `31303544a89a517294cf77b536284456faa77cee`, including competing last-active-Admin SQLite transactions and existing MFA challenge/factor transaction tests.

**Next gated work:** (1) manually run the read-only Preview D1 migration audit on `current-focus-development`; (2) verify the exact Preview database identity and whether migration 0020 is pending; (3) review the migration plan and recovery/backup evidence; (4) obtain explicit approval before applying migration 0020 or deploying the Preview Worker; (5) execute authenticated Preview MFA/RBAC and replay acceptance; (6) record ASVS Level 2 evidence. CI success does not substitute for D1 or runtime acceptance. Production remains out of scope.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Authenticated Preview acceptance remains blocked pending a safe, verified test-account path. Next: inspect existing account/bootstrap design and implement a secure owner-controlled Preview-only onboarding path if needed; obtain explicit approval before creating or modifying any Admin account. Then run authenticated MFA enrollment/login, challenge expiry and replay (sequential/concurrent), recovery-code single-use, MFA reset/session revocation, role-boundary and CMS/Page Builder acceptance.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## 2026-11-29 — Preview Admin access prerequisite cleared

The owner confirmed successful use of the existing Preview Admin account. Mark account-access setup as cleared; do not create another account. Keep the authenticated security and functional acceptance items open: MFA challenge expiry/replay (including concurrent attempts), recovery-code single-use, MFA reset/session revocation, limited-user RBAC, CMS and Page Builder. Owner confirmation is not equivalent to independent runtime evidence. No Production actions are authorized by this checkpoint.

## 2026-11-29 — Preview MFA visible status confirmed

Owner reports the existing Preview Admin dashboard displays MFA as enabled. Mark account access and visible MFA status as owner-confirmed prerequisites; retain the actual MFA login/challenge/replay/recovery/reset and session-revocation tests as outstanding. Continue with non-destructive, isolated acceptance harness work; no Production operations.

## 2026-11-29 — Preview MFA login acceptance update

**Accepted (owner-confirmed):** existing Preview Admin account can complete a fresh password sign-in, receive the MFA challenge, submit a fresh authenticator code and enter the Admin dashboard. No additional account was created.

**Still open:** automated/independent challenge expiry and sequential/concurrent replay checks against deployed Preview; recovery-code single-use; MFA reset and session revocation; limited-user role/permission boundaries; CMS and Page Builder authorization/concurrency acceptance; remaining business workflow and ASVS Level 2 evidence. This single successful login must not be generalized into acceptance of all MFA lifecycle controls.

## 2026-11-29 — RBAC test coverage update

**Automated handler coverage expanded and CI passed:** actual Worker integration tests now verify Page Builder read permission and create denial, manage-permission validation reachability, Media Library read permission, upload/delete denial for view-only users, and authorization pass-through for media managers. CI [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 steps for commit `3cd73f527678772ab2764952d1f534dbfa8eaaa1`.

**Acceptance boundary:** the D1 binding is mocked. Live Preview RBAC with separate limited-user identities, styles and full permission matrix, direct API denial, and data-isolation checks remain open. No live account or role was changed.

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
## 2026-11-29 — Page Builder actual local Worker/D1 integration

WBS 6.0 gained a real local runtime test path: Wrangler starts `src/worker.js` with a dedicated test config and isolated D1 state. Full migrations are applied locally; Worker requests and direct SQL assertions cover draft lifecycle, publish snapshot, deletion cleanup, rollback after injected database failures, concurrent edits, unique slug, missing-page behavior and language immutability. The existing contract has no Page Builder revision check: both concurrent writes succeed and one complete serialized D1 update remains. No conflict status or ordering policy is added.

Validation locally passed with Wrangler 4.169.0. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed on implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`. It does not mutate or certify Preview/Production. Remaining acceptance is live Preview Page Builder/RBAC/browser verification under a separately approved plan; local tests do not replace it.


## 2026-11-29 — Sohel Website 11 handover reconciliation

Reviewed the latest available Sohel Website 11 conversation findings against the live development-branch configuration and workflow source. Confirmed `wrangler.preview.toml` pins Worker `current-focus-development`, `ENVIRONMENT=preview`, and D1 `consulting-preview-db` (ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`). Confirmed `.github/workflows/deploy-cloudflare-preview.yml` listens for pushes to `current-focus-development`, but the deployment job proceeds only for `workflow_dispatch` or a push commit message containing `[deploy-preview]`; ordinary pushes skip deployment. The workflow remains fail-closed on exact Preview Worker/D1 identity and keeps deployment separate from Production.

Reconciled stale and contradictory statements in `docs/PREVIEW_DEPLOYMENT.md`: it now documents the marker-gated push path, the default-branch limitation on manual Actions UI dispatch, the separate credentials used for D1 identity verification versus Wrangler deployment, the bootstrap/secret/final-deploy sequence, and the latest verified Preview deployment and smoke evidence from runs [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518), [#46229130084](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229130084), and migration run [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492).

Documentation-only commit: `584f70a043751ba8f787a76485abc653381c801d`. No Worker source, Preview/Production resource, D1 data, secrets, `main`, or PR merge state was changed. Authenticated Preview MFA/RBAC and Page Builder/media acceptance remain open; Production release remains blocked.


## 2026-11-29 — WBS validation checkpoint

The latest documentation/handover commit `9dfd7f514269fe2e118dd4e86b8dfeb82e23c979` passed development validation [#46248928803](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46248928803) and PR validation [#46248931164](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46248931164); both jobs completed successfully. This closes the CI check for the documentation transaction only. WBS acceptance items for authenticated Preview MFA/RBAC and Page Builder/media browser workflows remain open. Next execution gate is an owner-created least-privilege Preview User account with only `dashboard.view` and `courses.view`; then run positive read and negative write authorization checks. Do not use production accounts or share credentials in chat. PR #1 remains Draft/unmerged; no Production action is authorized by this checkpoint.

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

## 2026-11-30 — Synchronization and acceptance checkpoint

- Local `current-focus-development`: clean at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`; eight commits ahead of last verified remote `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. Merge `7ef7f4600942836c20215398fbc8e79a1498b946` contains expected remote and local parent histories. Recheck remote before push.
- Local verification: actual Worker/local-D1 MFA and Page Builder runners; 14/14 non-D1 Node scripts; 4/4 Python SQLite suites; JS syntax and site validation (29 HTML files). Remote CI on `d15fc2...` succeeded for development and PR; it does not validate local commits.
- Cloudflare Workers Builds for Worker `current-focus-development` showed “Git repository — Connect”. Ordinary push does not deploy through that integration; GitHub Preview deployment job requires `[deploy-preview]` or explicit dispatch. Targeted migration/secret workflow push triggers are restricted to their own workflow files. Preview and Production remain untouched.
- Actions: repository is public and validation uses standard `ubuntu-latest`; paid hosted-runner charges are not expected. Account-level remaining minutes were unavailable through connected repository access.
- Remaining acceptance: post-sync CI for exact SHA, authorized Preview MFA/recovery/reset/RBAC/API checks, Page Builder/media browser workflows, mobile/keyboard checks. No authorized least-privilege account is confirmed. No live acceptance claim.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.
