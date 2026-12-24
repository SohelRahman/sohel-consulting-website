# Preview MFA and RBAC acceptance plan

## Local source preflight — 2026-11-29

Rechecked this plan against `src/worker.js`, migrations 0019/0020, tests, `wrangler.test.toml` and the development validation workflow at local commit `669a685085cd4ed5a31b6c5a5732b61ffbe0ce0b`. The plan's sequential/concurrent replay status expectations match the implementation: an already-consumed challenge fails in `readMfaChallenge()` with 401 before audit; if two requests pass that read, the conditional D1 batch allows one claim and the losing batch returns 409 and writes `admin_mfa_verification_failed`. Recovery use is conditionally one-time; reset requires a full session, password, and fresh TOTP or recovery proof, then atomically advances `session_version` and deletes MFA/recovery state. Audit writes follow the mutation batch, so absent audit after committed state requires stopping rather than retrying.

Coverage boundary: `test-admin-mfa.mjs` covers crypto and source contracts; `test-admin-mfa-challenge.py` applies migrations to in-memory SQLite and covers sequential challenge/factor claims and reset models, but does not exercise simultaneous requests or Worker handlers. `test-admin-api-auth.mjs` exercises 66 actual Worker-handler scenarios with mocked D1, including RBAC/session paths, but has no MFA route cases. The current actual Worker/local-D1 runner is Page Builder-specific. A future local MFA suite can reuse the sentinel-only `wrangler.test.toml`, temporary `--persist-to` directory and synthetic D1 rows; do not reuse these fixtures against remote bindings. Local Python 3.13.17 ran the MFA SQLite script successfully. The Page Builder Wrangler/D1 runner was attempted but could not launch because Wrangler is absent; it reported cleanup of its temporary directory. No Preview or Production test was run.

**Status:** Preparation only. No Preview account, D1 row, secret, Worker, or deployment was changed for this plan.
**Repository baseline inspected:** `current-focus-development` at `9df5a9feb7ed758963062dd5b686e915ee2f9749`.
**Source of truth:** `src/worker.js`, migrations `0009`, `0019`, `0020`, current tests, and guarded Preview workflows.

## Preview target and current evidence

