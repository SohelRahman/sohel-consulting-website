

## 2026-11-27 — Telemetry jq reporter correction and TinyFish operating rule

- Corrected the escaped field access in the isolated Argon2id Cloudflare telemetry report so jq reads the literal `$workers` and `$metadata` keys and compares object types without shell-escape artifacts.
- Source commit: `6a776de5e9f6cd58462d0dd086d1845aebfcd99e`. This change is not runtime-verified until a fresh GitHub Actions run completes successfully.
- TinyFish is an approved project tool to use when it materially improves browser-based testing, Preview inspection, research or engineering execution. Use it only when required; avoid unnecessary operations and avoidable costs. No unauthorized mutations, authenticated actions, Production/configuration changes or secret handling.
- Existing branch, Preview, D1, Production and PR approval gates remain in force.
## 2026-11-27 — First actual Cloudflare CPU-time sample

- Corrected runtime #45876662415 passed and returned one invocation telemetry event filtered to the exact disposable Worker. Cloudflare reports `$workers.cpuTimeMs = 58` and `$workers.wallTimeMs = 60`.
- This confirms that actual CPU-time telemetry can be retrieved. One invocation is not enough to attribute cost to a specific endpoint, establish a distribution, or claim CPU-limit compliance; independent repeat runs are the next priority.
- Same run: two concurrent hash requests took 126.997 ms combined wall-clock; WASM memory grew 17 → 323 pages and remained stable; temporary Worker deletion and HTTP 404 absence check passed.
- Website validation #45876662428 passed. No application authentication, existing Preview, D1, Production, `main` or PR merge changes.
## 2026-11-27 — Argon2id runtime and telemetry-query follow-up

- Isolated runtime #45875891768 passed deployment, health, PHC hash/verify, correct/wrong password, sequential/concurrent checks and automatic cleanup (HTTP 200 deletion; HTTP 404 absence check). Two concurrent hash requests took 683.469 ms combined wall-clock; memory grew from 17 to 323 WASM pages and remained stable. This is not CPU-time evidence.
- Cloudflare telemetry keys exposed CPU/wall-time fields, but the invocation query returned zero groups. Current Cloudflare API documentation specifies `view` as a top-level query field. Corrected the harness to use top-level `view: "invocations"` and filter by `$workers.scriptName` for the exact disposable Worker. Commit `09e84882e5eac8099dddbf3cc15dd5bf1f6ee090`.
- Runtime rerun #45876662415 was in progress at the time of this entry; CPU-time evidence remains open until real invocation events are returned.
- Latest available provenance artifact inventory lists dependency license expressions, mainly MIT/Apache-2.0; `unicode-ident` also declares Unicode-3.0. The prototype crate is `UNKNOWN` in the inventory and has no LICENSE file. A project-owner licensing decision is required before distribution/integration; no license has been invented or added.
- Website validation #45876662428 passed. No existing Preview deployment, application auth, D1, Production, `main` or PR merge operation occurred.

## 2026-11-27 — Fresh branch and release-state audit

- Fresh GitHub compare `main...current-focus-development` reports status `ahead`, 1,074 commits ahead and 0 behind. This supersedes the older 2026-11-22 divergence snapshot (575 ahead / 14 behind); retain the older figures only as historical evidence.
- Development head at the start of this audit was `0838779a7fcd6f13a5577102a96e25fb4bf6f361`; subsequent isolated Argon2id health-probe correction commit is `4d513470159e48e3a7f18790974fa56c8c110dcc`, followed by documentation commits. The current head must be re-read before any release operation.
- PR #1 remains open and Draft, with `current-focus-development` targeting `main`. No merge or branch rewrite was performed.
- Latest isolated Argon2id runtime run #45860426221 built and deployed the temporary Worker but failed at the health probe (HTTP 404); automatic cleanup was verified (delete HTTP 200 and follow-up absence HTTP 404). The prototype CI run #45860260434 passed.
- A follow-up change moves the static, non-sensitive `GET /health` endpoint ahead of the temporary test-token guard. Website validation run #45875591292 passed. Prototype CI #45875591553 and runtime #45875591303 were still running at the time of this audit entry.
- The runtime CPU-time evidence gate remains open. No application authentication integration, existing Preview deployment, D1 operation, Production change, `main` update, PR merge or deployment occurred.

# Master Project History and Audit Baseline

