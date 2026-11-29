# Architecture

## System overview

The application is a bilingual English/Bangla consulting and professional-training website.

- **Presentation:** Static HTML pages, shared CSS and browser JavaScript.
- **Runtime/API:** Cloudflare Worker implemented in `src/worker.js`.
- **Static asset delivery:** Cloudflare Workers Static Assets, exposed to the Worker through the `ASSETS` binding.
- **Relational data:** Cloudflare D1, exposed as `env.DB`.
- **Media storage:** Cloudinary integration for administrator-managed media.
- **Automation:** GitHub Actions for development validation, Preview secret configuration and manually triggered Production deployment.

The Worker handles `/api/*`, selected dynamic page routes and administrative operations. Other requests are passed to the static-assets binding.

## Request flow

1. A browser requests an English or Bangla page.
2. Cloudflare serves the static HTML/CSS/JS assets.
3. Browser JavaScript calls the Worker API for dynamic content and form operations.
4. The Worker validates the request, applies authentication/rate-limit checks where applicable, and reads or writes D1.
5. The Worker returns JSON responses; the browser updates the page.

## Main runtime bindings

| Binding | Purpose |
| --- | --- |
| `ASSETS` | Static website assets |
| `DB` | D1 database |

The Worker also uses encrypted runtime secrets. See [Configuration](CONFIGURATION.md).

## Security boundaries

- Administrator endpoints are protected by a signed session cookie.
- Mutating administrator requests require same-origin validation.
- Public write endpoints use rate limiting.
- Rate-limit identifiers are derived from a hash; raw client IP addresses are not stored in the rate-limit table.
- Chat visitor tokens and analytics visitor identifiers are hashed before database storage.
- Analytics is intended to run only after optional analytics consent.
- Secret values must never be committed to Git.

These are implementation notes, not a substitute for a security audit.

## Environment isolation

Development uses the `current-focus-development` branch and its Worker Preview configuration. Preview must use the dedicated Preview D1 database. Production uses a separate D1 database and must not be used for development or testing.

See [Deployment](DEPLOYMENT.md) before changing Cloudflare resources.

## Implemented static-page CMS

The static-page CMS extends the existing architecture without replacing static page templates or operational modules.

- `assets/cms.js` discovers eligible static content elements and assigns deterministic content keys based on tag order.
- Public pages request published content from `GET /api/cms-content`.
- The Admin Dashboard edits draft values through the protected CMS API.
- The on-page editor is activated with `?cmsKeys=1`; clicking a highlighted eligible element opens an inline panel and saves through the same draft endpoint as the Dashboard.
- Authenticated draft preview is activated with `?cmsPreview=1`.
- `cms_content` stores page/language/key draft and published values.
- `cms_static_content_versions` stores version snapshots.
- English, Bangla and Global are separate content contexts.

The CMS intentionally excludes forms, dynamic course records, registration records, chat, analytics and other interactive/operational data. It does not replace the custom Pages builder or Page Styles module. See [CMS implementation](WEBSITE_CMS_IMPLEMENTATION.md) and [API reference](API.md).


## Administrator authentication and MFA enforcement

The current Worker enforces a completed MFA credential for authenticated administrator sessions. Password verification issues a short-lived, purpose-bound enrollment or verification challenge; an eight-hour signed session is issued after enrollment or second-factor verification. Sessions are checked against D1 account state and `session_version`. Mutations use same-origin validation and server-side RBAC.

TOTP secrets are encrypted with AES-256-GCM using `MFA_ENCRYPTION_KEY` and user-ID-bound additional authenticated data. Conditional D1 updates reject TOTP replay; recovery codes are salted, hashed and consumed once. Migration `0019_admin_mfa.sql` defines MFA credentials and recovery codes. Migration `0020_admin_mfa_challenge_state.sql` adds persisted single-use challenge state and factor-claim fields. See [Configuration and Secrets](CONFIGURATION.md), [Testing and QA](TESTING.md), and the [MFA security assessment](ADMIN_AUTH_MFA_SECURITY_ASSESSMENT.md).

The local integration harness `scripts/test-admin-mfa-d1.mjs` runs this Worker against Wrangler local D1 using `wrangler.mfa-test.toml` and the repository migrations. It verifies challenge-purpose and expiry checks, one-time challenge/factor claims, recovery consumption, reset/session revocation, rollback and audit persistence. This proves only local runtime behavior; it does not establish Preview acceptance. RBAC 403s are not audited by the current handler implementation, and the local suite records that contract.

Migration 0020 is applied to dedicated Preview D1. The development Worker is deployed to Preview, and the owner reported a successful fresh MFA sign-in. This is separate from CI and local tests. Concurrent challenge replay, recovery-code single-use, reset/revocation and limited-role RBAC acceptance remain open. Production resources are separate and out of scope for development.

## Custom Page Builder persistence and concurrency

`src/worker.js` serves the protected `/api/admin/pages` create, list, preview, update/publish and delete handlers. Page create/update/delete and their associated audit, CMS registration and version-history operations use D1 batches. Migrations `0005_pages.sql`, `0012_bilingual_static_cms.sql`, and later CMS migrations define the persisted tables and constraints. Page deletion removes associated CMS content and static-content versions in the same batch.

Page Builder updates constrain the write by slug and the immutable language selected at creation. The handler does not use an optimistic revision token: concurrent valid writes can both succeed, and the last D1 batch to commit is reflected in the page row. The local D1 suite establishes the current behavior and persistence; it does not establish concurrent browser conflict handling, which is not implemented. CMS content revision handling is separate and does not add a Page Builder conflict policy. `scripts/test-page-builder-d1.mjs` exercises actual Worker handlers against disposable local D1 with the migration chain; it does not access or certify Preview/Production.


## Preview MFA/RBAC acceptance boundary

The current Preview binding is in <code>wrangler.preview.toml</code>: Worker <code>current-focus-development</code>, D1 <code>consulting-preview-db</code> / <code>e0317397-77cb-4f36-9d19-2594ff75b0c2</code>. Migration 0020 application is recorded in run #46228901492. The last recorded Worker deployment is run #46229080518 at source SHA <code>0afb5c7df5335a006677963b5737e3e1c0a1ed19</code>; current deployed-version parity must be read-only verified before acceptance. See [the controlled test plan](PREVIEW_MFA_RBAC_ACCEPTANCE_PLAN.md).
