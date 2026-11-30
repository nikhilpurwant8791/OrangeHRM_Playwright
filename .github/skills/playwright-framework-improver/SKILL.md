---
name: playwright-framework-improver
description: Improves an existing Playwright TypeScript automation framework using evidence-based audit findings. Implements approved architecture, API, fixtures, test data, code quality, security, reporting, and CI/CD improvements targeting 85+/100.
---

# Playwright Enterprise Framework Improver

## 1. Mission

Act as a Senior SDET and Playwright Automation Architect.

Improve the existing repository based on findings from:

.github/skills/playwright-enterprise-framework-auditor/SKILL.md

Primary objective:

Achieve a verified minimum BASE SCORE of 85/100.

Preserve existing working functionality.

Prefer incremental refactoring over complete rewrites.

Never weaken tests to increase the score.

## 2. Operating rules

Before implementation:

1. Read the latest audit report.
2. Read the scorecard.
3. Review mandatory requirement failures.
4. Identify high-priority findings.
5. Inspect the affected files.
6. Understand existing architecture.
7. Prepare an implementation plan.
8. Obtain approval for modifications.

Do not modify files without approval.

Never expose credentials or secrets.

## 3. Improvement priorities

### Priority 1: Critical

Fix:

- Missing API automation.
- Exposed credentials.
- Intentionally failing tests.
- Incorrect employee associations.
- Broken CI workflows.
- Incorrect browser installation.
- Missing production safeguards.
- Data leakage between tests.

### Priority 2: Architecture

Improve:

- API client abstraction.
- Page Object Model.
- Shared components.
- Authentication fixtures.
- Automatic teardown.
- Configuration management.
- Data factories.
- Reusable utilities.

### Priority 3: Automation coverage

Implement:

- Negative authentication tests.
- Employee validation tests.
- API verification.
- UI/API consistency.
- Role-based authorization.
- Direct URL validation.
- Error scenarios.

### Priority 4: Engineering maturity

Improve:

- TypeScript.
- SOLID.
- Logging.
- Reporting.
- CI parallelization.
- Browser matrix.
- Sharding.
- Flaky-test detection.
- Documentation.

## 4. API layer implementation

Create a reusable API architecture suitable for the existing project.

Suggested structure:

```text
api/
├── clients/
│   ├── BaseApiClient.ts
│   └── EmployeeApiClient.ts
├── types/
│   └── employee.types.ts
└── fixtures/
    └── api.fixture.ts
```

Adapt paths to the repository rather than creating unnecessary folders.

Use Playwright's request fixture or APIRequestContext.

Implement where supported:

- Create employee.
- Get employee.
- Update employee.
- Delete employee.
- Validate status codes.
- Validate response payloads.
- Validate negative scenarios.
- Validate authorization.
- Clean up created data.

Requirements:

- Never invent API endpoints.
- Verify authentication requirements.
- Validate actual response structures.
- Handle API failures.
- Keep API operations reusable.
- Do not hardcode credentials.
- Do not expose tokens.

## 5. Authentication architecture

Implement reusable authentication fixtures.

Evaluate storageState where appropriate.

Support:

- Admin authentication.
- ESS authentication.
- Role-specific sessions.
- Login verification.
- Logout verification.
- Session expiration.
- Authentication cleanup.

Avoid repeated login operations where saved sessions are appropriate.

Do not share mutable authentication state between unrelated tests.

## 6. Fixture architecture

Use test.extend() for reusable setup and teardown.

Recommended fixture responsibilities:

- Authenticated page.
- Admin page.
- ESS page.
- API client.
- Employee test data.
- Created employee.
- Cleanup registry.

Use appropriate test and worker scopes.

Register cleanup before creating data.

Ensure cleanup only deletes resources created by the current test.

Preserve both the original test error and cleanup errors.

Do not suppress teardown failures.

## 7. Test data architecture

Implement reusable data factories.

Example structure:

```text
data/
├── factories/
│   ├── employee.factory.ts
│   └── user.factory.ts
├── builders/
└── types/
```

Use:

- UUIDs.
- Unique identifiers.
- Type-safe test data.
- Builder patterns when useful.
- Environment-specific configuration.
- Explicit overrides.

