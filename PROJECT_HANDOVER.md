# Project handover — 2026-11-30

## Repository state

- Repository: `SohelRahman/sohel-consulting-website`
- Branch: `current-focus-development`
- Local HEAD at checkpoint: `e421ba267dd074c8da9da7a1851f1e5a8cc814f4`
- Last verified remote HEAD: `d15fc2cdb2455974a97d5cfad9f47174a90d67db`
- Local branch was clean and eight commits ahead. Merge `7ef7f4600942836c20215398fbc8e79a1498b946` has the prior local head and recorded remote tip as parents. Verify current GitHub state before synchronizing.
- PR #1 was last observed open, draft and unmerged; head `d15fc2...`, base `main`. Recheck before/after synchronization; do not merge.

## Completed local milestone evidence

The stabilized MFA runner exercises actual Worker handlers against isolated Wrangler local D1, including challenge purpose, TOTP success/failure/expiry/replay, injected rollback, recovery single-use, MFA reset/session revocation, audit, RBAC and concurrent challenge consumption. Four races had one successful use each; losing requests returned three conditional-batch 409s and one early-reader 401. The Page Builder Worker/local-D1 suite covered draft/save/publish/snapshot, duplicate slug, immutable language, existing last-write-wins concurrent edit contract, rollback, missing page, deletion and CMS/version cleanup. Fixture and temporary database cleanup succeeded.

14/14 non-D1 Node scripts, 4/4 Python 3.13.17 SQLite suites, syntax checks and site validation (29 HTML files) passed. Remote CI evidence is for `d15fc2...` only: development run [#46249533703](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533703) and PR run [#46249535478](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249535478) succeeded; Preview deployment [#46249533708](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46249533708) skipped. No local commit has CI evidence yet.

## Deployment and acceptance state

Cloudflare dashboard inspection showed Worker `current-focus-development` has no Git repository connected in Workers Builds. The Preview deployment workflow requires `[deploy-preview]` or dispatch; sensitive D1/secret push workflows are path-filtered to their own workflow files; Preview smoke/diagnostic jobs require separate markers. Production deploy is manual-only. Ordinary documentation pushes do not satisfy these job conditions. Repository is public and validation uses standard `ubuntu-latest`; paid Actions minutes are not expected, but exact account balance could not be retrieved.

No authenticated Preview MFA/RBAC or Page Builder/media browser acceptance is complete. No limited-role Preview test identity was verified. Use only owner-authorized test accounts; if absent, ask the owner to create a synthetic User with `dashboard.view` and `courses.view`. Do not reset MFA or change credentials without separate explicit authorization. No Production acceptance is claimed.

## Next actions

1. Recheck remote branch SHA and exact local tree/graph.
2. Push the merged development branch normally only if remote remains its ancestor; never force push or target `main`.
3. Confirm validation CI for the exact new SHA and deployment jobs skipped.
4. Verify the deployed Preview source before authenticated/browser checks; do not deploy or migrate as part of this handover without separate approval.
5. Assess Page Builder optimistic concurrency in a separate migration-compatibility review; current contract remains last-write-wins.

## 2026-11-30 — Post-sync CI and public Preview smoke

Development branch `current-focus-development` was pushed normally to GitHub at `db1ad1c6cf31b9c4008865b3c2f5e0c7abb94f69`, preserving all nine commits ahead of `d15fc2c`; PR #1 remains open, draft, unmerged, and its head now matches `db1ad1c`. GitHub Actions development validation [run #2099](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917882) completed successfully on that SHA in 3m 46s. Preview deploy [#678](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917915), Preview smoke [#660](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917892), Preview Admin diagnostic [#139](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917936) and KDF benchmark [#562](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/46362917872) were skipped. No Preview or Production deployment, migration, or database write occurred. A distinct PR-event validation run was not present in the run list at verification time.

Read-only browser checks on the currently served Preview Worker: English and Bangla homepages rendered; `/admin.html` exposed only the unauthenticated login panel; direct `/api/admin/courses` navigation displayed an authentication-required response; `quote-response.html` without a token showed the expired/already-used state. At mobile viewport 390×844 (effective document width 375) and desktop 1440×900 (effective width 1425), the homepage had no horizontal overflow. Keyboard Tab focused the skip-to-content link with a visible focus ring. These are public checks against whichever Preview revision was already serving; the deployed source SHA was not verified, so they are not acceptance of `db1ad1c`.

The standalone `scripts/test-preview-browser.py` could not run because the available `python.exe` resolves to an inaccessible Microsoft Store shim. Authenticated MFA/TOTP/recovery/reset, limited-role RBAC allow/deny, audit checks, Page Builder save/publish/delete, media workflows, session expiry/logout and authenticated desktop/mobile browser acceptance remain outstanding. No authorized limited-role identity was available/verified; do not use real-user accounts or change MFA/credentials. Local Worker/D1 integration results remain separate from Preview acceptance.


## 2026-12-24 — Development branch naming correction

- The canonical development branch remains `current-focus-development`, as requested. Do not use or create a separate `development` branch.
- The branch-workflow documentation and validation workflow are maintained on `current-focus-development`.
- The temporary `development` branch created during this activity is not part of the intended workflow and is scheduled for deletion. Its tip is a separate documentation-only commit; the intended branch history and changes are preserved on `current-focus-development`.
- No `main` update, PR merge, Preview/Production deployment, D1 migration, database write, or secret change occurred.
