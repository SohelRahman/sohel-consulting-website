# Development Guide

## Repository

- Repository: `SohelRahman/sohel-consulting-website`
- Active development branch: `current-focus-development`
- Production branch: `main`
- Worker entry point: `src/worker.js`
- Shared browser code: `assets/site.js`
- Shared styles: `assets/site.css`
- Database migrations: `migrations/`

## Page structure

English pages are at the repository root. Bangla equivalents are under `bn/`. The administrator interface is `admin.html`. The site also contains shared assets, migration scripts, validation scripts and GitHub Actions workflows.

## Local development

The project uses Cloudflare Wrangler 4. A local Node.js 22 environment is used by the CI workflow.

1. Clone the repository and check out `current-focus-development`.
2. Install/use a supported Node.js 22 runtime.
3. Review `wrangler.toml` before running any command that accesses Cloudflare resources.
4. Confirm the configured D1 target is the intended development/Preview database.
5. Configure local secrets using Wrangler's local secret mechanism; never commit them.
6. Run the validation commands below before committing.

Do not run migration or deployment commands against Production while developing.

## Validation commands

The MFA challenge SQLite model can be run with `python3 scripts/test-admin-mfa-challenge.py`. On Windows, the Python Store aliases may be inaccessible even when a supported Python runtime is installed; invoke that runtime's `python.exe` directly. The 2026-11-29 local preflight used Python 3.13.17. This script is a SQLite model only and is not a Worker/D1 integration test.

The Page Builder actual Worker/local-D1 runner is `node scripts/test-page-builder-d1.mjs`; it requires Wrangler. It uses `wrangler.test.toml`, a temporary local D1 persistence directory, clears Cloudflare API token/account environment values for child processes, and reports cleanup.

The MFA actual Worker/local-D1 runner is `node scripts/test-admin-mfa-d1.mjs`; it uses `wrangler.mfa-test.toml`, applies the repository migration chain to a unique `.mfa-local-d1-*` directory, starts `src/worker.js` in Wrangler `--local` mode, clears Cloudflare credential environment values in child processes, and removes the isolated state and synthetic fixtures at exit. Fixtures use `example.invalid` identities and test-only factors. The runner expects Wrangler 4.169.0 (the CI-pinned version); set `WRANGLER_BIN` to its executable path if it is not on PATH. On Windows, the direct Wrangler JavaScript entry can be used with a supported Node 22 runtime. Never point test configuration at remote resources, and do not substitute Preview or Production if the local CLI is unavailable.

Run both local Worker/D1 suites as follows:

```sh
node scripts/test-page-builder-d1.mjs
node scripts/test-admin-mfa-d1.mjs
```

The concurrent MFA route contract allows an early HTTP 401 replay rejection or an HTTP 409 conditional-batch loser; only one challenge/factor consumption may succeed. The tested reset requires a full authenticated session, password and fresh factor. These are source-implementation contracts; local results do not imply Preview acceptance.

The current GitHub Actions workflow also runs authenticated handler tests, source-contract tests, SQLite tests, and both actual Worker/local D1 integration suites. The core syntax/site checks are:

```sh
node --input-type=module --check < src/worker.js
node --check assets/site.js
node scripts/validate-site.mjs
```

These checks cover JavaScript syntax and the repository's HTML/local-link/inline-script validation. They do not replace browser-based functional, responsive, accessibility or performance testing.

## Change workflow

1. Work only on `current-focus-development`.
2. Inspect existing implementation before editing.
3. Keep changes focused and avoid unrelated refactoring.
4. Update the relevant documentation in the same change.
5. Add or update automated tests when behavior changes.
6. Run all available validation.
7. Record known limitations and manual QA still required.
8. Review the diff and CI result before considering the change ready.

## Coding conventions

- Keep browser code compatible with the site's current vanilla JavaScript approach unless a deliberate architecture change is approved.
- Keep Worker API validation on the server; never rely only on browser-side validation.
- Use parameterized D1 statements.
- Keep English and Bangla user-facing experiences aligned.
- Do not expose internal files such as `src/`, `migrations/` or Wrangler configuration through public routes.
- Do not add paid external services or APIs without approval.

## Documentation rule

Every engineering transaction must review and update `README.md`, `docs/PROJECT_MASTER_STATUS.md`, `NEXT_CHAT_HANDOVER.md`, `DEVELOPMENT_STRATEGY_WBS.md`, `docs/TEST_REPORT.md`, and `docs/SECURITY_BASELINE.md`. Update affected technical documents, including this guide, `docs/ARCHITECTURE.md`, and `docs/MASTER_PROJECT_HISTORY.md`. Record changed components, exact tests and outcomes, CI URLs and commit SHAs when available, limitations, risks, and separate local, Preview, and Production evidence. Preserve dated historical checkpoints but mark superseded status clearly.


### CMS and Page Builder implementation status

The bilingual static-page CMS, custom Page Builder, page styles and their current Worker routes are implemented in the development branch. Treat the route handlers and migrations as the source of implementation truth; older planning documents may describe earlier proposed stages. Review `docs/WEBSITE_CMS_IMPLEMENTATION.md`, `docs/ARCHITECTURE.md`, and `docs/PROJECT_MASTER_STATUS.md` for current scope and evidence.

Run the Page Builder integration suite with Wrangler 4.169.0 available as `wrangler` (or set `WRANGLER_BIN`):

```sh
node scripts/test-page-builder-d1.mjs
```

It uses `wrangler.test.toml`, applies repository migrations to a fresh local D1 database, exercises actual Worker handlers, and removes the per-run temporary state. Do not replace this runtime suite with the existing mock or SQLite-model tests. The test runs with explicit `--local` flags and makes no Preview/Production calls. Local results are not Preview acceptance. Page Builder concurrent edits currently have no revision-token conflict response; both can succeed, with the last D1 batch to commit retained.

Preview and Production remain separate environments. Do not run migrations or deployment commands against either as part of local development; any remote operation follows its own authorization and target-verification requirements.


## Preview MFA/RBAC acceptance

Automated MFA cryptographic/source checks, SQLite transaction models and mocked-D1 Admin API tests are not live Preview acceptance. Use [the Preview MFA/RBAC acceptance plan](PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md) for target verification, approvals, fixture handling, redaction, test order and cleanup. Do not mutate Preview or dispatch deployment/migration workflows without explicit target-specific approval; Production is excluded.
