# Cloudflare Preview deployment

## Dedicated configuration

The development branch uses `wrangler.preview.toml` for Preview deployments. It pins:

- Worker name: `current-focus-development`
- D1 database: `consulting-preview-db`
- D1 database ID: `e0317397-77cb-4f36-9d19-2594ff75b0c2`
- Runtime marker: `ENVIRONMENT=preview`
- Worker entry point: `src/worker.js`

The configuration does not contain the Production D1 binding or Production Worker name. Do not replace this file with the root `wrangler.toml` for Preview deployment.

## Guarded workflow

`.github/workflows/deploy-cloudflare-preview.yml` is restricted to `current-focus-development`. It can be started by a push whose commit message contains the exact marker `[deploy-preview]`, or by `workflow_dispatch` when that workflow is available in the Actions UI. Ordinary pushes do not deploy. The workflow:

1. Requires the GitHub Actions secrets `CLOUDFLARE_WORKERS_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; it does not print their values.
2. Confirms the configured Worker name, Preview D1 name/ID, Preview environment marker and entry point.
3. Verifies the Cloudflare API token is active and Cloudflare resolves the exact Preview D1 ID/name.
4. Runs the development source validation checks.
5. Deploys using `wrangler.preview.toml`, not the Production configuration.

The workflow has a hard branch guard, a branch-scoped push trigger, a job-level trigger condition, and a dedicated concurrency group. A normal push starts the workflow but skips its deployment job; a push whose commit message contains `[deploy-preview]` or an explicit `workflow_dispatch` can proceed. When the Worker does not yet exist, the workflow runs an initial Preview-only bootstrap deployment after source checks and before Worker secret metadata checks. It then provisions only absent Preview secrets without rotating existing values and runs the final Preview deployment. D1 identity checks use the separate D1-read credential; Wrangler deployment and Worker secret operations use the dedicated deployment credential. Both deployments use only `wrangler.preview.toml`. The existing `.github/workflows/deploy-cloudflare.yml` remains Production-only and must not be used for Preview.

## Required secrets

The deployment workflow requires these GitHub Actions secrets:

- `CLOUDFLARE_WORKERS_API_TOKEN`: dedicated Cloudflare token with the minimum permissions required to deploy the Worker and static assets and read/verify the Preview D1 target.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account identifier.

Application secrets (Admin credentials/session secret and Cloudinary credentials) must already be configured on the named Preview Worker through the approved Preview secret process. Never place secret values in this file, source code, workflow output or chat. A successful deployment does not prove every application secret is present or every runtime feature works.

## Release boundary and acceptance

- Applying D1 migrations and deploying the Worker are separate operations.
- Preview deployment does not authorize Production deployment, Production D1 changes, merging the development branch, or changing `main`.
- After deployment, verify the deployment URL and commit in Cloudflare/GitHub, then perform the manual Preview QA checklist in `docs/TESTING.md`.
- CI/source validation is not browser acceptance. Do not mark login, uploads, media inventory, CMS, registration or other runtime tests as passed without direct evidence.

## GitHub Actions workflow visibility and dispatch status

The Preview deployment workflow exists on `current-focus-development`, not on the repository default branch `main`. GitHub's Actions UI generally requires a `workflow_dispatch` workflow to exist on the default branch before it can be manually started from the UI. Do not copy this workflow to `main` merely to expose the manual-dispatch button.

The workflow also has a branch-scoped `push` trigger. A push to `current-focus-development` starts the workflow, but the deployment job proceeds only when the pushed commit message contains the exact marker `[deploy-preview]`. A normal push runs no deployment job. This marker route does not require changing `main`.

The current workflow source enforces all of the following before final deployment:
- The ref must be `refs/heads/current-focus-development`.
- The event must be `workflow_dispatch` or a push containing `[deploy-preview]`.
- The dedicated Preview Worker name, Preview D1 name/ID, and `ENVIRONMENT=preview` marker must match the pinned values.
- The D1 identity lookup uses `CLOUDFLARE_API_TOKEN`; Wrangler deployment and Worker secret operations use `CLOUDFLARE_WORKERS_API_TOKEN`.
- Source, CMS revision, MFA and challenge tests run before the final deployment.
- Preview MFA/session secrets are created only if absent; existing values are not rotated.

### Read-only Preview migration audit

Start the audit from GitHub Actions:
1. Open **Actions**.
2. Select **Audit Cloudflare Preview D1 migrations (read-only)**.
3. Select **Run workflow**.
4. Select branch `current-focus-development`.
5. Start the workflow and inspect the complete log.

The audit verifies the Cloudflare token, exact Preview D1 identity and remote migration ledger using `wrangler d1 migrations list --remote`. It contains no migration-apply command and does not write application data. If the workflow cannot be manually dispatched from the UI, do not alter `main` to work around that limitation; use only an already-approved, branch-scoped trigger or request the necessary owner action.

### Separate migration and deployment gates

- Applying D1 migrations and deploying the Worker are separate operations and require separate authorization.
- Verify the exact pending migration list, database identity and recovery plan before any migration approval.
- Preview deployment does not authorize Production deployment, Production D1 changes, merging the development branch, or changing `main`.
- Never use the Production deployment workflow for Preview.
- No workflow trigger, marker commit or successful deployment command alone constitutes full runtime acceptance.

Reference: [GitHub Docs — Manually running a workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).

## Deployment status — verified 2026-11-29

The latest recorded owner-approved Preview deployment is GitHub Actions run [#46229080518](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229080518) on `current-focus-development`. The deployment used `wrangler.preview.toml`, the dedicated Preview Worker `current-focus-development`, and Preview D1 `consulting-preview-db` (ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`). The Preview-only MFA encryption and session-signing secrets were retained without rotation.

