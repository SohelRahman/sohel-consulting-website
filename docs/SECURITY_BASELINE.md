# Current security status — 2026-11-29

## Local MFA handler verification — 2026-11-29

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

`src/worker.js` MFA routes were exercised by `scripts/test-admin-mfa-d1.mjs` through Wrangler local mode against isolated local D1 with migrations 0001–0020. Tests verified purpose-scoped challenges, TOTP and recovery factor one-time use, sequential replay rejection, concurrent challenge claims, reset requiring session/password/fresh factor, session-version revocation, batch rollback, and expected audit persistence. The four concurrent pairs produced three HTTP 409 conditional-batch rejections and one HTTP 401 early challenge-reader rejection; each pair had one accepted factor/session. Limited-role 403 denials are unaudited in the implementation and the suite confirms there are no business or audit writes for those denied calls.

This is local integration evidence only. No authenticated Preview acceptance, Production test or ASVS Level 2 assessment is claimed. Preview MFA/RBAC behavior, browser authorization/data isolation, threat-model review, and complete ASVS assessment remain open. No user secrets, real OTPs, recovery codes or accounts were used; fixtures use synthetic `example.invalid` identities and were removed by deterministic local cleanup.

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

## 2026-11-29 — Preview MFA migration 0020 applied; runtime acceptance remains open

