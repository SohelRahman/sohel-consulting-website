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
