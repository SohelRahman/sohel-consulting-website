# Repository engineering instructions

These instructions apply to every engineering transaction in this repository.

## Branch and environment safety

- Work only on `current-focus-development`; inspect branch and working-tree status before editing. Never modify `main`, merge a pull request, or rewrite shared history.
- Never deploy to Production or modify Production databases, configuration, secrets, or services. Preview deployment and Preview database writes/migrations require explicit approval and exact target verification.
- Use isolated local resources for integration tests. Never expose credentials, tokens, OTPs, recovery codes, or sensitive user data.

## Implementation and evidence

- Inspect current source, migrations, tests, and configuration before implementation. Preserve existing behavior unless the task requires a change; follow established architecture and security controls.
- Implement the requested task rather than stopping at a proposal. Do not claim tests, CI, Preview, or Production acceptance without evidence. Report exact commands/results and distinguish mocks, SQLite, local Worker/D1, CI, Preview and Production evidence.
- Run targeted and relevant regression tests, then the full development CI workflow before calling an implementation milestone complete. Investigate failures caused by the change; do not weaken or skip tests to obtain a pass.

## Mandatory documentation for every transaction

At the end of every implementation, bug fix, refactor, security/configuration change, test milestone, deployment, rollback, or release transaction, review and update all six documents below, even if the update records that a document was reviewed and unchanged:

1. `README.md`
2. `docs/PROJECT_MASTER_STATUS.md`
3. `NEXT_CHAT_HANDOVER.md`
4. `DEVELOPMENT_STRATEGY_WBS.md`
5. `docs/TEST_REPORT.md`
6. `docs/SECURITY_BASELINE.md`

Update affected technical records, including `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md`, and `docs/MASTER_PROJECT_HISTORY.md`, as relevant. Record objective, rationale, affected files/components, tests and exact outcomes, CI URL and commit SHA when available, limitations/risks, and the next priority. Keep dated historical evidence, but label superseded checkpoints so they do not read as current status. Distinguish local, Preview, and Production state. Do not claim OWASP ASVS Level 2 compliance without complete supporting evidence.

A transaction is not complete until documentation has been checked for consistency and required validation has run. Commit logically grouped, verified changes only on `current-focus-development`; never merge a PR or deploy unless separately authorized.

After completing a verified transaction, identify and begin the next authorized engineering task while respecting approval gates.