**Project:** Sohel Consulting Website  
**Repository:** [SohelRahman/sohel-consulting-website](https://github.com/SohelRahman/sohel-consulting-website)  
**Development branch:** `current-focus-development`  
**Audit record date:** 2026-11-22

## 1. Purpose and evidence standard

This document consolidates the available project conversation summaries, repository documentation, source-tree observations, migration inventory and GitHub metadata. It is intended to prevent repeated work and preserve decisions across the Website 1–4 discussions.

The available conversation history is not a complete verbatim export of every prior chat. Historical statements attributed to the user are identified as conversation-reported requirements or results. Repository statements are based on files and GitHub metadata inspected during this audit. A committed implementation or passing CI check is not proof of successful deployment or end-to-end browser behavior.

Use these status terms consistently:

- **Requested:** stated as a requirement.
- **Decided:** explicitly agreed as a project decision.
- **Implemented:** source code or configuration exists in the development branch.
- **CI passed:** a named GitHub Actions run passed for a specific commit.
- **Preview deployed:** the exact commit is confirmed deployed to Cloudflare Preview.
- **Preview verified:** the stated user journey was exercised successfully on Preview.
- **Production approved / deployed:** explicit approval and evidence of the corresponding Production action exist.

## 2. Product scope and standing decisions

The project is a bilingual English/Bangla consulting and professional-training website with a protected administration interface.

The following decisions are retained from the project discussions and repository documentation:

1. Runtime and hosting: Cloudflare Workers with static assets.
2. Relational data: Cloudflare D1.
3. Media and syllabus files: Cloudinary.
4. Languages: English and Bangla.
5. Development work is performed on `current-focus-development`.
6. Preview and Production must use separate D1 databases and separate runtime configuration.
7. Pricing and discounts are calculated and validated by the server; the browser must not be authoritative.
8. Registration, quotation, payment and enrollment are separate business states.
9. CMS drafts must not become public until an authorized publish action.
10. Backend authorization is required; hiding a UI control is not an access-control mechanism.
11. Payment gateway integration is intentionally not enabled.
12. Production merges, deployments, migrations and data changes require explicit approval.
13. Never commit secrets or place secret values in chat, logs, documentation or source files.

## 3. Historical discussion summary

### Website 1 — Infrastructure and deployment foundation

**Available history:** conversation summary dated around 2026-11-11.

Requirements and issues:
- Establish the Cloudflare Worker deployment and Preview environment.
- Configure administrator email, password and session secrets.
- Use Wrangler Preview secret configuration.
- Resolve a Cloudflare dashboard Preview command configuration error reported as: “We couldn't save this change. Try again.”

Lessons retained:
- Preview and Production bindings and secrets must remain isolated.
- Deployment instructions must reflect the actual Cloudflare configuration.
- A saved configuration, successful workflow or Git commit must be verified independently; do not infer successful deployment.

### Website 2 — Course management and CMS usability

**Available history:** conversation summary dated around 2026-11-15.

User requirements:
- Add course discount support.
- After saving a course, remain in the Courses workflow rather than navigating away.
- Support syllabus PDF/image uploads and external syllabus links.
- Make content keys discoverable to administrators.
- Make Short, Long and URL content types work as intended.
- Improve CMS usability so administrators can manage real website content.

Implementation recorded in later repository history:
- Discount fields and centralized pricing logic.
- Separate external syllabus URL and uploaded syllabus file URL.
- Content-key inspection, bilingual CMS, draft/publish workflow and on-page editing.

Remaining acceptance must be checked against the current Preview deployment; repository implementation alone is insufficient.

### Website 3 — Database and implementation troubleshooting

**Available history:** conversation summary dated around 2026-11-17.

Key technical distinction:
- `syllabus_url` stores an external syllabus/share URL.
- `syllabus_file_url` stores the uploaded Cloudinary file URL.

Historical work recorded:
- SQL inspection of course syllabus fields.
- Syllabus removal and Cloudinary URL parsing correction.
- Course date validation, missing form submit handling, course reference-link updates and edit-form display of existing syllabus links.
- Migrations 0010 and 0011 for course discounts and uploaded syllabus file URLs.

Operational lesson: verify schema source, migration ledger and real feature behavior separately. A field in SQL does not prove upload, edit, delete and public display flows work.

### Website 4 — Recent requirements, workflows and security hardening

**Available history:** conversation summaries and current repository documentation through 2026-11-20.

Major implementation areas recorded:
- Course discounts and shared server-side fee calculation.
- Registration lifecycle and quotation history.
- Audited manual payment-status updates and enrollment controls.
- Learner quotation acceptance/decline using one-time bearer tokens.
- Bilingual static-page CMS, drafts, publication, previews, key inspection, archive/restore and version history.
- On-page inline CMS editing.
- Admin account and role/permission management.
- Session revocation after administrator account changes.
- Cloudflare Preview diagnostics and token-verification workflows.

Recent technical sequence:
- Learner quotation response links were changed from query-string tokens to URL-fragment tokens.
- The page removes the token from browser history after reading it.
- Quotation details are fetched using same-origin POST rather than a token-bearing GET.
- A source-review correction restored the separate quotation lookup used by accept/decline.
- CI run `44588832549` is recorded in the handover document as passing for test commit `42d58e24ff59fe728dd59b043c879783b7b948b8`.
- Admin account edits and disables increment `session_version` to revoke prior sessions.
- CI run `44638857897` is recorded as passing for test commit `7f40889ac5f053a16b8fb8320dc67a4d5f96b0b6`.

The two CI results above are repository-documentation records and should be rechecked against GitHub Actions before a release decision. Neither establishes live Preview acceptance.

## 4. Current architecture and repository evidence

The inspected repository documents and configures:

- Static HTML/CSS/JavaScript website.
- Cloudflare Worker API in `src/worker.js`.
- Static assets binding `ASSETS`.
- D1 database binding `DB`.
- Cloudinary media integration.
- Administrator interface at `/admin.html`.
- GitHub Actions for development validation, Preview secrets and Preview database operations, plus a manually triggered Production deployment workflow.

The migration files in the development branch are recorded through:
- `0001_initial_schema.sql`
- `0002_rate_limits.sql`
- `0003_site_content.sql`
- `0004_page_styles.sql`
- `0005_pages.sql`
- `0006_cloudinary_media.sql`
- `0007_chat.sql`
- `0008_analytics.sql`
- `0009_admin_rbac.sql`
- `0010_course_discounts_syllabus.sql`
- `0011_course_syllabus_file_url.sql`
- `0012_bilingual_static_cms.sql`
- `0013_quotation_response_tokens.sql`

A migration file being present does not establish that it has been applied to Preview or Production. Existing CMS and migration documentation explicitly labels several database observations as user-supplied D1 Console output, not direct database inspection by the maintainer.

## 5. GitHub branch and release baseline

GitHub compare metadata retrieved during the initial audit reported 558 commits ahead and 12 behind. A follow-up comparison on 2026-11-22 reported:

- Base: `main`
- Head: `current-focus-development`
- Status: **diverged**
- Development ahead: **575 commits**
- Development behind: **14 commits**
- Merge base: `5260b56751f2e1d1a946d619b2d8f68dd633c2fd`

Draft PR #1 remains recorded in the repository:
[Build bilingual training registration and admin platform foundation](https://github.com/SohelRahman/sohel-consulting-website/pull/1)

This divergence is a release blocker until the histories and intended release strategy are reviewed. Do not merge, rebase, force-push, retarget or otherwise reconcile branches as part of this documentation audit.

The inspected Production deployment workflow:
- Is manually triggered.
- Has a job condition requiring `refs/heads/main`.
- References a GitHub Environment named `production`.
- Uses `npx --yes wrangler@4 deploy`.

The Preview secrets workflow:
- Is restricted to `current-focus-development`.
- Uses the dedicated `CLOUDFLARE_WORKERS_API_TOKEN` secret.
- Uses Wrangler `4.160.1` for Preview secret writes.

The workflow file referencing the `production` environment does not prove that required reviewers or environment protection rules are configured. Those settings require separate GitHub Settings verification. The Wrangler version usage is inconsistent and should be standardized in a reviewed change.


### 2026-11-22 follow-up — branch divergence review

A fresh GitHub compare reports `current-focus-development` 575 commits ahead of `main` and 14 commits behind it. The merge base remains `5260b56751f2e1d1a946d619b2d8f68dd633c2fd`. The 14-commit main-side comparison identifies six Preview/Cloudflare workflow files:

- Five workflows are byte-identical on both branches: the three Preview Admin diagnostic workflows, Cloudflare token verification and Preview migration audit.
- `.github/workflows/migrate-preview-d1.yml` differs. `main` uses a single-bracket `[previews.d1_databases]` parser, which does not match the actual `[[previews.d1_databases]]` declaration in `wrangler.toml`. Development has the reviewed parser that reads the array-of-table section and requires the exact Preview UUID.

The open draft PR #1 remains based on `main`, unmerged, and its description still contains initial-project setup/test statements that do not describe the current Website 4 implementation or acceptance status. Its description should be refreshed as part of a separately reviewed release proposal, not as a substitute for branch reconciliation.

**Disposition:** the file-level review suggests the main-only changes are largely duplicated workflow files plus an older migration-workflow version; however, the commit histories remain divergent. This is not sufficient evidence to rebase, merge or force-update either branch. Prepare a reviewed reconciliation plan and obtain explicit approval before changing branch history. No branch changes, deployment, migration, secret access or Production action occurred during this follow-up.

## 6. Feature inventory and acceptance gaps

| Area | Repository implementation recorded | Evidence still required |
|---|---|---|
| Bilingual public website | Implemented | English/Bangla browser acceptance |
| Course administration | Implemented | Create/edit/status/delete Preview tests |
| Course discounts | Implemented | Discount edge cases and persisted fee verification |
| Syllabus upload and external link | Implemented | Cloudinary upload, edit, remove and public access |
| Registration and inquiry | Implemented | End-to-end Preview submissions |
| Quotation history and lifecycle | Implemented | Full lifecycle and invalid-transition tests |
| Manual payment status | Implemented | Role, audit and business-process checks |
| Enrollment status | Implemented | Authorized state-transition tests |
| Learner quotation response | Implemented | Fragment URL, accept/decline, expiry, revocation and replay browser tests |
| Admin RBAC | Implemented | Live permission-denial and role-change tests |
| Admin session revocation | Implemented | Disable/re-enable and permission-change session tests |
| Static-page CMS | Implemented | Draft isolation, publish, restore and public rendering |
| On-page CMS editor | Implemented | Fresh Preview deployment and browser acceptance |
| Chat | Implemented | Browser, permission and data-retention tests |
| Analytics | Implemented | Consent, retention and reporting checks |
| Payment gateway | Not implemented by design | Separate future approval required |
| Automated quotation email | Not implemented; manual link sharing is documented | Provider and workflow decision required |

## 7. Security review findings to carry forward

Source/documentation review has recorded positive controls including password hashing, signed sessions, secure cookie attributes, server-side permission checks, same-origin mutation checks, rate limiting, parameterized database access and hashed one-time quotation tokens.

These controls do not establish a security certification.

Open review items:
1. Verify the current password-hashing parameters and assess migration to a current OWASP-recommended work factor. Historical source review recorded PBKDF2-HMAC-SHA-256 at 100,000 iterations; verify the exact current implementation before changing it.
2. Assess and implement administrator MFA as part of the stated OWASP ASVS Level 2 target.
3. Inspect actual deployed response headers and determine whether CSP and HSTS are configured at the Worker/Cloudflare layer. The repository `_headers` file alone does not establish the complete deployed policy.
4. Review CMS publication/history consistency and concurrent-edit behavior; ensure partial failures cannot leave misleading publication/audit state.
5. Review rate-limit cleanup cost and consider scheduled cleanup if justified by usage.
6. Pin Wrangler and action dependencies consistently.
7. Complete a documented ASVS verification and independent security testing before making any compliance claim.

No formal penetration test or complete ASVS Level 2 verification is recorded by this audit.

## 8. Documentation quality gaps

The following documentation issues were identified:
- `docs/API.md` explicitly describes itself as a route inventory, not a complete request/response contract.
- `docs/CHATGPT_PROJECT_CONTEXT.md` contains status statements dated 2026-11-19 that say CI is pending, while later sections record passing runs. It needs a single dated current-status section and links to the authoritative handover.
- `docs/DATABASE.md` needs a current, clearly qualified migration inventory and a distinction between committed migration files, user-reported D1 verification and independently inspected database state.
- The handover and changelog contain valuable stage-level history, but overlapping status statements can become stale. This master history should summarize decisions; the handover should remain the operational next-task record.
- Deployment docs should be checked against actual GitHub Environment protection and Cloudflare Preview/Production settings.

## 9. Prioritized action plan

### P0 — Release and environment integrity
1. Review the 558-ahead / 12-behind branch divergence and draft PR #1; prepare a safe reconciliation proposal without merging or rewriting history.
2. Verify branch protection/rulesets and `production` Environment reviewers in GitHub Settings.
3. Verify Preview and Production Worker/D1 bindings, secret separation and deployment workflow guards.
4. Verify which commit is currently deployed to Preview and the actual D1 migration ledger using read-only checks.

### P1 — Preview functional acceptance
1. Course create/edit/discount/syllabus upload and removal.
2. Registration and inquiry submission.
3. Quotation lifecycle and learner accept/decline, expiry, revocation and replay.
4. Admin role/permission denial and session revocation.
5. CMS draft, preview, publish, history restore and public rendering in both languages.
6. Chat and analytics consent/reporting.

### P2 — Security hardening
1. Password hash work-factor assessment and migration plan.
2. Administrator MFA.
3. CSP/HSTS and deployed header verification.
4. CMS concurrency/transaction review.
5. Rate-limit operational review.
6. ASVS Level 2 verification evidence and remediation tracking.

### P3 — Documentation and maintainability
1. Reconcile the current status in `CHATGPT_PROJECT_CONTEXT.md`.
2. Update `DATABASE.md` with all 13 migration files and explicit evidence qualifiers.
3. Expand API documentation incrementally with authentication, permissions, schemas, validation, error responses and side effects.
4. Pin Wrangler consistently.
5. Keep `CHANGELOG.md`, this history and the handover aligned.

### P4 — Release readiness
Only after P0–P3:
- Complete Preview acceptance.
- Review the release diff and CI evidence.
- Obtain explicit Production approval.
- Apply only reviewed migrations to the confirmed target.
- Deploy and verify the exact approved commit.
- Record rollback and post-deployment checks.

## 10. Audit boundaries and next update

This audit did not:
- Merge or rebase branches.
- Change `main`.
- Run deployments or database migrations.
- Read or modify secrets.
- Modify Production resources or data.
- Claim a fresh browser acceptance test.

Update this document when a material requirement, decision, architecture change, migration, release or verified acceptance result occurs. Add the date, commit/run reference and environment, and clearly state whether evidence is user-reported, repository-derived or independently verified.


## 2026-11-22 — Preview audit and Admin diagnostic follow-up

### Independently verified

- Read-only Preview D1 audit workflow run `45024256326` completed successfully on `current-focus-development`.
- Cloudflare token validation succeeded and Preview D1 identity matched `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`.
- Remote migration listing reported only `0013_quotation_response_tokens.sql` as pending. No migration was applied.
- The three Admin diagnostic workflows were inspected. Each has an incorrectly escaped JavaScript regex for token whitespace normalization; the intended expression is `/\\s+/g`. These workflow files have not been changed and their live diagnostic runs remain unverified.

### Current boundary

- Migration 0013 remains pending on Preview and requires explicit approval before application.
- Admin diagnostic workflow corrections require explicit authorization.
- No Preview deployment, Production operation, `main` modification, branch reconciliation or PR merge was performed.


## 2026-11-22 — Admin diagnostic regex corrections

- Corrected the token whitespace-normalization regex in all three Preview Admin diagnostic workflows on `current-focus-development`.
- Each modified workflow was fetched after its commit and verified to contain the intended `/\\s+/g` expression and not the malformed expression.
- Re-inspected the Preview migration workflow and confirmed its manual dispatch trigger, development-branch guard, exact Preview database ID guard, Production database exclusion, and Preview-only binding for the apply command.
- The connected GitHub tools do not expose a workflow-dispatch operation. The migration workflow has therefore not been started, and migration 0013 remains pending. No migration or Production operation is claimed.


## 2026-11-22 — Preview Admin operational checkpoint; remaining testing deferred

### Preview database and diagnostics
- The guarded Preview D1 migration workflow completed successfully (workflow run #8) on `current-focus-development`. The visible verification output stated `No migrations to apply!`. The supplied screenshots did not show the complete migration ledger, so retain this evidence qualification when referring to individual migration filenames.
- All three corrected read-only Admin diagnostic workflows completed successfully.
- Verified Preview D1 identity: `consulting-preview-db`, ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`.
- Confirmed `admin_users`, `audit_logs` and `rate_limits` exist; the Admin account count was 1.
- PRAGMA inspection returned the expected observed columns for all three tables. Diagnostic queries made no database changes and wrote zero rows.

### Browser acceptance (user-reported)
- User opened the Preview Admin page and reported that login worked.
- User confirmed the Admin dashboard opened fully with all menu items visible.
- User reported that Website Content worked perfectly.
- These are user-reported browser checks, not independently captured browser automation results.

### User's testing decision and next action
- The user explicitly requested that further testing be done later and that documentation be updated now.
- Pause additional functional testing. Do not keep asking the user to test Courses or other modules in this phase.
- Preserve the remaining acceptance checklist for a later testing session: courses (discounts and syllabus), quotations and learner response security, registrations, roles/permissions and session revocation, payment/email integrations, bilingual/public rendering, and security verification including the stated OWASP ASVS Level 2 target.
- Do not describe the entire project as complete. The Preview Admin login/dashboard and Website Content have been reported working; other modules and formal security/release checks remain unverified.
- Production and `main` remain untouched. No Production deployment, merge, rebase or branch reconciliation was performed.

## 2026-11-23 — Backend RBAC audit and correction

### Finding
A source review found that `/api/admin/media/inventory` mapped both GET and POST requests to `media.view`. POST starts and advances persistent Cloudinary inventory scans and writes scan state/assets to D1, so treating it as a read-only permission was too permissive.

### Development-branch correction
- GET inventory reads now require `media.view`.
- POST inventory scan operations now require `media.manage`.
- Unsupported methods receive no permission mapping for User accounts and remain rejected by the route's method guard for Admin accounts.
- Updated `scripts/test-rbac-contract.mjs` to assert the GET/POST permission split.

### Verification status
- Change committed to `current-focus-development` only.
- CI result and Preview browser verification are pending; do not treat this as deployed or runtime-verified.
- No D1 migration, deployment, Production change, `main` change or PR merge was performed.

## 2026-11-23 — RBAC regression-test scanner correction

- The first CI run after the Cloudinary inventory permission fix exposed a false positive in the RBAC contract test: its mutation-handler scanner also matched HTTP-method comparisons inside the `requiredPermission` helper, which is not a request handler.
- Scoped the scanner to `handleApi` so it checks actual API route handlers rather than permission-mapping expressions.
- The first run failed at the RBAC contract check; syntax and HTML validation passed. Re-run CI is required before treating the correction as verified.

## 2026-11-23 — Static CMS write consistency hardening

### Findings
Static CMS draft save, publication, archive/restore and historical restore previously performed content, history and audit writes as separate database operations. A mid-sequence failure could leave content and its history/audit trail inconsistent. Publication also selected draft rows before updating published values and later inserted history snapshots from that earlier read, creating a stale-snapshot window under concurrent editing.

### Development-branch correction
- Draft upsert, draft snapshot and audit entry now execute in one D1 batch.
- Publication updates the page/language and inserts published snapshots by selecting the current draft rows within the same D1 batch; its audit entry is included in that batch.
- Archive and restore state changes are batched with their audit entries.
- Historical-version restore, draft snapshot and audit entry are batched together.
- Added a dedicated CMS atomicity source-contract test to CI.

### Remaining concurrency boundary
There is still no per-editor optimistic-lock revision token. Concurrent saves to the same content key remain last-write-wins. Custom Page Builder structure saves and bulk CMS initialization still have multi-statement sequences outside this static CMS transaction hardening and require separate review.

### Verification boundary
Source changes and documentation are on `current-focus-development` only. CI is required before marking the changes validated. No Preview deployment, D1 migration, Production change, `main` update or branch reconciliation is part of this work.


## 2026-11-23 — Custom Page Builder transaction consistency

### Finding
Custom Page Builder create, update and delete operations previously committed the page row, CMS key/version records and audit/cleanup records in separate D1 calls. A mid-sequence failure could leave incomplete CMS registration, missing audit history or orphaned CMS records.

### Development-branch correction
- Page creation and initial CMS registration/audit now share one D1 batch.
- Page structure updates, conditional insert-if-absent CMS registration, draft snapshots and audit now share one D1 batch.
- Page deletion, CMS content/history cleanup and audit now share one D1 batch.
- Added the Page Builder atomicity source-contract test to development CI.

### Verification boundary
The source-contract test is included in CI; runtime D1 failure-injection and concurrent-editor tests remain separate. No Preview deployment, D1 migration, Production change, main update or branch reconciliation is part of this work.

- Added a 400-field cap to Page Builder structure saves to stay below D1's documented approximate 5,000-binding per-Worker-invocation limit while retaining a single atomic batch.


## 2026-11-29 — Documentation reconciliation baseline at f894aff

This current-state entry supersedes older pending-at-checkpoint statements only for the evidence below; those entries remain as historical records. At commit `f894affb171a916dcb16104d4605fcb081e9bb34`, development validation [#46239914597](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239914597) passed.

- MFA implementation includes migrations 0019 and 0020. Preview migration 0020 application was verified by [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492). The owner reported one successful fresh Preview password-plus-authenticator sign-in. This does not establish replay resistance, recovery-code single-use, reset/revocation, or limited-user RBAC acceptance.
- Page Builder create/update/publish/delete related writes are batched. The actual Worker handlers are exercised against disposable local Wrangler D1 using the repository migration chain. Assertions cover persistence, CMS/version/audit cleanup, injected-failure rollback, duplicate slugs, missing rows, immutable language and concurrent updates.
- Local runtime evidence and CI do not equal Preview acceptance. Preview public HTTP/responsive smoke covers four pages; Page Builder browser workflow and limited-role/data-isolation acceptance remain open. No Production acceptance is recorded.
- Page Builder has no optimistic revision token or conflict response. Both valid concurrent edits may succeed; the last committed batch is reflected. Do not document an intended conflict policy that the Worker does not implement.
- Broader browser/accessibility acceptance and formal ASVS Level 2 assessment remain incomplete.

## 2026-11-29 — Documentation reconciliation CI passed

Documentation-only commit `e35595973251567cff1b20fa0ab0be9e05fa6486` added `AGENTS.md` and reconciled architecture, development guidance, master history and the six mandatory status documents against the source, migration chain, local Page Builder D1 suite and Preview evidence. Push validation [#46240856215](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46240856215) and PR validation [#46240851515](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46240851515) both passed all 29 workflow steps. Local documentation checks passed: `node scripts/validate-site.mjs` (29 HTML files), the inline documentation consistency assertions, and `git diff --check`. No application behavior or Preview/Production resource changed. The evidence-record follow-up is documentation-only; its CI is triggered by the subsequent branch push.

## 2026-11-29 — Preview MFA/RBAC acceptance preparation

Read-only source, migration, test and workflow review was performed at development baseline <code>9df5a9feb7ed758963062dd5b686e915ee2f9749</code>. Added the controlled plan at <code>docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md</code> and reconciled the six mandatory status documents plus MFA, testing, security, architecture, development and Preview deployment guidance.

Configured target: Preview Worker <code>current-focus-development</code>, URL <code>https://current-focus-development.sohelrahman118.workers.dev</code>; Preview D1 <code>consulting-preview-db</code>, ID <code>e0317397-77cb-4f36-9d19-2594ff75b0c2</code>, binding <code>DB</code>. Migration 0020 was applied in run #46228901492. Last recorded Worker deployment was run #46229080518 at SHA <code>0afb5c7df5335a006677963b5737e3e1c0a1ed19</code>, version <code>ad07475d-b6fc-4be4-ae44-d8794e605bb6</code>; current deployed source parity remains unverified.

Current tests are source/cryptographic, SQLite-model and mocked-D1 coverage; none establish live Preview MFA challenge/recovery/reset/RBAC acceptance. The plan details disposable fixtures, expected HTTP/database/audit outcomes, cleanup and explicit approval gates. No Preview or Production account/database/secret/configuration/Worker was modified; no test mutation or deployment was run.

## 2026-11-29 — Preview MFA/RBAC acceptance preparation (not executed)

Read-only source, migration, test and workflow inspection was performed at current-focus-development baseline 9df5a9feb7ed758963062dd5b686e915ee2f9749. Reviewed src/worker.js, migrations 0009/0019/0020, scripts/test-admin-mfa.mjs, scripts/test-admin-mfa-challenge.py, scripts/test-admin-api-auth.mjs, scripts/test-rbac-contract.mjs, wrangler.preview.toml, and Preview audit/deploy/migration/smoke workflows.

The new docs/PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md specifies the configured Preview Worker current-focus-development / URL https://current-focus-development.sohelrahman118.workers.dev and Preview D1 binding DB, database consulting-preview-db, ID e0317397-77cb-4f36-9d19-2594ff75b0c2. It records migration 0020 run #46228901492 as historical evidence, last recorded deployment SHA 0afb5c7df5335a006677963b5737e3e1c0a1ed19, and requires a fresh read-only migration ledger and exact deployed version check before tests.

The plan covers sequential/concurrent MFA challenge replay, recovery-code single-use, MFA reset/session revocation, limited-role permission outcomes, audit behavior, throttling, two synthetic example.invalid fixtures, cleanup and stop/rollback rules. Source inspection confirmed pages.manage implies the matching .view route permission, although /api/admin/me reports only explicitly stored permissions. Denied RBAC requests are not audited; early invalid challenge rejection also returns before audit. These behaviors are reflected as current contract limitations.

Local checks passed: node scripts/validate-site.mjs (29 HTML files), node scripts/test-admin-mfa.mjs, node scripts/test-rbac-contract.mjs, node scripts/test-admin-api-auth.mjs (66 scenarios), and git diff --check. python3 scripts/test-admin-mfa-challenge.py could not run because the Windows Python launcher is unavailable; the pre-change baseline CI #46241124254 had passed. No Preview workflow was dispatched; no account, database, secret, configuration, Worker or Production resource was modified, and no acceptance test or deployment was performed.

A remote GitHub validation push was not made: the connected Cloudflare Workers Builds integration runs on pushes and may update the branch Preview. This conflicts with the explicit no-deploy restriction for this task. The documentation commit is therefore local; task-specific GitHub CI remains unrun.

## 2026-11-29 — Preview MFA/RBAC source and local test preflight

At local branch `current-focus-development`, HEAD `669a685085cd4ed5a31b6c5a5732b61ffbe0ce0b`, source review revalidated `src/worker.js`, migrations 0019/0020, the Preview acceptance plan, and the existing tests. The five-minute signed challenge, persisted single-use nonce claim, D1-batched factor consumption, reset factor claim/session-version revocation, role permission mapping and separate audit behavior match the plan. `pages.manage` implies the matching `pages.view`; `pages.view` does not imply manage. RBAC denial and early challenge-reader rejection are not audited by the current dispatcher.

Python 3.13.17 was found despite inaccessible `python.exe`/`python3.exe` Store aliases. Four SQLite tests and fourteen workflow Node test scripts passed, including MFA crypto/source contracts, the migrated SQLite challenge/reset model, 66 mocked-D1 actual Worker handler scenarios, RBAC contracts and Page Builder Worker/mock scenarios. Worker and shared-JS syntax checks and 29-file site validation passed. `node scripts/test-page-builder-d1.mjs` could not run because Wrangler is unavailable; its `finally` cleanup reported removal of its temporary D1 directory. This is not a live MFA Worker/D1 test, and no local MFA handler suite or concurrent HTTP challenge test currently exists. No Preview/Production resource or authenticated session was used. No CI run for this local HEAD is recorded; baseline #46241124254 is for earlier SHA `9df5a9f`.
## 2026-11-29 — MFA actual Worker/local D1 integration milestone

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

Added `scripts/test-admin-mfa-d1.mjs`, `wrangler.mfa-test.toml`, and an MFA local D1 step to `.github/workflows/validate-development.yml`. The runner applies migrations 0001–0020 to unique local persistence, creates synthetic identities at `example.invalid`, starts the real `src/worker.js` through Wrangler `--local`, asserts response contracts and persisted D1 rows, and removes the local database/fixture directory on completion. It clears Cloudflare credential environment values for child processes and does not access remote bindings.

Verified locally with Wrangler 4.169.0: enrollment challenge purpose and TOTP confirm, successful TOTP, invalid/expired/wrong-purpose/sequential replay, four concurrent HTTP challenge races, recovery-code single-use and reuse rejection, reset session/password/factor requirements, version increment/session revocation, audit persistence, limited-role allow/deny and unaudited 403 behavior, injected batch failure rollback and retry. Race results were three conditional-batch 409 losers and one early-reader 401 loser; exactly one factor and session succeeded per challenge. Page Builder actual Worker/local D1 also passed. All 14 Node workflow checks and four Python SQLite checks passed, as did site/syntax and `git diff --check`. The Ruby workflow YAML parser was not available locally. No GitHub CI URL exists for this unpushed local transaction; remote synchronization remains held pending Cloudflare Workers Builds safety verification. No Preview/Production resource was accessed or changed.

Local implementation began from `edccf15bb0346106df0dd407fd0aa2126b9d0d8c`; the last fetched remote head was `9df5a9feb7ed758963062dd5b686e915ee2f9749`. The source-only/no-local-MFA-handler statements in the preceding preflight checkpoint are superseded by this entry. Remaining: review/commit locally after final validation, resolve synchronization safety, then separately authorized Preview MFA/RBAC acceptance. No Production acceptance is claimed.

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

## 2026-11-30 — Development synchronization and Preview acceptance preflight

Local checkout verification: clean `current-focus-development` at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`, eight commits ahead of last verified remote `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. Merge `7ef7f4600942836c20215398fbc8e79a1498b946` has parents `d479c129330e44758c4c35db0d8c5c86507fa5a9` and `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. Test-runner stabilization `6b6484e2146ca009940a5f464844e1632e4f87d7` is included. All four formerly local-only and five formerly remote-only commits are ancestors of the merge. Local Worker/D1 MFA and Page Builder suites passed with deterministic temporary cleanup, along with 14 Node and 4 Python SQLite suites, syntax and site validation. Available GitHub Actions successes are on remote `d15fc2...` only; they do not validate local commits.

Read-only Cloudflare Workers Builds inspection showed Worker `current-focus-development` is not connected to a Git repository. Workflow review found no deployment condition met by an ordinary documentation commit; Production deployment remains manual only. GitHub repository is public and standard `ubuntu-latest` runners are used; exact remaining account minutes could not be retrieved. Synchronization/CI and authenticated Preview/browser acceptance remain pending. No push, deployment, Preview write or Production operation occurred at this checkpoint.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.
