# Engineering governance alignment

**Central policy:** [SohelRahman/engineering-governance](https://github.com/SohelRahman/engineering-governance)  
**Central rules:** [GITHUB_GROUND_RULES.md](https://github.com/SohelRahman/engineering-governance/blob/main/GITHUB_GROUND_RULES.md)  
**Project reference:** [Sohel Consulting project rules](https://github.com/SohelRahman/engineering-governance/blob/main/PROJECTS/SOHEL-CONSULTING.md)

## Scope and architecture

The repository README describes this site as static HTML/CSS/JavaScript deployed to Cloudflare Pages, with no PHP, WordPress, or build step. Preserve that deployment model unless an approved architecture change and current repository evidence justify a change. Do not apply Aponthikana's Worker/D1 migration procedures to this repository by default.

## Required controls

1. Inspect the current branch, source files, Pages settings, and deployment history before changing deployment behaviour.
2. Keep Preview/staging and Production targets distinct where they exist.
3. Do not add paid services, analytics, external form providers, or other third-party integrations without approval and privacy review.
4. Keep form endpoints, booking links, profile URLs, biography, education, career history, client names, and performance figures accurate and approved. Do not invent or publish placeholders as real details.
5. Validate contact-form delivery and booking links before claiming those features work.
6. Check responsive behaviour, keyboard navigation, semantic structure, accessibility, and performance on the deployed site before release acceptance.
7. Never claim deployment or production readiness from repository source alone. Record the exact deployment URL and smoke-test evidence.
8. Update README, deployment checklist, and this project's handover/changelog records after meaningful changes.

## Release sequence

Inspect repository and Pages configuration → make a bounded change → perform source/static checks → deploy only to the intended environment when authorised → smoke-test the deployed URL and critical links/forms → update documentation → report evidence and remaining blockers.

## Current repository baseline — 2026-11-29

- The README documents a static Cloudflare Pages site and lists public pages and assets.
- The deployment checklist currently leaves Pages connection, deployment, form delivery, booking link, profile URL, content approval, domain/SEO, analytics/privacy, accessibility, and performance checks incomplete.
- The latest GitHub commit visible to the connected repository integration is `cae9a07bb20b509459231ee43be9f0601770c664` (`Fix false-positive read-only migration audit guard`, dated 2026-11-22). Its message suggests other engineering work may exist beyond the two top-level documents inspected here. This alignment does not assume those changes belong to the static site until their files and context are verified.
- No deployment, external integration, paid service, or repository setting was changed as part of this governance alignment.

Reinspect current repository contents and Cloudflare Pages configuration before treating this dated baseline as current operational state.