Public HTTP and responsive browser smoke evidence is recorded in [run #46229130084](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46229130084): four public pages were checked, the unauthenticated Admin API was rejected, protected source/configuration paths returned 404, quotation-response privacy headers passed, and the four pages passed 390px/1440px browser smoke. This is limited public-surface acceptance, not authenticated workflow acceptance.

Preview D1 migration `0020_admin_mfa_challenge_state.sql` was applied and verified by [run #46228901492](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46228901492). Remaining Preview acceptance includes authenticated MFA lifecycle/replay/recovery tests, limited-role RBAC and data-isolation tests, Page Builder browser workflows, and media/business workflow tests. Production has not been released.

## 2026-11-23 — Preview migration audit Run #5 result

Read-only audit [Run #5](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45155468446) completed successfully on `current-focus-development`. Its `List remote Preview migration history (read-only)` step ran Wrangler 4.160.1 against `PREVIEW_DB` and listed `0018_cms_content_revision.sql` and `0019_admin_mfa.sql` under **Migrations to be applied**. The preceding workflow step is designed to verify the dedicated Preview D1 ID `e0317397-77cb-4f36-9d19-2594ff75b0c2`; the workflow also excludes the known Production D1 ID.

**Current gate:** Both migrations are pending. Run #5 did not apply either migration. Applying migrations requires explicit approval. Migration 0018 must be applied and verified before deploying Worker code that reads or writes `cms_content.revision`. Migration 0019 requires a separately configured Preview-only `MFA_ENCRYPTION_KEY`; never expose its value. Preview Worker deployment requires separate explicit approval and is not authorized by this successful read-only audit. Do not modify `main` to expose the deployment workflow without separate approval.


## 2026-11-24 — Preview D1 migrations applied and verified

The authorized Preview migration workflow [Run #11](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/4516057616) completed successfully. Job `migrate-preview` verified the dedicated remote Preview D1 ID `e0317397-77cb-4f36-9d19-2594ff75b0c2` before migration activity. The pre-apply migration list contained `0018_cms_content_revision.sql` and `0019_admin_mfa.sql`. Wrangler reported both migrations with successful status after execution. The final remote migration-list step returned **No migrations to apply!** The job steps `Apply pending migrations to Preview D1 only` and `Verify Preview migration state` both completed successfully.

This is direct GitHub Actions execution evidence for the Preview D1 migration ledger. It confirms the two migrations were applied to the dedicated Preview database. It does not establish that a Worker containing the corresponding source code has been deployed or that runtime/browser acceptance has passed. Production and `main` were not targeted by this workflow.


## MFA key preflight in the guarded deployment workflow

The development-only `.github/workflows/deploy-cloudflare-preview.yml` now checks the Preview Worker's secret-name metadata before deployment. If `MFA_ENCRYPTION_KEY` is absent, the workflow generates a cryptographically random 32-byte value, encodes it as base64url, and pipes it directly to `wrangler secret put` for Worker `current-focus-development`. It never writes the value to repository files or logs. If the secret already exists, it is not rotated, because rotating an AES-GCM key would make existing encrypted TOTP seeds unreadable. The workflow also runs the CMS revision source/SQLite tests and Admin MFA cryptographic/source-contract tests before deployment.

**Dispatch limitation:** This workflow file currently exists only on `current-focus-development`, not the repository default branch `main`. GitHub Actions UI dispatch generally requires the workflow file to exist on the default branch. Do not copy it to `main` without a separately approved, reviewed change. Therefore secret provisioning and deployment have not been executed by this source change.


## Preview deployment trigger gate — 2026-11-24

The guarded Preview deployment workflow now supports a branch-scoped `push` trigger on `current-focus-development` in addition to manual `workflow_dispatch`. The job runs only when the pushed commit message contains the exact marker `[deploy-preview]` or when the event is a manual workflow dispatch. Ordinary pushes to the development branch skip the deployment job. This avoids modifying `main` merely to expose the workflow in the Actions UI, while retaining an explicit deployment gate. The trigger itself does not authorize or execute deployment. No marker commit has been created and no deployment has been run.


## 2026-11-24 — Preview deployment Run #7 preflight failure and diagnostic hardening

The authorized isolated Preview deployment attempt [Run #7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45319057699) started on commit `e93021fa412d1dcf7dcf7c9b23535b8a7808fc15` and failed in the isolated Preview D1 identity preflight. GitHub Actions confirmed both required Cloudflare credential secrets were present, and the Cloudflare token verification step accepted the token as active. The D1 detail response did not satisfy the expected Preview database name/ID check. The workflow stopped before Preview secret provisioning, application tests, or Worker deployment. No deployment is confirmed.

The deployment preflight was hardened on `current-focus-development` to emit sanitized diagnostic fields on identity mismatch: HTTP status, API success flag, Cloudflare error codes/messages, returned database name/ID, and result field names. It does not print the token, account ID, or secret values. The exact Preview ID and name checks remain mandatory; deployment remains fail-closed. The next marker-triggered run must be inspected before any deployment can be considered successful.


## 2026-11-24 — Credential separation correction

Preview deployment Run #10 confirmed the D1 detail request returned HTTP 401 with Cloudflare error code 10000 (Authentication error), while the deployment token verification succeeded. Inspection of the successful Preview migration workflow showed that D1 identity lookup uses the GitHub Actions secret `CLOUDFLARE_API_TOKEN`, whereas the deployment workflow had incorrectly supplied `CLOUDFLARE_WORKERS_API_TOKEN` to that lookup. The deployment workflow now uses `CLOUDFLARE_API_TOKEN` only for the D1 identity preflight and retains `CLOUDFLARE_WORKERS_API_TOKEN` for Wrangler Worker deployment and secret operations. The exact Preview database ID/name guard remains unchanged. No credentials or values are recorded here.


## 2026-11-24 — First-time Worker bootstrap ordering

The Preview D1 identity preflight passed on deployment Run #13, confirming the dedicated Preview database name and ID. The next step failed because Cloudflare reported that Worker `current-focus-development` did not yet exist; Wrangler cannot list or set Worker secrets before the first deployment creates the Worker. The workflow now runs source and contract tests, performs an initial isolated Preview Worker bootstrap deployment, provisions `MFA_ENCRYPTION_KEY` only after the Worker exists (without rotating an existing key), and then performs the final Preview deployment. Both deployments use only `wrangler.preview.toml` and the dedicated Worker name. The workflow remains restricted to `current-focus-development`; Production and `main` are excluded.


## 2026-11-24 — Isolated Preview Worker deployed

The authorized Preview deployment [Run #16](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45319857793) completed successfully on commit `dd58978d36e1014c3bd99772fe681521d4aa3458`. The workflow passed credential checks, exact Preview D1 identity verification, source validation, CMS revision contract/SQLite tests, and Admin MFA tests. It bootstrapped Worker `current-focus-development`, created and stored a Preview-only `MFA_ENCRYPTION_KEY` because the Worker did not previously exist, then successfully deployed the final Worker bundle and assets.

Deployment evidence from Wrangler:
- Preview URL: https://current-focus-development.sohelrahman118.workers.dev
- Worker version: `bd3a71ff-a09c-46f1-897c-8b9a07a6d214`
- Worker binding: `DB` → `consulting-preview-db`
- Environment: `preview`
- Assets binding: `ASSETS`
- Wrangler: `4.160.1`

This confirms the Cloudflare Preview deployment operation, not browser/runtime acceptance. Automated source/contract tests passed; the public Worker URL could not be fetched through the available external page inspection path in this session. Continue with Preview runtime smoke checks and browser QA before treating the environment as accepted. Production and `main` were not modified.


## 2026-11-24 — Runtime acceptance gate started

The Preview Worker deployment is confirmed by Actions Run #16. A new guarded HTTP smoke workflow, `.github/workflows/preview-runtime-smoke.yml`, now targets the deployed URL `https://current-focus-development.sohelrahman118.workers.dev`. It checks the English and Bangla homepages, Admin and quotation-response static pages, unauthenticated Admin API rejection, denial of direct source/migration/config access, and quotation-response privacy headers. The workflow is marker-gated with `[preview-smoke]` and is separate from deployment; it cannot deploy or change D1. Browser interaction and the wider functional QA matrix remain separate acceptance gates.


## 2026-11-24 — Initial runtime smoke result

Preview runtime smoke [Run #5](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320166771) confirmed the four static-page HTTP 200 responses, unauthenticated Admin API HTTP 401, and HTTP 404 protection for Worker source, migration SQL and Wrangler configuration paths. The run stopped at the quotation-response privacy-header assertion. The smoke workflow now parses the final response header block and emits only the relevant privacy-header names/values to aid diagnosis. No application data was changed by the smoke test. The privacy-header check remains unaccepted pending a passing rerun.


## 2026-11-24 — Quotation-response privacy routing fix

The second runtime smoke execution showed that `/quote-response.html` was served directly by the static-assets layer, bypassing the Worker wrapper that sets `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex, nofollow, noarchive`. The Preview `run_worker_first` asset route list did not include this exact path. `wrangler.preview.toml` now includes `/quote-response.html` in `run_worker_first`, ensuring the Worker applies the intended privacy headers before returning the asset. This Preview-only routing change requires deployment and a passing HTTP smoke rerun; it is not yet accepted.


## 2026-11-24 — Preview privacy routing correction deployed

The isolated Preview deployment [Run #34](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320348541) completed successfully on commit `55585c4fa3f6927df14776eac508c2eed6efd290`. Worker version: `8f6489b1-7ef9-4423-a01a-6bdf63a48755`. The Preview configuration now routes `/quote-response.html` through Worker middleware. The deployment's source, CMS revision/SQLite and Admin MFA checks passed. The HTTP smoke rerun must still confirm the three response headers before this security check is accepted.


## 2026-11-24 — Preview HTTP smoke acceptance passed

Guarded runtime smoke [Run #20](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320457740) passed against the deployed Preview origin. It confirmed HTTP 200 for the English homepage, Admin page, Bangla homepage and quotation-response page; HTTP 401 for unauthenticated Admin summary; HTTP 404 for Worker source, migration SQL and Wrangler configuration paths; and all three quotation-response privacy headers (`Cache-Control: no-store, max-age=0`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow, noarchive`). The quotation-response route is now explicitly Worker-first in `wrangler.preview.toml`. These results accept only the listed HTTP checks; browser and end-to-end functional acceptance remain pending.


## 2026-11-24 — Responsive Chromium smoke added

The guarded Preview runtime smoke workflow now runs `scripts/test-preview-browser.py` with Playwright/Chromium at 390px and 1440px widths for the English homepage, Bangla homepage, Admin page and quotation-response page. It checks page load status, title/body presence, uncaught browser exceptions and horizontal overflow. It does not authenticate to Admin or mutate application data. Browser smoke results are pending the next `[preview-smoke]` workflow execution.


## 2026-11-24 — Browser smoke runner compatibility

The first Playwright browser-smoke attempt passed the HTTP checks but failed during browser installation because the default `ubuntu-latest` runner resolved to Ubuntu 26.04, unsupported by pinned Playwright 1.55.0. The smoke job is now pinned to `ubuntu-24.04`. No Preview application or database change was made for this runner-only correction. Responsive browser test results remain pending.


## 2026-11-24 — Browser smoke checkout correction

Chromium installation succeeded on the Ubuntu 24.04 runner, but the browser test script could not be opened because the smoke workflow lacked a repository checkout step. Added `actions/checkout@v4` before test execution. No application deployment or D1 mutation was involved. Responsive browser acceptance remains pending.


## 2026-11-24 — Responsive browser smoke accepted; Admin UI checks expanded

Preview runtime smoke [Run #39](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45320815398) passed at 390px and 1440px for the English homepage, Bangla homepage, Admin and quotation-response pages. All eight page/viewport combinations loaded with a title and body content, no uncaught page errors and no horizontal overflow. HTTP/API/path/privacy checks also passed in the same run.

The browser script now adds unauthenticated Admin UI assertions: login panel visible; email/password fields present; dashboard and MFA enrollment/verification/recovery panels hidden before authentication; bilingual MFA guidance present. This is read-only UI inspection and does not submit credentials. The next guarded smoke run will execute these new assertions. Authenticated MFA and RBAC acceptance still require a separately authorized test Admin account.


## 2026-11-24 — Admin MFA browser assertion correction

Preview smoke [Run #44](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45321214679) confirmed HTTP/API/path/privacy checks and all responsive page-load/layout checks, but the new bilingual MFA-copy assertions failed at both viewports. The failure was in test visibility semantics: MFA enrollment and recovery panels are hidden before authentication, so their text is absent from visible body text despite being present in the DOM. Updated the browser test to read the hidden panels' DOM text directly and check English/Bangla copy. Test-only correction committed as 72d5c51a2b038445943a5b32ea442ed0d1eb4eaa; smoke rerun pending. No Preview deployment or D1 mutation was performed.


## 2026-11-24 — Admin unauthenticated/MFA browser smoke passed

Preview runtime smoke [Run #45](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/45322065022) passed after correcting the hidden-panel text assertion. HTTP/API/path/privacy checks passed. Chromium passed the English homepage, Bangla homepage, Admin page and quotation-response page at 390px and 1440px. Admin entry-state checks confirmed visible login controls, hidden unauthenticated dashboard/MFA panels and bilingual enrollment/recovery copy in the DOM. No credentials were submitted, no authenticated workflow was exercised, and no Worker deployment or D1 mutation occurred.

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

## 2026-12-24 — SC-DEV-002 Preview build reconciliation

Development SHA `48bd4abd7817e03c57bacc3de5414da07471a911` has a successful Cloudflare Workers & Pages status check named `Workers Builds: consulting`. Its details identify a branch Preview build for `current-focus-development` under Worker `consulting`. This is distinct from `.github/workflows/deploy-cloudflare-preview.yml`, which uses `wrangler.preview.toml` and targets the separate Worker `current-focus-development`. The dedicated GitHub Actions deployment [#680](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451541) and runtime smoke [#662](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451707) were skipped. Do not treat the Cloudflare branch build as proof of the separate Worker deployment or authenticated runtime acceptance.

Before authenticated tests, verify which Preview URL/Worker is canonical, capture its exact deployed version/source SHA, and run a fresh read-only Preview D1 migration audit. No deployment, D1 migration, database write, or secret operation was performed for this checkpoint.


## SC-DEV-002 verification closeout — 2026-12-24

- Development head `1fa41fce760c25e17dff24e0876d141cfbdc1b0b` passed development validation [#2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049); all 30 job steps succeeded, including actual Worker/local-D1 MFA and Page Builder integration suites.
- Read-only Preview D1 audit [#7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) verified `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2` and reported `No migrations to apply!`. No migration or application-data write occurred.
- Cloudflare Workers & Pages branch Preview build succeeded for the same SHA: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deploy [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- This audit result supersedes the earlier note that a fresh read-only migration audit was still required. It does not prove the exact live runtime version or authenticated Preview acceptance.
- Remaining release blockers: exact live Preview runtime version/source verification; authenticated MFA lifecycle, RBAC/data isolation, CMS/Page Builder, media, session and browser acceptance; branch protection and Production Environment reviewer configuration; PR #1 divergence/conflict resolution.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
