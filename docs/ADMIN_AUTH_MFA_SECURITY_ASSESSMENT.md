# Current MFA assessment — 2026-11-29

MFA is implemented in <code>src/worker.js</code> with encrypted TOTP credentials, purpose-bound five-minute challenges, one-time challenge consumption, salted recovery-code hashes, rate limits, and <code>session_version</code> revocation. Migrations 0019 and 0020 define credential, recovery, challenge and factor-claim state. Preview migration application is recorded in workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492). A successful owner-reported MFA login does not establish replay, recovery reuse, reset, session invalidation or RBAC acceptance.

Local runtime coverage now exercises the actual handlers against Wrangler local D1 via `scripts/test-admin-mfa-d1.mjs`. It passed challenge purpose/expiry, sequential and concurrent replay, TOTP/recovery factor use, reset and session revocation, injected D1 rollback, audit rows, and limited-role allow/deny cases. This closes the prior local Worker-handler/D1 test gap only. It does not establish authenticated Preview behavior or Production acceptance. RBAC 403s do not create audit events in the current implementation; the suite asserts this behavior. Four concurrent challenge races produced both observed loser paths (early 401 and conditional-batch 409), while only one factor/session was accepted in each race.

The dated 2026-11-27 challenge-replay finding below describes the pre-0020 implementation and is remediated in current source; it is retained as historical review evidence. Current Preview acceptance is **not executed**. Read [the controlled acceptance plan](PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md) before any runtime test. No Preview account/database change or deployment is authorized by this document.

---



## 2026-11-27 — MFA migration compatibility test strengthened

The SQLite challenge test now builds its schema by applying the existing `migrations/0019_admin_mfa.sql` followed by `migrations/0020_admin_mfa_challenge_state.sql`, instead of manually creating simplified MFA tables. It asserts the added `last_factor_claim_id`, `used_by`, and challenge-consumption columns exist, then exercises challenge replay, factor single-use and reset/session-revocation transactions against that migrated schema. At this 2026-11-27 checkpoint, this was SQLite validation and CI was pending. Later evidence: development CI #46241124254 passed on baseline 9df5a9f; Preview migration 0020 was applied in #46228901492. Neither establishes authenticated Preview replay acceptance.


## 2026-11-27 — MFA challenge and disable/reset hardening CI passed

