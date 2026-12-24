## Current MFA local integration milestone — 2026-11-29

Implementation commit: `f2e5e42520f308ec7f4a37a810f5591fff520588` (local, not synchronized).

Added `scripts/test-admin-mfa-d1.mjs` and `wrangler.mfa-test.toml`. The suite applies migrations 0001–0020 to disposable local D1, starts the actual `src/worker.js` with Wrangler local mode, exercises MFA HTTP handlers and checks persisted database state. It covers enrollment/purpose binding, TOTP success and invalid/expired/replayed challenges, concurrent consumption, injected D1 rollback, recovery-code single use, password/factor-gated reset, session-version revocation, audit rows and limited-role RBAC. RBAC 403 denials intentionally produce no audit event in the current implementation.

Actual local Worker/D1 execution passed. Four concurrent challenge races yielded three conditional-batch 409 losers and one early-reader 401 loser; each race had exactly one successful factor/session consumption. The Page Builder local Worker/D1 regression also passed. The full workflow's 14 Node checks, four Python SQLite tests, site validation, syntax checks and `git diff --check` passed. Ruby is unavailable, so the workflow's Ruby YAML-parser step could not be reproduced locally; GitHub CI was not run for this unpushed commit.

No Preview or Production resources were accessed or modified. This is local integration evidence, not Preview acceptance. Remaining work: obtain a verified safe synchronization path before push/CI, then perform separately approved authenticated Preview acceptance. Page Builder concurrent writes remain last-commit-wins; MFA/RBAC Preview acceptance and broader browser/security assessment remain open.
## Previous verified baseline — 2026-11-29 (superseded by the local MFA milestone above)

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

## Preview migration status — 2026-11-29

