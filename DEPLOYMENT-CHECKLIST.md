# Development and launch checklist

This project runs as a Cloudflare Worker with static assets and a D1 database. Use the `current-focus-development` Preview for development and acceptance testing. Do not deploy Production from this checklist.

## Development validation

- [x] Keep development work on `current-focus-development`
- [x] Add automated Worker JavaScript syntax validation
- [x] Add HTML inline-script and local-link validation
- [x] Exclude GitHub workflows, scripts and internal deployment notes from public Worker assets
- [ ] Confirm the latest GitHub Actions validation run passes after the final change
- [ ] Confirm the Preview Worker is reachable and serves all public pages

## Version control and release controls

- [ ] Protect `main` with PR-only changes; block direct and force pushes
- [ ] Require at least one approval and dismiss stale approvals
- [ ] Require the development validation workflow before merging to `main`
- [ ] Require conversation resolution and restrict branch deletion
- [ ] Protect `current-focus-development` against force pushes and deletion
- [ ] Create GitHub Environment `production` and configure required reviewers
- [ ] Verify Production deployment workflow uses the protected environment
- [ ] Agree on commit message convention and release owner
- [ ] Select a release version and create an annotated tag for each approved Production release
- [ ] Retain PR, CI, Preview QA, migration, approval and deployment evidence

See [Version Control and Release Management Policy](docs/VERSION_CONTROL_RELEASE.md).

## Preview environment

- [ ] Confirm Preview D1 binding points to `consulting-preview-db`, not Production
- [x] User-reported Preview D1 migration ledger contains migrations `0001` through `0012`; user also reported four imported homepage records and four published history records. Verify target identity and ledger again before any future migration
- [ ] Confirm Preview admin email, password and session secret are configured
- [ ] Sign in to the Preview administrator dashboard
- [ ] Test course creation, editing, activation and deactivation
- [ ] Test registration submission and administrator status updates
- [ ] Test inquiry submission and administrator status updates
- [ ] Test static CMS Dashboard editing and page/language draft/publish workflows
- [ ] Test `?cmsKeys=1` on-page editing for text, link destinations and image sources
- [ ] Verify inline and Dashboard editing update the same content key
- [ ] Verify authenticated draft preview and signed-out draft isolation
- [ ] Test page creation, editing, draft preview, publishing and deletion
- [ ] Test English and Bangla pages and course-language switching
- [ ] Test mobile navigation and responsive layouts
- [ ] Test API health endpoint and expected authentication failures

## Deliberately excluded from this completion

- [ ] Cloudinary image upload, folder permissions and media-library end-to-end testing

## Business and content approval

- [ ] Confirm biography, exact degree titles, employment history and career dates
- [ ] Replace the LinkedIn placeholder with the correct profile URL
- [ ] Approve case-study client descriptions, project scope and measurable results
- [ ] Confirm course titles, summaries, delivery options, languages and fees
- [ ] Review privacy, terms and refund policy against the actual business and applicable law
- [ ] Confirm Calendly booking destination and availability

## Public launch preparation (requires explicit approval)

- [ ] Confirm final domain and update canonical URLs, alternate-language URLs and sitemap
- [ ] Configure analytics and review privacy requirements
- [ ] Complete accessibility and performance checks on the deployed Preview
- [ ] Complete final end-to-end acceptance testing
- [ ] Review and approve the Production deployment plan
- [ ] Deploy Production only after explicit approval

## Later phase

- [ ] Select and onboard a payment provider
- [ ] Implement payment initiation, server-side verification, reconciliation and refund handling
- [ ] Publish final payment and refund terms before accepting payments

## Current CMS Preview deployment gate

- [ ] Confirm Cloudflare has deployed commit `754507b0a28290cc972929f61bef891fbe9b880c` or a later development commit containing the on-page editor.
- [ ] Confirm the deployed Preview is bound to the Preview D1 database, not Production.
- [ ] Sign in to Preview Admin and verify the Dashboard editor.
- [ ] Open an English and a Bangla page with `?cmsKeys=1`; test click-to-edit and draft save.
- [ ] Verify draft preview, public-content isolation and explicit publication.
- [ ] Complete the CMS acceptance checklist in [Testing and QA](docs/TESTING.md).

A prior Cloudflare screenshot showing a Ready deployment for an earlier commit is not evidence that the on-page editor commit is deployed. Production remains excluded.

## SC-DEV-002 — Release-readiness audit (2026-12-24)

| Gate | Verified result | Remaining action |
|---|---|---|
| Development CI | Passed on `48bd4abd7817e03c57bacc3de5414da07471a911` in [run #2102](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451554) | Re-run after the next source/documentation commit |
| Cloudflare branch Preview build | Cloudflare Workers & Pages check succeeded for the same SHA | Verify live runtime version/source and run authenticated acceptance |
| Dedicated GitHub Preview deploy | [Run #680 skipped](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451541) | Verify whether this separate Worker is still required; no deploy was run |
| Preview runtime smoke | [Run #662 skipped](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451707) | Run after confirming the exact Preview target/revision |
| Preview Admin diagnostic | [Run #141 skipped](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51635451646) | Fresh read-only D1 audit and target verification required |
| PR #1 | Draft, open, unmerged; GitHub reports dirty/non-mergeable | Resolve divergence/conflict; do not merge yet |
| Branch protection | Both branches unprotected; no repository rulesets | Authorized admin must configure protection in GitHub Settings |
| Production Environment | Required reviewers/branch policy not verified | Authorized admin must inspect/configure environment protection |
| Authenticated Preview acceptance | Incomplete | Finish MFA lifecycle, RBAC, CMS/Page Builder, media, session, desktop/mobile tests |
| Production acceptance | Not performed | Remains NO-GO until all release gates pass |

The Cloudflare branch Preview build check for Worker `consulting` is distinct from the repository's guarded Preview deployment workflow, which targets the separate Worker configured in `wrangler.preview.toml`. A successful build check does not prove authenticated runtime acceptance or the exact live Worker version. No Production operation, PR merge, migration, remote database write, or secret change occurred during this audit.


## SC-DEV-002 verification closeout — 2026-12-24

- Development head `1fa41fce760c25e17dff24e0876d141cfbdc1b0b` passed development validation [#2103](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811049); all 30 job steps succeeded, including actual Worker/local-D1 MFA and Page Builder integration suites.
- Read-only Preview D1 audit [#7](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811054) verified `consulting-preview-db` / `e0317397-77cb-4f36-9d19-2594ff75b0c2` and reported `No migrations to apply!`. No migration or application-data write occurred.
- Cloudflare Workers & Pages branch Preview build succeeded for the same SHA: [build ca3062b4](https://dash.cloudflare.com/5c227050f321a9703898e70345b4e2a6/workers/services/view/consulting/production/previews/current-focus-development/builds/ca3062b4-2bce-4bd9-90e2-6ad004104488). The separate GitHub Actions Preview deploy [#681](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811069), runtime smoke [#663](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811089), and Admin diagnostic [#142](https://github.com/SohelRahman/sohel-consulting-website/actions/runs/51637811168) were skipped.
- This audit result supersedes the earlier note that a fresh read-only migration audit was still required. It does not prove the exact live runtime version or authenticated Preview acceptance.
- Remaining release blockers: exact live Preview runtime version/source verification; authenticated MFA lifecycle, RBAC/data isolation, CMS/Page Builder, media, session and browser acceptance; branch protection and Production Environment reviewer configuration; PR #1 divergence/conflict resolution.
- Production remains **NO-GO**. No Production deployment, Production database operation, secret/configuration change, PR merge, or `main` update occurred.