| Resource | Configured target | Evidence / boundary |
|---|---|---|
| Preview Worker | `current-focus-development` | `wrangler.preview.toml`; base URL `https://current-focus-development.sohelrahman118.workers.dev` |
| Preview D1 | `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`, binding `DB` | `wrangler.preview.toml` and guarded workflows; Production D1 is a different ID and is excluded |
| MFA schema | Migrations `0019_admin_mfa.sql` and `0020_admin_mfa_challenge_state.sql` | Preview migration workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) applied only 0020 after verifying it was the only pending migration. This is dated evidence, not a fresh migration audit. |
| Last recorded Preview Worker deployment | Workflow [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518), source SHA `0afb5c7df5335a006677963b5737e3e1c0a1ed19`, Worker version `ad07475d-b6fc-4be4-ae44-d8794e605bb6` | This predates the inspected source. The current deployed version/SHA is **not established** by this read-only repository review. |
| Latest development validation before this plan | [#46241124254](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46241124254), passed on `9df5a9feb7ed758963062dd5b686e915ee2f9749` | CI/source/mock/SQLite evidence, not Preview acceptance. |

Before any acceptance run, use the read-only migration audit to confirm the exact D1 target and that all migrations through 0020 are applied. Independently verify the deployed Preview Worker version and source SHA. If the version is not the reviewed commit, stop; a deployment would require separate explicit approval. No remote audit was dispatched during this preparation.

## Preview workflow inventory and target verification

- `.github/workflows/audit-preview-d1-migrations.yml` is a read-only remote migration ledger audit, pinned to the configured Preview D1 ID and Production exclusion. It is manual-dispatch or path-filtered push; do not dispatch it without approval for the read-only remote inspection.
- `.github/workflows/preview-runtime-smoke.yml` is a no-login HTTP/browser smoke workflow, guarded for manual dispatch or a `[preview-smoke]` branch commit. It does not verify authenticated MFA/RBAC and does not deploy.
- `.github/workflows/deploy-cloudflare-preview.yml` can deploy the Preview Worker on manual dispatch or a branch push marked `[deploy-preview]`. Do not dispatch it or use the marker under this plan.
- `.github/workflows/migrate-preview-d1.yml` applies Preview migration 0020 through a guarded workflow. Do not dispatch it or invoke remote migration commands; any migration is a separate approval.
- `.github/workflows/configure-preview-secrets.yml` can change Preview secrets and is outside this test plan.

For deployed version verification, use a read-only Cloudflare Worker deployment/version view or an explicitly reviewed read-only API call restricted to Worker `current-focus-development`; capture only source SHA and version ID. Do not print token/account credential values. If exact deployed SHA cannot be tied to the reviewed source, stop before fixture creation. The repository-level deployment workflow is not a read-only version check.
## Implementation and existing test boundary

- `src/worker.js` issues purpose-bound five-minute enrollment/login challenge cookies after password authentication. Full sessions last eight hours and are checked against active account state and `session_version` on Admin API requests.
- Migration 0019 stores encrypted/pending MFA credentials, TOTP counter and salted recovery-code hashes. Migration 0020 stores challenge nonce, purpose, expiry and consumption claim, plus reset factor-claim fields.
- Login/enrollment challenge consumption and accepted factor updates are submitted in D1 batches. MFA reset requires the account password and a fresh TOTP or unused recovery code; it advances `session_version` and deletes MFA/recovery state.
- Current automated coverage includes TOTP/crypto/source-contract checks (`scripts/test-admin-mfa.mjs`), an SQLite model of challenge/recovery/reset transactions (`scripts/test-admin-mfa-challenge.py`), mocked-D1 authenticated handler tests (`scripts/test-admin-api-auth.mjs`), and permission mapping/normalization contracts (`scripts/test-rbac-contract.mjs`). None invokes the deployed Preview Worker against Preview D1 for this lifecycle. A passing source/SQLite/CI test is not acceptance.
- Audit events are inserted into `audit_logs` by a separate `audit()` call. Permission-denied requests return 403 before an audit call in the current API dispatch path. Do not expect per-403 audit rows unless this implementation changes. Also, invalid/expired/previously-consumed challenge cookies rejected during `readMfaChallenge()` return before an audit call. Whether these denied authorization/challenge attempts require audit records remains an explicit security policy gap.

## Fixture design

Use only two disposable `role='user'` accounts created for one run, with unique synthetic addresses under `example.invalid` and a run-specific marker:

1. MFA/RBAC manager fixture: `pages.manage`. The Worker authorization gate allows a matching `.manage` permission to satisfy `.view`; `/api/admin/me` reports only the stored `pages.manage` value. Use this fixture for enrollment, challenge/recovery/reset/session tests and permission-positive read/write validation.
2. MFA/RBAC viewer fixture: `pages.view` only. Use it for read-positive and mutation-denial checks.

Generate credentials in the operator-controlled browser or isolated runner. Do not use the real owner account as a test subject. Keep passwords, challenge/session cookies, TOTP seeds/values, recovery codes, otpauth URIs and response bodies in volatile process/browser memory only. Disable request tracing, screenshots, HAR capture, shell echo and verbose HTTP logs. Print only test case names, status codes, counts and pass/fail. Do not retrieve or print ciphertext, code hashes/salts, cookies, or personal account fields in D1 evidence queries.

Test `/api/admin/*` behavior using only read operations or deliberately invalid requests that stop at validation before any business-data write. Do not create, edit, publish or delete pages/content. The only planned Preview writes are creation, enrollment, recovery consumption, MFA reset/disable and final cleanup of the two explicitly approved synthetic users. Snapshot the test account's `session_version`, MFA row counts/status flags, recovery unused/used counts, challenge counts and relevant audit action counts before/after each case. Do not read response data for site content beyond what is needed to assert status.

## Acceptance sequence and expected results

Run against the exact verified Preview Worker/D1 pair, using real HTTP requests and database assertions. Keep each response/cookie private and redact it before reporting.

### 1. Create fixtures and complete enrollment

- An already authenticated, owner-approved Admin operator creates the two synthetic users through the Admin account-management route with the permissions above. Do not change the operator account or reuse an existing staff account as a fixture.
- For each fixture, password login returns HTTP 200 with `step: "enroll_mfa"`, a restricted challenge cookie and no `sr_admin` session.
- MFA setup returns a seed/otpauth URI to the isolated runner only. Confirm with the current valid TOTP. Expected: HTTP 200, a full session cookie, cleared challenge cookie, enabled credential, advanced `session_version`, and ten recovery-code hashes. Keep seed, URI, OTP and plaintext recovery codes only in process memory; never display, log, screenshot or report them.
- Confirm `admin_user_created`, `admin_mfa_enrollment_required`, `admin_mfa_setup_started`, and `admin_mfa_enabled` audit events for the synthetic identities as applicable. Audit details must not contain a password, seed, OTP, recovery code, cookie or URI.

### 2. Sequential challenge replay

- Obtain one fresh login challenge for the manager fixture.
- Submit a valid recovery code A and expect HTTP 200 and a full session. Reuse the *same challenge cookie* with a different still-unused recovery code B. Expect HTTP 401 because the sequential request observes the consumed challenge before factor verification; no full session may be issued. The challenge row must have one consumption claim and only code A may be consumed.
- Using a different valid factor isolates challenge single-use from simple reuse of the same TOTP time-step or recovery code.

### 3. Concurrent challenge replay

- Obtain one new login challenge and submit two distinct unused recovery codes concurrently with the same challenge cookie.
- Exactly one request must succeed (HTTP 200 and one full session). The other must be rejected (HTTP 401 if it observes consumed state before factor verification, or HTTP 409 if it reaches the conditional D1 batch) and must not receive a full session. D1 must show one `consumed_by` claim for that nonce and exactly one recovery code consumed for this pair.
- If both requests succeed, any duplicate challenge claim appears, or more than one factor is consumed, stop acceptance and preserve the fixture for evidence; do not retry with real accounts.

### 4. Recovery-code single-use on fresh challenges

- Use recovery code C successfully with a fresh login challenge (HTTP 200). Start another fresh login challenge and submit C again.
- Expected reuse result: HTTP 401, no full session, C remains marked used exactly once, and `admin_mfa_recovery_code_used` plus `admin_mfa_verification_failed` events are present for the test identity. Never echo C in logs or report.

### 5. MFA reset and session revocation

- Establish two manager-fixture sessions using separate fresh login challenges and distinct accepted TOTP time-step values; wait for a new 30-second TOTP step rather than reusing the same code.
- From one current session, call MFA disable/reset with the test account's current password and a fresh factor. Expected: HTTP 200 with `reauthenticationRequired: true`, both cookies cleared, `session_version` advanced once, and active MFA credential and recovery-code rows removed.
- Verify both previously issued sessions now receive HTTP 401. Password login should return `step: "enroll_mfa"`, not a full session. Confirm `admin_mfa_disabled`; the old session must not regain access.

### 6. Limited-role RBAC and audit correctness

- For the `pages.view` fixture, `GET /api/admin/pages` should return HTTP 200; `POST /api/admin/pages` with same-origin headers should return HTTP 403. Check that the denied request changes no page/CMS/version tables.
- For the manager fixture (`pages.manage`), `GET /api/admin/me` should report only the stored `pages.manage` permission and role `user`; the Worker permission gate should also allow the matching page read. The invalid `POST /api/admin/pages` should pass the manage gate and return HTTP 400 during validation before any write. For the viewer (`pages.view` only), `/api/admin/me` should report only `pages.view`; `GET /api/admin/pages` should return HTTP 200 and its POST should return HTTP 403. Both fixtures should receive HTTP 403 for the unrelated `/api/admin/summary` and Admin-only `/api/admin/users`. Do not log the page-list response body. No denied or invalid request should change page/CMS/version/audit state. `/api/admin/users` remains Admin-only and should return HTTP 403 for both fixtures.
- Verify `session_version`, `is_active`, and permission values match expected states. If testing a permission update is later approved, verify it increments the version and invalidates an old test-user session before issuing a new one; this is optional and not needed for this plan's minimum matrix.
- Verify the expected MFA success/reuse/reset events and synthetic actor/entity IDs in `audit_logs`, with generic details and no secret values. Check events emitted on enrollment (`admin_mfa_enrollment_required`, `admin_mfa_setup_started`, `admin_mfa_enabled`), successful TOTP/recovery (`admin_mfa_verified` or `admin_mfa_recovery_code_used`), fresh-challenge recovery reuse (`admin_mfa_verification_failed`), reset (`admin_mfa_disabled`), and fixture creation/disable. A challenge rejected by `readMfaChallenge()` can return 401 before an audit event is written; concurrent replay rejected inside the batch records `admin_mfa_verification_failed`. Current code does not audit RBAC 403s; record that behavior as an implementation limitation, not a test failure under the current contract.

### 7. Cleanup and restoration

- Stop immediately on a target mismatch, unexpected content mutation, unexpected account state, two successful replay requests, or irreconcilable audit/state mismatch.
- First call the Admin account route DELETE for each synthetic account (this route soft-disables, advances session_version, and audits admin_user_disabled) so it cannot be used while cleanup is reviewed. Then run a purpose-built, parameterized physical cleanup operation against the preverified Preview D1 ID, constrained to the exact two captured test user IDs, exact `example.invalid` run-specific emails, and `role='user'`. Require exactly one account deletion per fixture. Foreign-key cascades should remove the associated MFA credential, recovery-code and challenge rows; verify zero fixture rows remain in those tables and `admin_users`.
- Preserve `audit_logs` rows as the durable evidence of the authorized test. Do not delete audit rows. Remove only the exact account-scoped hashed rate-limit keys derived for the synthetic email identities and the known account scopes (`admin-login-account`, `admin-mfa-setup-account`, `admin-mfa-confirm-account`, `admin-mfa-verify-account`, `admin-mfa-disable-account`); bind these values through a reviewed cleanup runner, never print them. Do not delete shared IP-keyed throttles. Let shared IP buckets expire naturally (15-minute window). Verify no active test account remains and no page/CMS/business data changed.
- Before creation, verify only a count for each exact run-specific synthetic email is zero (do not list or print other accounts). The pre-run account state is “no fixture users”; physical cleanup restores that state. Since fixtures are disposable and isolated, no real account's MFA, role or recovery state is restored or altered. If exact-row cleanup cannot be proven, leave fixtures disabled and stop for owner review; never broaden the cleanup query.

## Required approvals before execution

This plan does not grant execution authority. Obtain explicit owner approval for each applicable item before the test run:

1. The bounded Preview test window and named operator; permission to use the existing Admin session to create synthetic users and produce the associated audit records. If a new login is needed, disclose its normal last-login/audit side effects and obtain approval.
2. Creation and MFA enrollment of the two synthetic Preview accounts; consumption of their disposable recovery codes; MFA reset/re-enrollment of the manager fixture; and final physical deletion of those exact fixture rows.
3. Read-only Preview migration/deployment identity checks and read-only MFA/RBAC assertions against the dedicated Preview D1. Use the existing read-only migration-audit workflow for the ledger and a separately reviewed read-only deployment/version check. Verify the exact Preview D1 ID and Worker name immediately before any approved fixture writes. Any credential used for inspection must have read-only scope.
4. A separate approval for any Preview deployment, migration, secret, configuration, or unrelated account change if preflight shows one is necessary. This plan itself authorizes none of those operations.

Production Workers, databases, secrets, accounts and configuration are excluded. Do not use the Production deployment workflow.

## Rollback and stop procedure

There is no rollback against a real account because real accounts are excluded from the fixtures. Roll back only the run-specific synthetic fixtures: soft-disable via Admin API, verify exact IDs/emails, physically delete those two rows via a parameterized operation on the verified Preview D1, allow foreign-key cleanup, remove their identity-scoped throttles, and verify the rows are gone. Retain audit evidence and allow shared IP throttles to expire. If target identity, fixture identity or cascade behavior cannot be verified, make no broad cleanup attempt; disable fixtures where possible and escalate to the owner. Do not rerun a state-changing case after an ambiguous response until D1 state and audit rows are inspected read-only.

## Outstanding risks and prerequisites

- The current deployment is not tied to the inspected source SHA in available evidence. Exact deployed-version confirmation is a hard precondition; if stale, separate deployment approval is required.
- The last recorded migration audit predates later pushes, so a fresh read-only migration audit is required even though run #46228901492 records 0020 as applied. The current migration directory ends at 0020; the audit must verify the complete current migration ledger, not assume only 0020 is pending.
- No real Worker/D1 Preview MFA/RBAC acceptance harness currently exists. A bounded runner with credential redaction, fixture allowlists, target pinning, response suppression and exact cleanup verification must be reviewed before execution.
- MFA setup, confirm and verify IP/account throttles allow five attempts per 15 minutes; password login also allows five per IP/account per 15 minutes; reset allows three per IP/account per 15 minutes. Do not try to fit the entire matrix inside one rate window. Split it into four phases, waiting at least 15 minutes between phases: (1) create/enroll both fixtures (two login, setup and confirm requests); (2) sequential replay (one login, two verify requests); (3) concurrent replay plus fresh-challenge recovery use/reuse (three login, four verify requests); (4) establish two sessions then reset (two login, two verify, one reset request). These keep each global and per-fixture limit below five, except reset which stays below three. Check only counts; do not clear shared IP buckets. Stop on HTTP 429 and resume only after the window has naturally expired.
- Audit writes are separate from several MFA D1 batches; if state commits but its expected audit event is absent, record a failed acceptance and do not repeat the mutation blindly.
- RBAC-denial events are not audited by the current dispatcher. Decide separately whether to implement deny-event auditing; do not silently expand test expectations or change source behavior as part of this preparation.
- Owner-reported normal MFA sign-in is evidence for that one path/account only. It does not establish replay, recovery, reset, RBAC, audit, or cleanup behavior. CI, source tests and SQLite models do not replace these Preview checks.
- Production and formal OWASP ASVS Level 2 acceptance remain unverified and out of scope.

## 2026-11-30 — Current local and Preview evidence (supersedes the 2026-11-29 preflight status)

The earlier local preflight paragraph is historical and its statement that no actual MFA Worker/local-D1 runner existed is superseded by the 2026-11-30 integration milestone. `scripts/test-admin-mfa-d1.mjs` now runs the actual MFA Worker against disposable Wrangler local D1. The stabilized suite passed enrollment/purpose binding, TOTP, invalid/expired/replay handling, injected rollback, one-use recovery, password/fresh-factor MFA reset/session revocation, audit persistence, limited-role RBAC and four concurrent challenge pairs (three losing HTTP 409 conditional-batch claims, one early HTTP 401 replay rejection; exactly one success per pair). Cleanup of isolated D1 fixtures was confirmed. Page Builder actual Worker/local-D1 coverage also passed as recorded in `docs/TEST_REPORT.md`.

After synchronization, development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) passed on commit `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`; deployment and Preview-smoke jobs were skipped. Read-only manual browser checks of the currently served Preview covered English/Bangla homepage, unauthenticated Admin page/API, tokenless quotation-response state, mobile/desktop homepage overflow and visible keyboard focus. The deployed Preview source SHA remains unverified. No authenticated Preview account tests, Page Builder writes, migration, deployment or Production action occurred. No authorized limited-role account is verified; owner setup is needed. These results do not establish acceptance of the just-pushed source.