- Development validation [#45997274827](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45997274827) completed successfully for branch head `a4f93af07ac9df33ad19cc8a4c8a722ec7910d37`.
- The passing job includes Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, MFA cryptographic/source-contract tests, SQLite challenge replay/expiry/purpose tests, and MFA disable/reset factor-claim transaction checks, plus course pricing, registration and quotation tests.
- The MFA disable route now assigns a unique factor claim marker to the consumed TOTP counter or recovery-code row. Session-version revocation is conditional on that exact marker, then MFA credential and recovery-code state are removed. This prevents a competing reset request from relying only on a factor value already consumed by another request.
- This remains CI/source-level evidence. No authenticated D1 runtime replay/reset test has run. Migration 0020 has not been applied remotely and Preview deployment was skipped.
- Next gate requires explicit authorization to apply migration 0020 and deploy the development Worker to Preview, then test fresh enrollment, MFA login, sequential/concurrent challenge replay, recovery-code single use, MFA reset and RBAC using a controlled Preview account. No Production action is included.


## 2026-11-27 — MFA disable/reset atomicity hardening added

A further source review found MFA disable previously consumed the TOTP counter or recovery code before the separate session-revocation/deletion batch. The route now updates the factor and assigns a unique `factorClaimId` in the same guarded batch sequence; session-version increment is permitted only when that exact claim marker is present, followed by recovery-code and credential deletion. Migration 0020 adds `last_factor_claim_id` and `used_by` columns for these claim markers. Added source assertions and SQLite transaction coverage at this historical checkpoint; later CI and Preview migration evidence is recorded above.


## 2026-11-27 — MFA single-use challenge CI validation passed

- Development validation [#45996901546](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45996901546) completed successfully for branch head `782cec9dfd2951d0571d64e5baaf9d6f321b35e5`.
- Passed Worker syntax, site validation, RBAC, CMS/Page Builder atomicity, CMS revision SQL, password compatibility, Admin MFA cryptographic/source-contract checks, the new MFA challenge SQLite transaction/replay test, course pricing, registration and quotation response tests.
- This is CI/source-level evidence only. It does not prove remote D1 migration compatibility or authenticated Preview replay resistance.
- Migration 0020 remains unapplied remotely; Preview deploy job was skipped. No D1 write, Preview deployment, Production action, `main` update or PR merge occurred.
## 2026-11-27 — Single-use challenge remediation implemented in source

Migration `0020_admin_mfa_challenge_state.sql` persists challenge nonce, user, purpose, expiry, and consumption state. The Worker validates persisted unconsumed challenge state and claims the nonce in a D1 batch; the factor update is conditioned on that same unique claim. TOTP counter and recovery-code consumption are therefore coupled to the one-time challenge claim. Enrollment confirmation also claims the challenge in the same batch as MFA credential activation and recovery-code insertion.

At the time of this 2026-11-27 note, CI and remote migration were still pending. Current source-contract/SQLite CI and historical Preview migration 0020 evidence are recorded at the beginning of this document. Authenticated Preview replay remains untested; follow the controlled plan and require exact deployed-version parity plus explicit approval before execution.
## 2026-11-27 — Historical source review finding: MFA challenge replay was not prevented (remediated by migration 0020)

A follow-up read-only source review of `src/worker.js` found that signed MFA challenges include a random nonce and a five-minute expiry, but `readMfaChallenge()` validates the signature, purpose, expiry and current account/session version without checking whether that nonce has already been consumed. After a successful `POST /api/admin/mfa/verify`, the route issues a full session using the same `session_version` and does not invalidate the challenge. The TOTP counter and recovery-code rows prevent reuse of the same factor, but they do not invalidate the challenge itself. During the challenge lifetime, a valid subsequent TOTP time-step code or a different unused recovery code may therefore be accepted against the same signed challenge, creating additional sessions.

**Severity: High-priority authentication control gap; remediation required before MFA acceptance.** This is a source-review finding, not a demonstrated live exploit. No authenticated Preview replay test was run.

This finding was remediated by the source and migration `0020_admin_mfa_challenge_state.sql`, which persist nonce purpose/expiry/consumption state and condition factor updates on the same consumption claim. Automated source and SQLite model tests exist. Actual Preview sequential/concurrent replay tests remain required; see `PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md`.
# Administrator Authentication and MFA Security Assessment

## 2026-11-29 — Current source and test coverage preflight

At local `current-focus-development` commit `669a685085cd4ed5a31b6c5a5732b61ffbe0ce0b`, source review confirms migrations 0019/0020 and the challenge, factor-consumption and reset guards are present. `scripts/test-admin-mfa.mjs` passes cryptographic and source-contract checks; `scripts/test-admin-mfa-challenge.py` passes a migrated in-memory SQLite model; `scripts/test-admin-api-auth.mjs` passes 66 actual Worker-handler scenarios with mocked D1; `scripts/test-rbac-contract.mjs` passes permission mapping and fail-closed source contracts.

Remaining test gaps: no MFA handler suite against actual local Wrangler D1; no concurrent HTTP challenge replay test; no direct persistence/audit assertion for MFA handlers; no authenticated Preview replay/recovery/reset/RBAC acceptance. Existing RBAC denial and early-invalid-challenge paths do not emit audit records by implementation. These are coverage/policy limitations, not claims of Preview failure or acceptance. No remote resource was accessed for this preflight.

> **Historical snapshot notice (2026-11-26):** The assessment below was written against commit `f4cadf992879052d9ee8fd76cf143613c4361610` on 2026-11-23, before MFA implementation. Its statements that MFA is missing and its proposed implementation steps are historical, not the current source state. The development branch now contains TOTP MFA, encrypted credential storage, restricted challenge sessions, recovery codes, replay prevention, and automated source/cryptographic tests. See the current status and acceptance record at the beginning of this document. Authenticated Preview acceptance remains outstanding. See the current status section above; the older snapshots below remain historical evidence.

**Assessment date:** 2026-11-23  
**Repository:** `SohelRahman/sohel-consulting-website`  
**Branch reviewed:** `current-focus-development`  
**Reviewed commit:** `f4cadf992879052d9ee8fd76cf143613c4361610`  
**Scope:** Administrator login, session handling, password controls, rate limiting, RBAC and related database schema.

## Executive finding

The current implementation has a useful baseline: password hashes use PBKDF2-HMAC-SHA-256 with a 600,000-iteration work factor and per-password random salts; administrator sessions are HMAC-signed, held in an HttpOnly/Secure/SameSite=Strict cookie, expire after eight hours, and are checked against the account's active state and `session_version` on each Admin API request. Admin mutations require an exact same-origin check, and role/permission checks are enforced in the Worker.

**Critical gap for this priority:** authentication is single-factor. The reviewed login route verifies an email/password pair and immediately issues a full administrator session. No TOTP, WebAuthn/passkey, MFA enrollment, MFA challenge, recovery-code flow or MFA database fields were found in the reviewed Worker, Admin page or migrations.

MFA is not implemented and must not be described as enabled.

## Evidence-based current state

| Control | Current source behavior | Assessment |
|---|---|---|
| Password storage | PBKDF2-HMAC-SHA-256, 600,000 iterations, per-hash random salt; legacy verification and rehash | Implemented in source; runtime verification remains separate |
| Password minimum | 12 characters for Admin account creation and self-service change | Implemented in source |
| Login error | Generic invalid email/password or disabled-account response | Reduces direct account enumeration |
| Login throttling | 5 attempts per 15-minute window, keyed by a hash of client IP and login scope | Implemented, but only IP-scoped |
| Session integrity | HMAC-SHA-256 signed token with eight-hour expiry | Implemented in source |
| Cookie | HttpOnly, Secure, SameSite=Strict, Path=/ | Implemented; host-prefixed cookie hardening not present |
| Session revocation | Account active state and session_version checked against D1 on each Admin API request | Implemented in source |
| Logout | Clears the browser cookie | Does not maintain a server-side per-session revocation record |
| CSRF/origin | Mutating Admin routes require exact same-origin Origin header | Implemented in source |
| Authorization | Worker-side role and permission checks; unknown User routes fail closed | Implemented in source |
| Audit | Admin mutations and password changes are audited | Implemented in source; failed login/MFA events need explicit coverage |
| MFA | No enrollment, verification, challenge, recovery or persisted MFA state found | **Missing** |

## Findings and remediation order

### P0 — Add mandatory MFA before issuing a full Admin session

Implement an authenticator-app TOTP flow based on RFC 6238 as the first MFA method. Require MFA for every administrator-dashboard account, including the primary Admin and permission-limited User accounts. A password-valid account without MFA enrollment must receive only a restricted enrollment challenge, never a full dashboard session.

Required controls:

1. Add a separate encrypted-secret key as a Cloudflare runtime secret. Do not reuse `SESSION_SECRET` for encryption.
2. Encrypt TOTP seeds at rest with authenticated encryption (AES-GCM); never store the raw seed in D1 or logs.
3. Use a short-lived, purpose-limited MFA challenge cookie after password verification. The challenge must not authorize ordinary Admin API routes.
4. Require a valid TOTP code to complete enrollment and every subsequent login.
5. Apply rate limiting to MFA challenge attempts and enrollment/disable operations.
6. Prevent TOTP replay by storing and atomically advancing the last accepted time-step counter.
7. Generate one-time recovery codes. Store only salted/cryptographic hashes; consume each code once.
8. Require current password plus a valid second factor or recovery code to disable/reset MFA.
9. Audit enrollment, successful/failed MFA verification, recovery-code use, disable/reset and administrative recovery actions without logging secrets or codes.
10. Set explicit no-store responses and maintain secure cookie attributes for both challenge and authenticated sessions.

### P1 — Strengthen login throttling

The current login bucket is based on IP and scope, not the normalized account identifier. Add an account-keyed control in addition to the IP bucket, with bounded retention and generic responses. Avoid a permanent account lockout that could let an attacker deny service to an administrator. Test behavior behind Cloudflare and when the client IP header is absent.

### P1 — Harden session cookie and lifecycle

After MFA is implemented, consider a `__Host-` cookie name (Secure, Path=/, no Domain), explicit issued-at claims, and a shorter configurable idle timeout. Preserve database-backed session-version revocation. If server-side logout/revocation of an individual stolen session is required, add a session registry rather than assuming clearing a browser cookie revokes a copied token.

### P2 — Operational recovery and monitoring

Document key rotation and recovery procedures, alert on repeated failed first-/second-factor attempts, and test administrator recovery without bypassing MFA. Recovery must not depend on sharing secrets through chat or logs.

## Proposed implementation design

### Database migration (proposed; not created or applied)

A new additive migration (next migration number after 0018) should add fields/tables for:

- MFA enabled state and enrollment timestamp on `admin_users`.
- Encrypted active and pending TOTP secret payloads (or a dedicated one-to-one credential table).
- Last accepted TOTP counter for replay prevention.
- Hashed, individually consumable recovery codes with created/used timestamps.

Choose a dedicated credential table if it keeps the existing account table focused. Include uniqueness/foreign-key constraints and indexes for lookup/cleanup. Migration review and target verification are required before any application.

### Authentication state machine

1. **Password rejected:** return the existing generic error; do not issue any cookie.
2. **Password accepted, MFA not enrolled:** issue a short-lived enrollment-only challenge; allow only setup/confirm routes.
3. **Password accepted, MFA enrolled:** issue a short-lived login challenge; allow only TOTP/recovery verification.
4. **Second factor accepted:** consume the challenge, update replay/recovery state, then issue the normal eight-hour authenticated session.
5. **Challenge expired/replayed/invalid:** reject and clear the challenge cookie; do not issue a full session.
6. **MFA disable/reset:** require fresh verification, revoke existing sessions by incrementing `session_version`, and audit the action.

### TOTP parameters

Use RFC 6238-compatible HMAC-SHA-1 TOTP, six digits and a 30-second time step for compatibility with common authenticator applications. Permit only a narrow clock-skew window and store the accepted counter to reject reuse. Keep the implementation covered by published RFC test vectors and deterministic clock injection in tests.

## Acceptance criteria

- Password-only login cannot reach any protected Admin API or dashboard view.
- MFA enrollment cannot be completed without a valid first TOTP code.
- The encrypted seed is never returned after setup confirmation and is not readable as plaintext in D1.
- A valid code works once; replaying the same time-step code is rejected.
- Expired, malformed, wrong-user and purpose-mismatched challenge cookies are rejected.
- A recovery code works once only; only its hash is stored.
- Disabling/resetting MFA requires fresh proof and revokes prior sessions.
- Rate limits apply independently to password login and second-factor attempts.
- No MFA secret, password, TOTP or recovery code appears in responses, logs, audit details or source.
- Admin account creation, permission changes, password reset, session revocation and bilingual Admin UI remain functional.
- Automated contract/unit tests pass, then Preview browser/integration tests are completed against the exact deployed commit.
- OWASP ASVS Level 2 mapping and evidence are updated; a passing source-contract test alone is not formal ASVS verification.

## Change and environment boundaries

This assessment is documentation-only. No application source, migration, secret, database, Cloudflare setting or deployment was changed. Migration 0018 remains present in the development source tree; its remote application state must be verified separately. Preview and Production must not be migrated or deployed as part of this work without explicit approval. `main` and the existing branch divergence remain untouched.

## Next implementation step

Implement the MFA database design, Worker authentication state machine, Admin enrollment/challenge UI, recovery-code lifecycle and automated tests together as a separately reviewable development change. First review the exact migration numbering and CI test conventions, then implement only on `current-focus-development`.


## 2026-11-26 — Implementation status superseding this historical assessment

### Source and automated evidence
- MFA implementation is present in `src/admin-mfa.js`, `src/worker.js`, `admin.html` and `migrations/0019_admin_mfa.sql`.
- `scripts/test-admin-mfa.mjs` verifies RFC-compatible TOTP test vectors, invalid/expired-window behavior, encrypted seed round-trip and user binding, recovery-code generation and hashing, password-login challenge restrictions, challenge cookie properties, replay/recovery SQL guards, and bilingual UI copy.
- Development validation Run #1076 passed with the Admin MFA cryptographic/source-contract test step.
- Project history records migration 0019 applied to the dedicated Preview D1 database in Preview migration Run #11. The live remote migration ledger has not been re-read for this checkpoint.

### Still unverified
- Successful authenticated Preview enrollment and login with a real test Admin account.
- Wrong/expired/purpose-mismatched challenge behavior in the deployed Worker.
- Actual TOTP replay rejection and one-time recovery-code consumption against Preview D1.
- MFA disable/reset, session revocation, rate-limit behavior and role-specific API access in the deployed environment.
- Production MFA secret availability and Production migration state.

Automated source/cryptographic tests are not a substitute for deployed authenticated acceptance or a formal OWASP ASVS Level 2 assessment.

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