Following explicit owner approval, workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) applied exactly `0020_admin_mfa_challenge_state.sql` to dedicated Preview D1 `consulting-preview-db` (ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`). The workflow enforced an exact single-migration allowlist and verified no pending migrations remained. It did not deploy the Worker or modify Production. MFA challenge/replay controls remain unaccepted at runtime until the development Worker is separately approved and deployed to Preview, followed by authenticated enrollment/login, sequential/concurrent replay, recovery-code single-use, reset/revocation and RBAC tests. This is not Production approval or ASVS sign-off.



## 2026-11-27 — MFA migration compatibility test strengthened

At this 2026-11-27 checkpoint, the SQLite test applied migrations 0019 then 0020 and CI was pending. Later evidence: Preview migration 0020 was applied and verified in workflow #46228901492; development CI #46239914597 passed on f894aff. SQLite transaction checks remain distinct from remote D1 runtime acceptance.


## 2026-11-27 — MFA challenge and disable/reset hardening CI passed

- Development validation [#45997274827](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45997274827) completed successfully for branch head `a4f93af07ac9df33ad19cc8a4c8a722ec7910d37`.
- The passing job includes Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, MFA cryptographic/source-contract tests, SQLite challenge replay/expiry/purpose tests, and MFA disable/reset factor-claim transaction checks, plus course pricing, registration and quotation tests.
- The MFA disable route now assigns a unique factor claim marker to the consumed TOTP counter or recovery-code row. Session-version revocation is conditional on that exact marker, then MFA credential and recovery-code state are removed. This prevents a competing reset request from relying only on a factor value already consumed by another request.
- This remains CI/source-level evidence. No authenticated D1 runtime replay/reset test has run. Migration 0020 has not been applied remotely and Preview deployment was skipped.
- Next gate requires explicit authorization to apply migration 0020 and deploy the development Worker to Preview, then test fresh enrollment, MFA login, sequential/concurrent challenge replay, recovery-code single use, MFA reset and RBAC using a controlled Preview account. No Production action is included.


## 2026-11-27 — MFA disable/reset atomicity hardening added

A further source review found MFA disable previously consumed the TOTP counter or recovery code before the separate session-revocation/deletion batch. The route now updates the factor and assigns a unique `factorClaimId` in the same guarded batch sequence; session-version increment is permitted only when that exact claim marker is present, followed by recovery-code and credential deletion. Migration 0020 adds `last_factor_claim_id` and `used_by` columns for these claim markers. Added source assertions and SQLite transaction coverage. This checkpoint preceded the successful validation and Preview migration recorded above; it is retained as historical context.


## 2026-11-27 — MFA single-use challenge CI validation passed

- Development validation [#45996901546](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45996901546) completed successfully for branch head `782cec9dfd2951d0571d64e5baaf9d6f321b35e5`.
- Passed Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, Admin MFA cryptographic/source-contract checks, the new MFA challenge SQLite transaction/replay test, course pricing, registration and quotation response tests.
- This is CI/source-level evidence only. It does not prove remote D1 migration compatibility or authenticated Preview replay resistance.
- Migration 0020 remains unapplied remotely; Preview deploy job was skipped. No D1 write, Preview deployment, Production action, `main` update or PR merge occurred.
## 2026-11-27 — MFA challenge replay remediation status

The source now persists MFA challenge nonce, user, purpose and expiry. A successful login challenge is claimed once and the accepted TOTP counter or recovery-code row is updated only when the same claim succeeds. Enrollment confirmation similarly claims its challenge before enabling MFA and issuing recovery codes. This closes the previously identified source-level replay path in the intended D1 transaction model, subject to CI and D1 runtime verification.

At the time of this 2026-11-27 checkpoint, CI and Preview migration were pending. Later CI #46241124254 and Preview migration #46228901492 supersede those status items. Authenticated sequential/concurrent replay and formal ASVS evidence remain open. See `PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md`.
## 2026-11-27 — MFA challenge single-use gap identified

Read-only source review found that MFA challenge cookies are signed, purpose-bound and expire after five minutes, but their random nonce is not persisted or consumed. A successful MFA verification does not invalidate the challenge or change the session version. TOTP counter replay prevention and one-time recovery-code consumption do not make the challenge itself single-use; another valid time-step TOTP or unused recovery code could be accepted during the same challenge window. This is a high-priority source-review finding, not a live exploit demonstration.

Historical finding from the pre-0020 source review: this gap was addressed in the Worker and `migrations/0020_admin_mfa_challenge_state.sql`, which persist and conditionally consume challenge state with the factor claim. Live sequential/concurrent Preview replay acceptance remains open; see `docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md`.


### Additional Cloudflare usage-model finding (official docs checked 2026-11-27)

Cloudflare's current limits documentation also lists the deprecated legacy **Bundled** usage model, whose HTTP-request CPU limit is 50 ms; legacy Unbound has limits matching Workers Paid. This is another possible explanation to investigate, but it does not resolve the observed 51–97 ms samples or establish which model applies to this Worker. Confirm the exact Worker Usage Model in the Dashboard. Official source: https://developers.cloudflare.com/workers/platform/limits/ (sections “CPU time” and “Unbound and Bundled plan limits”).
## 2026-11-27 — Argon2id execution-budget gate

The isolated runtime's 11 non-zero route-level invocation CPU samples were 44–97 ms. This conflicts with the previously recorded Free-plan 10 ms/request assumption. The effective account and per-Worker usage model/CPU limit remain unverified. Do not claim CPU-limit compliance or integrate the prototype until read-only account/Worker settings and invocation outcomes are confirmed. No billing/plan upgrade or limit/configuration change is authorized.

# Security Baseline — Sohel Consulting Website

**Updated:** 2026-11-29
**Scope:** Website, Cloudflare Worker, D1, Admin authentication/authorization, CMS, media and release operations.  
**Status:** Baseline and gap register; not a completed penetration test or ASVS certification.

## Security principles

1. Enforce authentication and authorization server-side for every protected operation. UI visibility is not an access-control boundary.
2. Keep Preview and Production Workers, D1 databases, secrets and deployment permissions separate.
3. Validate and bound untrusted input before processing or database writes.
4. Use parameterized database access and atomic transactions for related state/history/audit changes.
5. Apply optimistic concurrency to mutable CMS content and reject stale writes.
6. Minimize secret exposure. Never place credentials, tokens, TOTP seeds, password hashes or sensitive user data in source, logs, docs or chat.
7. Fail closed on unknown protected routes, missing permissions and invalid sessions.
8. Treat CI, source review, Preview acceptance and Production release as separate evidence levels.

## Authentication and password storage

- Admin authentication, MFA and RBAC source controls/tests exist in the development branch.
- The owner reported a successful fresh Preview password-plus-authenticator sign-in on 2026-11-29. This supports that account’s login journey only; it does not prove concurrent replay resistance, recovery-code single use, reset/revocation or limited-role RBAC.
- `docs/PASSWORD_STORAGE_DESIGN_ASSESSMENT.md` records PBKDF2-HMAC-SHA-256 with a 16-byte salt, 32-byte derived value and 100,000 iterations as a temporary compatibility configuration. The assessment states this is below the cited OWASP recommendation and is not an approved Production baseline.
- A server-side pepper is supplementary and does not compensate for an unsuitable password KDF.
- The isolated Argon2id WASM prototype is not integrated into application authentication and is not approved for integration. See `docs/ARGON2ID_WASM_SECURITY_REVIEW.md` and `docs/ARGON2ID_BUILD_PROVENANCE.md`.
- Isolated runtime #45879657641 passed and returned 6 /hash and 5 /verify invocation CPU samples. These are route invocation metrics, not pure KDF timings. Reconcile with actual account plan/CPU budget before compliance claims.

## Authorization and session controls

Required acceptance:
- Test each role's allowed and denied actions using separate authorized Preview accounts.
- Test direct API requests, not only hidden/disabled UI controls.
- Verify session expiry, logout, revocation, invalid/expired tokens and account-state changes.
- Verify MFA challenge cannot be bypassed and enrollment is enforced by policy.
- Verify recovery codes are single-use and cannot be replayed.
- Verify throttling and lockout behavior.
- Verify unknown Admin API routes and unsupported methods fail closed.

Status: source review and automated contract tests exist; complete authenticated Preview MFA/RBAC acceptance remains open.

## Input, API and data integrity

Required controls:
- Bound body size, string lengths, arrays, pagination and expensive inputs.
- Reject malformed encodings, invalid identifiers, invalid state transitions and unexpected content types.
- Use parameterized SQL; no user-controlled SQL fragments.
- Enforce server-side pricing, discount and registration validation.
- Use atomic D1 batches/transactions for related writes, history and audit events.
- Verify CMS optimistic concurrency with two sessions: stale update returns HTTP 409; revision/history/audit state remains consistent.
- Verify quotation-response privacy headers and data disclosure boundaries.
- Test rate limiting, replay and CSRF protections where applicable.

Status: source implementations and contract tests are recorded; live Preview acceptance remains incomplete.

## Browser, content and media security

- Preserve context-aware output encoding for user-managed content.
- Restrict upload type, size, file name and storage scope; validate server-side.
- Keep Cloudinary credentials server-side and least-privileged.
- Verify media inventory scan/write endpoints require appropriate permission.
- Verify unpublished CMS drafts remain private.
- Test English/Bangla route parity, responsive behavior and browser console errors.
- Avoid logging secrets, private quotation data or unnecessary personal information.

Status: historical public HTTP/responsive smoke passed; Cloudinary/media and full CMS privacy acceptance remain open.

## Cloudflare and operational security

- Verify exact Preview/Production D1 identity before each migration.
- Require explicit approval before migrations, D1 writes, secret rotation or Production deployment.
- Store secrets only in approved secret stores; verify presence without printing values.
- Protect the Production GitHub environment with required reviewers and restrict deployment to the approved branch.
- Maintain backups and test restore before Production schema/data changes.
- Verify deployment commit, Worker version, migration ledger and rollback procedure.
- Use least-privilege Cloudflare API tokens.
- Use TinyFish only when materially useful; avoid unnecessary cost and unauthorized authenticated actions or data mutations.

## Formal verification and open gates

The intended target is OWASP ASVS Level 2. No completed requirement-by-requirement assessment is recorded. Complete and evidence:
1. Authentication, MFA, recovery, session and throttling.
2. Role/permission matrix and direct API denial.
3. Input validation, output encoding, CSRF and security headers.
4. D1 authorization, transaction, concurrency and data isolation.
5. Upload/media authorization and file validation.
6. Rate-limit/abuse and sensitive-data logging review.
7. Dependency, build provenance, license and vulnerability review.
8. Production secrets, environment, backup/restore and deployment controls.
9. Findings with severity, reproduction evidence, remediation and retest status.

## Security release blockers

- Do not describe current PBKDF2 settings as meeting the cited OWASP recommendation.
- Do not integrate Argon2id until independent build/provenance, license, security and runtime review plus owner approval.
- Do not claim Argon2id CPU-limit compliance until actual plan/limit is verified against observed invocation metrics.
- Do not release while MFA/RBAC, CMS concurrency, business workflows or ASVS Level 2 remain unaccepted.
- Do not deploy Production or alter Production D1/secrets without explicit approval.

## Related records

See `docs/PROJECT_MASTER_STATUS.md`, `docs/TEST_REPORT.md`, `docs/PASSWORD_STORAGE_DESIGN_ASSESSMENT.md`, `docs/ARGON2ID_WASM_SECURITY_REVIEW.md`, `docs/ARGON2ID_CPU_TIME_MEASUREMENT.md`, `docs/ARGON2ID_BUILD_PROVENANCE.md`, `docs/PREVIEW_DEPLOYMENT.md` and `DEPLOYMENT-CHECKLIST.md`.


## 2026-11-29 — Last-active-Admin concurrent-removal test refinement

The source-level conditional UPDATE guard is now exercised by five competing SQLite PATCH/DELETE transaction rounds. The expected invariant is that one active Admin remains after competing demotion/disable operations. This adds deterministic local-database transaction evidence only; it does not establish Cloudflare D1 concurrency behavior. CI is pending. The live Preview acceptance gate and formal ASVS Level 2 assessment remain open. No remote database or Production operation occurred.


## 2026-11-29 — CI evidence and MFA Preview acceptance boundary

Development validation [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) passed all 22 steps for commit `31303544a89a517294cf77b536284456faa77cee`, including Admin API integration, last-active-Admin competing SQLite transactions, MFA cryptographic/source-contract and challenge replay transaction tests. Read-only review of migration 0020 and the Preview configuration/workflows found the intended dedicated Preview D1 binding and branch-restricted deployment/audit paths. These checks do not establish remote D1 migration state or authenticated Preview security. Migration 0020 remains unapplied in this checkpoint. Require a fresh read-only Preview migration audit and explicit authorization before any Preview migration or deployment; then perform authenticated MFA/RBAC/replay acceptance. No Production or remote database operation occurred.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Superseded by the 2026-11-29 owner report confirming access to the existing Preview Admin and one fresh MFA login. Do not create another account. Remaining acceptance: challenge expiry and sequential/concurrent replay, recovery-code single-use, MFA reset/session revocation, limited-role RBAC/data isolation, and CMS/Page Builder authorization and browser workflows. Any account, role, recovery-code, reset or database mutation remains subject to explicit approval.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## 2026-11-29 — Preview Admin access checkpoint

The owner reports successful use of the existing Preview Admin account. No additional account should be created. This is access confirmation only, not proof of MFA lifecycle or authorization security. Keep challenge expiry/replay, recovery-code single-use, session revocation, limited-user RBAC and CMS/Page Builder authorization acceptance open until separately evidenced. Never request or record passwords, TOTP values, recovery codes, session cookies, or secret material in project documentation or chat. MFA reset, recovery-code consumption, account changes and role changes require explicit approval.

## 2026-11-29 — Owner-observed Preview MFA status

The owner reports the existing Preview Admin dashboard displays MFA as enabled. Treat this as a configuration-state observation only, not evidence of challenge lifecycle, replay resistance, recovery-code single-use, or session revocation. Keep those controls unaccepted until separately tested. Never collect authentication secrets in chat.

## 2026-11-29 — Owner-confirmed Preview MFA login passed

The owner completed a fresh sign-out/sign-in with the existing Preview Admin account. Password authentication succeeded, the MFA challenge was displayed, a fresh authenticator code was accepted, and the Admin dashboard opened. This confirms the normal Preview MFA login path for the owner’s account. No additional account was created and no credentials or authentication secrets were collected. This does not establish challenge replay/expiry resistance, recovery-code single-use, MFA reset/session revocation, limited-user RBAC, or formal ASVS Level 2 compliance; retain those as open security acceptance items.

## 2026-11-29 — Page Builder and Media Library RBAC integration coverage

The authenticated Worker-handler suite now tests Page Builder and Media Library permission boundaries: page viewers can read but cannot create; page managers pass the gate to validation; media viewers can read but cannot upload/delete; media managers pass the gate to the Cloudinary configuration check. CI [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 steps at commit `3cd73f527678772ab2764952d1f534dbfa8eaaa1`. This is mocked-D1 integration evidence, not live Preview authorization verification. Live limited-user role tests, styles permission tests and full data-isolation review remain required.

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
## 2026-11-29 — Page Builder local integration evidence

Added actual Worker-handler tests against a disposable Wrangler local D1 database using a test-only config/database ID and the repository migration chain. Direct local D1 assertions cover Page Builder persistence, CMS/version deletion, injected transaction failures, concurrent saves, duplicate slugs, missing-page behavior, and language immutability. The Page Builder update handler has no revision token; concurrent writes both succeed, with one complete D1 batch update retained. The test does not assert optimistic conflict handling or add a new policy.

The suite uses explicit local-mode CLI options, blanks Cloudflare API credentials for child processes, and removes its unique temp persistence state. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed on implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`. It does not access Preview/Production and is not live Preview authorization or security acceptance. Keep the existing live Preview RBAC, data-isolation, and browser acceptance items open.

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

## 2026-11-30 — Acceptance and synchronization boundary

No Preview/Production credentials, account state, databases, secrets or deployments were changed in this local milestone. Cloudflare Workers Builds dashboard inspection found no connected Git repository for Worker `current-focus-development`; ordinary Git pushes therefore do not independently deploy through Workers Builds. Separate GitHub Actions Preview deployment remains marker/dispatch gated, production deployment is manual only, and D1/secret workflows with push triggers are path-filtered to their own workflow files. Do not infer Preview acceptance from local Worker/D1 tests or remote CI. Authenticated acceptance requires pre-authorized synthetic Preview accounts and exact target verification; no MFA reset or credential change is authorized. Production changes and data remain prohibited.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.
