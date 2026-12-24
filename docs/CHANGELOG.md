# Changelog

This file records verified engineering milestones. It does not imply Preview or Production deployment unless stated.

## 2026-11-30 — Local Worker/D1 stabilization and synchronization preflight

- Stabilized the MFA local D1 runner so four HTTP race pairs execute concurrently while subsequent database assertions are serialized. Updated Page Builder cleanup to wait for the Worker process to exit before deleting its isolated temporary database.
- Verified with Wrangler 4.169.0: MFA and Page Builder actual Worker/local-D1 suites passed, including rollback, persistence, concurrency, recovery single-use, audit and cleanup. Also 14/14 non-D1 Node scripts, 4/4 Python 3.13.17 SQLite suites, syntax and site validation (29 HTML files) passed.
- Cloudflare Workers Builds dashboard showed no connected Git repository for Worker `current-focus-development`. No Preview/Production deployment, migration, database write or secret change occurred.
- At checkpoint local branch was clean at `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`, eight commits ahead of last verified remote `d15fc2cdb2455974a97d5cfad9f47174a90d67db`. CI available then applied only to remote `d15fc2...`; synchronization and CI for local commits remained pending.
- Limitations: authenticated Preview MFA/RBAC, Page Builder/media browser, accessibility and Production acceptance not performed. Exact remaining GitHub account Actions minutes unavailable; repository is public and workflow uses standard `ubuntu-latest` runners.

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