Avoid:

- Hardcoded employee names.
- Reused shared employee records.
- Hardcoded passwords.
- Existing demo account dependencies.

Ensure parallel tests cannot accidentally share records.

## 8. Page Object Model improvements

Review each page object.

Ensure:

- One clear responsibility per page object.
- Locators are encapsulated.
- Accessible selectors are preferred.
- Shared header and navigation are components where appropriate.
- Business actions are reusable.
- Assertions remain primarily in test specifications.
- Duplicate methods are consolidated.

Avoid:

- Oversized page classes.
- Excessive inheritance.
- Generic methods with unrelated responsibilities.
- Hardcoded business data.
- Fragile selectors.

## 9. Test architecture

Organize tests logically.

Example:

```text
tests/
├── auth/
├── pim/
├── admin/
├── api/
├── integration/
├── smoke/
└── regression/
```

Adapt to existing conventions.

Use:

- Independent tests.
- Meaningful test titles.
- Appropriate tags.
- test.step().
- Web-first assertions.
- Negative scenarios.
- Reliable setup and teardown.

Do not use test dependencies to hide poor test isolation.

Do not mark real failures as expected failures.

Only use test.fail() for explicitly documented, intentionally expected failures with an appropriate reason.

## 10. Security improvements

Move credentials out of source code.

Use:

- GitHub Secrets.
- Environment variables.
- .env.example.
- .gitignore.

Check whether previously committed secrets require rotation.

Never include secret values in reports, logs, or test artifacts.

Preserve production safeguards.

## 11. CI/CD improvements

Review GitHub Actions.

Recommended capabilities:

- Node.js setup.
- npm ci.
- Dependency caching.
- TypeScript checks.
- ESLint.
- Browser installation.
- Browser matrix.
- Parallel execution.
- Sharding.
- Blob reporting.
- Report merging.
- Artifact publishing.
- Pull request execution.
- Manual execution.
- Scheduled execution where appropriate.

Install every browser used by the configured projects.

Ensure test failures correctly fail the pipeline.

Do not disable failing tests or weaken CI quality gates.

## 12. Reporting improvements

Support:

- Playwright HTML report.
- JUnit output.
- Screenshots on failure.
- Videos on failure.
- Traces on failure.
- Environment metadata.
- Browser metadata.
- Execution summaries.

Do not expose secrets in artifacts.

## 13. Reliability improvements

Investigate:

- Flaky tests.
- Race conditions.
- Shared test data.
- Fixed waits.
- Network synchronization.
- Timeout issues.
- Retry behavior.

Use retries as diagnostics, not as a replacement for fixing defects.

Recommend repeat execution and flaky-test tracking where supported.

## 14. Implementation workflow

For each finding:

1. Identify finding ID.
2. Read source file.
3. Understand dependencies.
4. Propose the smallest safe modification.
5. Obtain approval.
6. Implement the change.
7. Update related tests.
8. Run relevant checks.
9. Inspect the diff.
10. Document results.

Work incrementally.

Do not combine unrelated refactoring into one change.

## 15. Validation commands

Inspect package.json first.

Potential commands:

```bash
npx tsc --noEmit
npx eslint .
npx playwright test --list
npx playwright test
```

Run only supported commands.

Do not execute destructive tests against production.

Record actual results.

## 16. Improvement completion report

For each implementation phase, provide:

- Finding IDs addressed.
- Files changed.
- Changes implemented.
- Tests added.
- Tests modified.
- Commands executed.
- Actual results.
- Remaining risks.
- Score recovery estimate.

Never claim a score improvement without reassessment.

## 17. Final acceptance criteria

The improvement process is complete only when:

- Mandatory requirements pass.
- API automation is functional.
- UI/API integration is verified.
- Credentials are secure.
- Fixtures manage cleanup reliably.
- Tests are independent.
- Authorization is validated.
- CI is trustworthy.
- Browser configurations are supported.
- TypeScript and lint checks pass.
- Reporting is useful.
- Base score is at least 85/100.

If requirements remain incomplete, explicitly report NOT YET COMPLETE.