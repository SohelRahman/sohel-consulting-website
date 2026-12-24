# Deployment Guide

Read the [Version Control and Release Management Policy](VERSION_CONTROL_RELEASE.md) before preparing a release. It defines branch protection, PR approvals, version tags, Production release gates and rollback records.

## Environment policy

- Development branch: `current-focus-development` (canonical)
- Production branch: `main`
- Worker: `consulting`
- Preview uses its dedicated D1 database.
- Production uses `consulting-db`.

Development and acceptance testing must happen in Preview. Production changes require explicit approval.

## Development validation

The GitHub Actions workflow `.github/workflows/validate-development.yml` runs on pushes to the development branch and qualifying pull requests targeting `main`. It checks Worker JavaScript syntax, shared browser JavaScript syntax and site HTML/local links/inline scripts.

A passing workflow is not proof of full browser QA.

Before Preview deployment, apply D1 migrations using the manually triggered workflow `.github/workflows/migrate-preview-d1.yml` from `current-focus-development`. Confirm that the workflow verifies the dedicated Preview database ID, generates a temporary config containing only that database, and completes its post-migration listing. The workflow requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub Actions secrets. It must not be run from `main`.

## Preview setup and verification

1. Confirm Cloudflare Worker Previews are enabled for the Worker.
2. Confirm Preview D1 binding uses the dedicated Preview database ID in `wrangler.toml`.
3. Configure Preview runtime secrets separately from Production.
4. Confirm Preview migrations are applied.
5. Deploy/update the development Preview using the configured Cloudflare workflow.
6. Open the Preview URL and test public pages, forms, chat, consent, administrator flows and media integration.
7. Record failures and unresolved checks.

The repository includes a manually triggered Preview secrets workflow. Review its YAML and required GitHub secrets before running it. It is intended to configure Preview, not Production.

## Production deployment (approval required)

The Production deployment job references the GitHub Environment named `production`. An authorized repository administrator must create/configure this environment in **Settings → Environments** and add required reviewers and any deployment restrictions. Without those environment protection rules, the environment reference alone does not enforce a human approval gate.

The workflow `.github/workflows/deploy-cloudflare.yml` is manually triggered and contains a branch guard requiring `main`. It deploys the Worker and static assets using Wrangler.

Before a Production release:
- Development changes must be reviewed and accepted.
- The pull request must be reviewed and merged by an authorized person.
- Production D1 migration state and backups must be checked.
- Production runtime secrets and Cloudflare settings must be verified.
- Business content, policies, analytics and payment status must be approved.
- The release plan and rollback approach must be approved.

Do not merge a pull request, trigger Production deployment or modify Production resources without explicit user approval.

## Rollback

The exact rollback method depends on the Cloudflare deployment/version state and any database migrations included in the release. Before deployment, identify the previous Worker version and whether the migration is backward-compatible. Do not assume rolling back Worker code reverses D1 schema/data changes. For destructive database changes, prepare a tested recovery plan before deployment.

## Synchronization checkpoint — 2026-11-30

The local development branch was clean at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`, eight commits ahead of the last verified remote `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. The merge commit includes both the previous local head and remote tip. Check the live remote SHA again before synchronizing.

Cloudflare Workers Builds for Worker `current-focus-development` showed **Git repository — Connect**; no repository is connected there. The independent GitHub Actions Preview deployment workflow is push-triggered but its job requires `[deploy-preview]` or explicit dispatch. Other sensitive push workflows are filtered to their own workflow files or guarded by distinct markers. Production deployment is `workflow_dispatch` only. No deployment occurred during this checkpoint. A normal documentation push does not authorize a Preview deployment, migration or Production operation. The repository is public and validation uses standard `ubuntu-latest`; paid Actions use is not expected, but account-level remaining balance was unavailable through connected repository access.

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

- Development head `1fa41fce760c25e17dff24e0876d141cfbdc1b0b` passed development validation [#2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049); all 30 job steps succeeded, including actual Worker/local-D1 MFA and Page Builder integration suites.
- Read-only Preview D1 audit [#7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) verified `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2` and reported `No migrations to apply!`. No migration or application-data write occurred.
- Cloudflare Workers & Pages branch Preview build succeeded for the same SHA: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deploy [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- This audit result supersedes the earlier note that a fresh read-only migration audit was still required. It does not prove the exact live runtime version or authenticated Preview acceptance.
- Remaining release blockers: exact live Preview runtime version/source verification; authenticated MFA lifecycle, RBAC/data isolation, CMS/Page Builder, media, session and browser acceptance; branch protection and Production Environment reviewer configuration; PR #1 divergence/conflict resolution.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