## SC-DEV-002 status update — 2026-12-24

The latest development source is `48bd4abd7817e03c57bacc3de5414da07471a911`; development CI [#2102](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451554) passed actual Worker/local-D1 MFA and Page Builder suites. Cloudflare Workers & Pages reported a successful branch Preview build for this SHA, but the live Worker version/source was not independently verified. The separate GitHub Actions Preview deploy [#680](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451541) and runtime smoke [#662](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451707) were skipped.

Historical Preview migration 0020 application remains evidenced by [run #46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492); perform a fresh read-only migration ledger audit before authenticated testing. The owner previously reported one successful fresh MFA login on the existing Preview Admin account. That does not cover challenge expiry/replay, recovery-code single-use, reset/session revocation, limited-role RBAC/data isolation, audit behavior, or CMS/Page Builder/media workflows. No authenticated acceptance was run in SC-DEV-002. Use only approved disposable fixtures; never report secrets, OTPs, recovery codes, cookies, or personal account fields.


## SC-DEV-002 verification closeout — 2026-12-24

- Development head `1fa41fce760c25e17dff24e0876d141cfbdc1b0b` passed development validation [#2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049); all 30 job steps succeeded, including actual Worker/local-D1 MFA and Page Builder integration suites.
- Read-only Preview D1 audit [#7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) verified `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2` and reported `No migrations to apply!`. No migration or application-data write occurred.
- Cloudflare Workers & Pages branch Preview build succeeded for the same SHA: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deploy [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- This audit result supersedes the earlier note that a fresh read-only migration audit was still required. It does not prove the exact live runtime version or authenticated Preview acceptance.
- Remaining release blockers: exact live Preview runtime version/source verification; authenticated MFA lifecycle, RBAC/data isolation, CMS/Page Builder, media, session and browser acceptance; branch protection and Production Environment reviewer configuration; PR #1 divergence/conflict resolution.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