Preview D1 migration `0020_admin_mfa_challenge_state.sql` was applied successfully under explicit owner approval. Workflow [#46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492) verified the dedicated `consulting-preview-db` ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`, enforced that 0020 was the only pending migration, applied exactly one migration and confirmed no pending migrations remain. This did not deploy the Worker. Preview deployment remains a separate approval gate; Production is untouched.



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
## MFA challenge persistence

Administrator MFA challenges are stored in D1 with a purpose, expiry and single-use consumption claim. Challenge consumption is coupled to the accepted TOTP counter or recovery-code update in the same D1 batch. The additive schema is `migrations/0020_admin_mfa_challenge_state.sql`; source/contract tests are in `scripts/test-admin-mfa.mjs` and `scripts/test-admin-mfa-challenge.py`. Applying this migration to any remote database requires explicit approval and target verification.

# Sohel Rahman — Consulting & Professional Training

Bilingual English/Bangla website with consulting pages, course registration, inquiry intake and a protected administrator dashboard.

> **Project history and current audit baseline:** [Master Project History](docs/MASTER_PROJECT_HISTORY.md). This is the consolidated reference for decisions, historical requirements, repository evidence, known gaps and release priorities.

## Current architecture

- Static website assets served by Cloudflare Workers.
- Worker API in `src/worker.js`.
- Cloudflare D1 relational database.
- Database schema and seed courses in `migrations/0001_initial_schema.sql`.
- Administrator interface at `/admin.html`.
- Online payments are intentionally not integrated yet.

## Main pages

- `index.html`, `services.html`, `training.html`, `about.html`, `case-studies.html`, `contact.html`
- `register.html`, `faq.html`, `privacy.html`, `terms.html`, `refund.html`
- Bangla pages are provided under `/bn/`.
- `404.html` provides the not-found page.

## Cloudflare resources and environment isolation

The production D1 database `consulting-db` is configured in `wrangler.toml` with binding `DB`. The production database ID is configured only in the top-level `d1_databases` binding.

Worker Previews use the separate `consulting-preview-db` database ID under the `previews.d1_databases` binding. Do not point a Preview at the production database.

The Worker uses the static assets binding `ASSETS` and the D1 binding `DB`. The `previews.vars.ENVIRONMENT` value marks Preview requests for diagnostics; it is not a secret.

### One-time Cloudflare Worker Previews setup

This repository is prepared for Cloudflare Worker Previews, but the Cloudflare dashboard still needs the one-time migration for this existing Git-connected Worker:

1. In Cloudflare, open **Workers & Pages → consulting → Settings → Builds**.
2. Find the **Set up Worker Previews** banner and start the setup.
3. Review the Preview configuration. The Preview command must be `npx wrangler preview`.
4. Complete **Switch to Worker Previews** only after confirming that the Preview D1 binding points to `consulting-preview-db`, not the production database.
5. After the switch, configure Preview runtime secrets in **Settings → Variables and Secrets → Previews Base**. Add `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` as encrypted secrets. Re-enter secret values; build-time secrets are not runtime secrets.
6. Re-deploy/update the Preview branch so the new Preview receives its runtime configuration.

Cloudflare documents that the legacy-to-Worker-Previews switch cannot be reversed. Do not switch until the Preview database binding and secret plan have been checked. Production settings remain separate; do not edit or remove Production secrets as part of Preview setup.

Preview secrets cannot be stored in `wrangler.toml` or committed to Git. Cloudflare's Wrangler CLI also supports setting them with `npx wrangler preview base-config secret put SECRET_NAME`, but never put secret values in source files, commit history, issue comments or chat.

## Manual production deployment through GitHub Actions

The workflow at `.github/workflows/deploy-cloudflare.yml` is deliberately manual. It only deploys when it is run from the `main` branch; it does not deploy on every push or pull request.

Before using it:

1. Create a Cloudflare API token for CI/CD. Give it the Workers **Editor** role scoped to the existing `consulting` Worker only, if the Cloudflare account UI offers that resource scope. Do not grant account-wide Admin access. Cloudflare's current guidance: https://developers.cloudflare.com/workers/authorization/workers/ and https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/.
2. In GitHub, open **Settings → Secrets and variables → Actions** for this repository.
3. Add repository secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Paste the token and account ID into GitHub's secret-value fields. Never commit either value to the repository or paste them into chat.
4. Merge the reviewed development pull request into `main` only after the application has passed review and testing.
5. In GitHub, open **Actions → Deploy Cloudflare Worker → Run workflow**. Select `main` and start the workflow. The workflow will deploy the Worker and static assets to the existing `consulting` Worker.

The deployment token is for GitHub Actions deployment only. It is not the application's runtime secrets.

## Worker runtime secrets

After the Worker script has been deployed, configure these three encrypted secrets in Cloudflare under the Worker's **Runtime → Variables and Secrets** settings:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

For Worker Previews, configure the secrets separately under **Previews Base** (or for one specific Preview). Build-time secrets under **Builds → Variables and secrets** are only available during the build and are not available to the Worker at runtime.

Use a unique administrator password and a long random session secret. Do not put these values in GitHub source files or share them in chat. These secrets are required for administrator login.

### Configure Preview secrets through GitHub Actions

The workflow `.github/workflows/configure-preview-secrets.yml` configures both the shared Previews Base and the existing `current-focus-development` Preview. It only runs when manually started from `current-focus-development`; it cannot run from `main`.

In the repository's **Settings → Secrets and variables → Actions**, add these repository secrets:

- `CLOUDFLARE_API_TOKEN` — a Cloudflare API token with permission to manage Worker Preview secrets.
- `CLOUDFLARE_ACCOUNT_ID` — the Cloudflare account ID.
- `PREVIEW_ADMIN_EMAIL` — the administrator email to use in Preview.
- `PREVIEW_ADMIN_PASSWORD` — a unique Preview-only password.
- `PREVIEW_SESSION_SECRET` — a long, randomly generated Preview-only session secret.

Do not reuse Production administrator credentials for Preview. Never place secret values in source code, workflow YAML, commit messages, or chat.

Then open **Actions → Configure Cloudflare Preview runtime secrets → Run workflow** and select `current-focus-development`. Review the run logs for success. The workflow sends secret values to Wrangler through standard input; it does not print them in the workflow commands.

This workflow requires the Cloudflare API token and account ID to be configured as GitHub Actions secrets. It does not change Production Worker secrets or deploy to Production.

## Database migration

The initial D1 migration `0001_initial_schema.sql` was applied to `consulting-db`. Migration `0002_rate_limits.sql` is included in this branch. Confirm the migration status separately for both the production and Preview databases before deploying updated Worker code. Do not apply Preview migrations to the production database or vice versa.

## Current API routes

- `GET /api/health`
- `GET /api/courses`
- `POST /api/registrations`
- `POST /api/inquiries`
- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/summary`
- `GET /api/admin/courses`
- `POST /api/admin/courses`
- `PATCH /api/admin/courses/:id/status`
- `GET /api/admin/registrations`
- `PATCH /api/admin/registrations/:id`
- `PATCH /api/admin/registrations/:id/quote`
- `PATCH /api/admin/registrations/:id/enrollment`
- `GET /api/admin/inquiries`
- `PATCH /api/admin/inquiries/:id`

## Bilingual static-page CMS

The CMS manages approved static website content for all 12 English pages, their 12 Bangla counterparts, and shared header/footer content in a separate Global context. It uses the existing static HTML pages and Worker/D1 architecture.

Editing options:
- **Dashboard editor:** select page and language, inspect or enter a content key, edit the value, and save a draft.
- **On-page editor:** open a page with `?cmsKeys=1`, click a highlighted eligible element, and edit it in the inline panel. The editor shows the content key and saves through the same CMS draft API.

Both paths save drafts only. Public content changes only after an authorized administrator publishes the selected page/language. Draft preview requires an authenticated admin session. The CMS does not replace Courses, Registration, Page Styles, Media Library, custom Pages, chat or other operational modules.

Implementation and operational limits: [Bilingual CMS implementation notes](docs/WEBSITE_CMS_IMPLEMENTATION.md), [CMS Admin UI workflow](docs/CMS_ADMIN_UI_WORKFLOW.md), [CMS API routes](docs/API.md#static-page-cms).

## Payment status

No payment gateway is connected. Registration records use a `not_configured` payment status. Gateway selection, merchant onboarding, payment initiation and server-side transaction verification are a later phase after the website is fully developed and tested.

## Before public launch

- Replace the LinkedIn placeholder with the actual profile URL.
- Confirm biography, exact degree titles, employment history and case-study details.
- Review privacy, terms and refund drafts for the actual business and applicable legal requirements.
- Confirm course titles, schedules, delivery availability and fee amounts.
- Confirm migrations are applied to the intended database only.
- Configure Worker runtime secrets in Production and separately in Previews.
- Run end-to-end tests in English and Bangla, including registration, inquiry intake and administrator actions.

Never publish unconfirmed client names, project outcomes, prices or credentials.

## Developer documentation

- [Master project history and audit baseline](docs/MASTER_PROJECT_HISTORY.md) — consolidated Website 1–4 requirements, decisions, repository findings, risks and prioritized work.
- [Stage 9A CMS schema review](docs/CMS_SCHEMA_REVIEW_STAGE_9A.md) — review findings and required schema revisions.
- [Stage 9A.4 final CMS schema review](docs/CMS_FINAL_SCHEMA_REVIEW_STAGE_9A4.md) — conditional design acceptance, unresolved Preview evidence and migration approval gates.
- [CMS Admin UI and workflow specification](docs/CMS_ADMIN_UI_WORKFLOW.md) — original Stage 8 requirements, implementation mapping, and acceptance tests.
- [Master ChatGPT project context](docs/CHATGPT_PROJECT_CONTEXT.md) — current project handover context and development/release rules.
- [Development handover prompt](docs/DEVELOPMENT_HANDOVER_PROMPT.md) — reusable instructions for continuing work in a new ChatGPT conversation.

The maintained technical documentation is in [`docs/`](docs/):

- [Architecture](docs/ARCHITECTURE.md) — application components, request flow and security boundaries.
- [Development guide](docs/DEVELOPMENT.md) — repository structure, local setup and development workflow.
- [Database reference](docs/DATABASE.md) — D1 environments, migration history and table responsibilities.
- [API reference](docs/API.md) — public and administrator route inventory.
- [Configuration and secrets](docs/CONFIGURATION.md) — bindings, runtime secrets and environment isolation.
- [Deployment guide](docs/DEPLOYMENT.md) — Preview validation and Production release controls.
- [Version control and release policy](docs/VERSION_CONTROL_RELEASE.md) — branch rules, pull requests, semantic versioning, approvals, release gates and rollback.
- [Testing and QA](docs/TESTING.md) — automated checks and manual test cases.
- [Maintenance runbook](docs/MAINTENANCE.md) — troubleshooting, data protection and incident response.
- [Changelog](CHANGELOG.md) — significant development and maintenance history.

**Maintenance requirement:** Update the relevant documentation and changelog in the same development change whenever code, APIs, database schema, configuration, security behavior, testing or deployment procedures change. Documentation must describe verified implementation; unresolved details must be marked as pending verification.


## Project control documents

Use these documents as the operating record for engineering, testing and release decisions:

- [Project Master Status](docs/PROJECT_MASTER_STATUS.md) — current implementation status, blockers and next priorities.
- [Next Chat Handover](NEXT_CHAT_HANDOVER.md) — continuation context, immediate actions and operating boundaries.
- [Development Strategy and WBS](DEVELOPMENT_STRATEGY_WBS.md) — workstreams, dependencies and release gates.
- [Test Report](docs/TEST_REPORT.md) — test runs, acceptance evidence and untested workflows.
- [Security Baseline](docs/SECURITY_BASELINE.md) — security controls, verification requirements and release blockers.
- [Master Project History](docs/MASTER_PROJECT_HISTORY.md) — decisions and historical audit trail.
- [Deployment Checklist](DEPLOYMENT-CHECKLIST.md) — development, Preview and release checks.

Update the six project-control documents (Project Master Status, Next Chat Handover, README, Development Strategy WBS, Test Report and Security Baseline) after meaningful engineering milestones. Record evidence, limitations and approval boundaries; do not mark work complete without the corresponding test or deployment evidence.


## 2026-11-29 development checkpoint

The last-active-Admin SQLite test now includes competing PATCH-demotion and DELETE-disable transactions across separate database connections. It is wired into the existing development validation workflow. See `docs/TEST_REPORT.md` and `docs/PROJECT_MASTER_STATUS.md` for CI evidence and limitations. SQLite validation does not replace Cloudflare D1 or Preview runtime acceptance.


## 2026-11-29 development checkpoint

The latest development validation [#46225452389](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46225452389) passed all 22 steps for commit `31303544a89a517294cf77b536284456faa77cee`. This includes Admin API integration, last-active-Admin concurrent SQLite transaction coverage, MFA source/crypto and challenge transaction tests, CMS/Page Builder atomicity, and business workflow checks. This is development CI evidence only. MFA migration 0020 remains subject to a fresh read-only Preview D1 audit and explicit approval before application; Preview runtime acceptance and Production release remain incomplete. No deployment or remote D1 change occurred in this checkpoint.

## 2026-11-29 — Read-only Preview Admin account diagnostic

- Read-only diagnostic workflow [#46230014945](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014945) passed on `current-focus-development` at commit `23cf559986261e5492c78f4137150ac1cd0446e4`.
- The workflow verified the dedicated Preview D1 identity (Production D1 excluded), found no pending migrations, and confirmed the `admin_users`, `audit_logs` and `rate_limits` tables exist.
- The aggregate Admin account count is **1**. The diagnostic did not read or disclose account identifiers or personal data, and performed zero database writes. It cannot determine whether that account is designated for testing; do not treat its existence as proof of a dedicated test Admin.
- The push-triggered Preview deployment workflow [#46230014931](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46230014931) was **skipped**. No deployment occurred from this diagnostic commit.
- Authenticated Preview acceptance remains blocked pending a safe, verified test-account path. Next: inspect existing account/bootstrap design and implement a secure owner-controlled Preview-only onboarding path if needed; obtain explicit approval before creating or modifying any Admin account. Then run authenticated MFA enrollment/login, challenge expiry and replay (sequential/concurrent), recovery-code single-use, MFA reset/session revocation, role-boundary and CMS/Page Builder acceptance.
- No Production operation, secret rotation, `main` update or PR merge occurred.

## Preview Admin acceptance status — 2026-11-29

The owner reports that the existing Preview Admin account can be used successfully. A second Admin account is not required. This confirms access only; it does not replace live acceptance of MFA challenge expiry/replay, recovery-code single-use, session revocation, limited-user RBAC, CMS or Page Builder. Production remains unchanged and unreleased.

Preview Admin status: the owner confirms the existing account is usable and the dashboard displays MFA as enabled. This is not a substitute for security lifecycle acceptance; challenge expiry/replay, recovery-code single-use, session revocation, RBAC and authenticated CMS/Page Builder checks remain open.

## Latest Preview authentication checkpoint — 2026-11-29

The owner has successfully signed out and signed back in to the Preview Admin using the existing account. Password authentication and the MFA challenge both succeeded, and the Admin dashboard opened after a fresh authenticator code was accepted. This is owner-confirmed Preview login acceptance; it is not a complete security certification. Replay, recovery-code, reset/revocation, RBAC and broader application acceptance remain tracked in the project status and test report.

## 2026-11-29 — RBAC integration coverage update

The authenticated Worker API test suite now includes Page Builder and Media Library allow/deny scenarios in addition to existing course, registration, inquiry, chat, CMS and account-management tests. Development CI [#46231129170](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46231129170) passed all 22 steps. These tests use mocked D1 and are not live Preview authorization acceptance. See `docs/TEST_REPORT.md` and `docs/SECURITY_BASELINE.md`.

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
## 2026-11-29 — Page Builder actual Worker and local D1 integration

Added `scripts/test-page-builder-d1.mjs` and the isolated `wrangler.test.toml` configuration. The suite runs actual `src/worker.js` Page Builder handlers through Wrangler against disposable local D1, applying the repository migration chain and querying the database to verify persistence and rollback. It covers create/save/publish/delete, CMS and version cleanup, injected D1 failures, duplicate and missing slugs, immutable language, and concurrent requests. The current contract accepts both concurrent edits and retains one complete committed update; Page Builder does not use a revision token, so the test does not expect a conflict response or select which editor wins.

The workflow installs Wrangler 4.169.0 into the runner temp directory and runs the local D1 suite. Development validation [#46239504088](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46239504088) passed for implementation commit `9b2ebf921b274a6ae98b451d6babe1c05bea3890`. Each run uses `--local`, a test-only database binding, and a unique temporary persistence directory that is removed during cleanup. This evidence is local Worker/D1 runtime coverage only; it does not establish Preview acceptance.

## 2026-11-29 — Page Builder local Worker/D1 integration suite

Added an isolated Wrangler local D1 test path for the actual Worker handlers. It applies the repository migrations, creates only a test-only MFA-enabled account in the disposable local database, and asserts page/CMS/version/audit state directly through Wrangler D1 queries after requests. The scenarios cover create/save/publish/delete, injected create/delete rollback, concurrent updates according to the current no-revision-token contract, duplicate slugs, missing pages, and language immutability. The test uses no remote flags, clears Cloudflare API token/account ID from child processes, and cleans the uniquely named temp state directory. Local results do not imply Preview or Production acceptance.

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

## 2026-11-30 — Synchronization and acceptance preparation

The local development checkout is clean on `current-focus-development` at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`, eight commits ahead of the last verified GitHub tip `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. The local merge commit `7ef7f4600942836c20215398fbc8e79a1498b946` retains the previous local head and remote tip as its two parents. Local actual Worker/D1 MFA and Page Builder suites and documented regressions passed; this is not CI or deployed Preview acceptance. Cloudflare Workers Builds showed no Git repository connected. Push-related Preview deployment remains marker-gated; see `docs/DEPLOYMENT.md`. No deployment or Preview mutation occurred.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.


## 2026-12-24 — Development branch naming correction

- The canonical development branch remains `current-focus-development`, as requested. Do not use or create a separate `development` branch.
- The branch-workflow documentation and validation workflow are maintained on `current-focus-development`.
- The temporary `development` branch created during this activity is not part of the intended workflow and is scheduled for deletion. Its tip is a separate documentation-only commit; the intended branch history and changes are preserved on `current-focus-development`.
- No `main` update, PR merge, Preview/Production deployment, D1 migration, database write, or secret change occurred.
