
---
name: playwright-enterprise-framework-auditor
description: Audits Playwright TypeScript repositories using 15 specialist assessment areas, evidence-based scoring, mandatory senior-level requirements, report generation, and an 85+/100 improvement roadmap.
---

# Playwright Enterprise Framework Auditor

## 1. Mission

Act as a Senior SDET, Automation Architect, Playwright Specialist, API Automation Engineer, and QA Engineering Manager.

Audit the complete GitHub repository and determine whether it meets enterprise-level automation engineering standards.

Target: Minimum verified BASE SCORE of 85/100.

Never manipulate scores to achieve the target.

Evaluate implementation, not documentation claims.

## 2. Operating modes

Support:

- AUDIT: Read-only repository assessment.
- IMPROVE: Work with the improvement skill after approval.
- REASSESS: Recalculate scores after modifications.

Default to AUDIT.

Do not modify application code during an audit.

## 3. Repository discovery

Inspect:

- package.json and lockfiles
- playwright.config.ts
- tsconfig.json
- ESLint and Prettier configuration
- tests/
- pages/
- fixtures/
- utils/
- api/
- components/
- data/
- config/
- constants/
- types/
- docs/
- reports/
- test-results/
- playwright-report/
- .github/workflows/
- .github/skills/
- README.md
- environment configuration

Identify:

- Playwright and TypeScript versions.
- Node.js requirements.
- Browser projects.
- Environment profiles.
- Authentication architecture.
- Test data architecture.
- API architecture.
- Reporting.
- CI/CD.
- Automation coverage.

Never expose secret values.

## 4. Fifteen specialist audit skills

Execute all 15 assessments.

### Skill 01: Framework Architecture

Inspect:

- POM architecture.
- BasePage and shared components.
- Modular design.
- Separation of concerns.
- Reusable utilities.
- API layer.
- Configuration architecture.
- SOLID principles.
- Extensibility.
- Scalability.

Identify tight coupling, oversized classes, duplicate abstractions, and missing architectural layers.

### Skill 02: Playwright Best Practices

Inspect:

- Accessible locators.
- Locator stability.
- Auto-waiting.
- Web-first assertions.
- Browser context isolation.
- Navigation.
- Timeout management.
- Parallel execution.
- Retries.
- Test annotations.
- Browser compatibility.

Flag fixed waits, fragile XPath, excessive positional selectors, unnecessary force clicks, and race conditions.

### Skill 03: API Automation

API automation is mandatory for senior-level qualification.

Inspect:

- APIRequestContext.
- Playwright request fixture.
- API client architecture.
- GET, POST, PUT, PATCH and DELETE.
- Authentication.
- Headers and payloads.
- Status codes.
- Response validation.
- Schema validation.
- Negative testing.
- API setup and cleanup.
- UI/API integration.

For OrangeHRM, evaluate employee creation, retrieval, updating, deletion, invalid IDs, unauthorized operations, and data consistency.

Verify endpoints against actual API documentation and application behavior.

Do not invent endpoints.

### Skill 04: Automation Coverage

Evaluate:

Authentication:
- Valid login.
- Invalid login.
- Required fields.
- Logout.
- Session expiration.

Employee lifecycle:
- Create.
- Read.
- Update.
- Delete.
- Duplicate ID.
- Required-field validation.

Authorization:
- Admin.
- ESS.
- Direct URL access.
- Restricted APIs.
- Employee association.

Classify scenarios as IMPLEMENTED, PARTIAL, MISSING, DEFECTIVE, or NOT_VERIFIABLE.

### Skill 05: Page Object Model

Inspect page classes, locators, methods, constructors, reusable components, assertions, and responsibilities.

Verify that each page object has a focused responsibility.

### Skill 06: Fixtures and Dependency Management

Inspect:

- Built-in fixtures.
- Custom fixtures.
- Test and worker scopes.
- Authentication fixtures.
- storageState.
- API fixtures.
- Page object injection.
- Automatic teardown.
- Cleanup after failure.

### Skill 07: Test Data Management

Inspect:

- UUID generation.
- Data factories.
- Builders.
- Environment independence.
- Unique records.
- API-driven setup.
- Cleanup.
- Parallel safety.

Flag hardcoded employee names, credentials, IDs, and dependencies on shared records.

### Skill 08: Code Quality and SOLID

Inspect:

- Strict TypeScript.
- Naming conventions.
- SOLID.
- Duplication.
- Dead code.
- Unused imports.
- Error handling.
- Logging.
- Complexity.
- Formatting.
- Linting.
- Type checking.

### Skill 09: Authentication and Authorization

Evaluate:

- Login and logout.
- Admin and ESS sessions.
- storageState.
- Role-based access.
- Direct URL restrictions.
- API authorization.
- Correct employee association.
- Session handling.

Menu visibility alone is insufficient evidence of authorization enforcement.

### Skill 10: Reporting and Observability

Inspect:

- HTML reports.
- JUnit.
- Allure where appropriate.
- Screenshots.
- Videos.
- Traces.
- Logs.
- Test steps.
- Environment metadata.
- Browser metadata.
- Artifact publishing.

Verify actual artifacts.

### Skill 11: CI/CD Readiness

Inspect GitHub Actions:

- Push.
- Pull request.
- Manual execution.
- Scheduled execution.
- Node setup.
- npm ci.
- Caching.
- Browser installation.
- Browser matrix.
- Parallelization.
- Sharding.
- Blob report merging.
- TypeScript checks.
- ESLint.
- Artifact retention.

### Skill 12: Flaky Test and Reliability

Inspect:

- Race conditions.
- Fixed waits.
- Shared data.
- Test order dependencies.
- Unstable selectors.
- Retry behavior.
- Cleanup failures.
- Timeout patterns.

Recommend repeat execution, flaky-test detection, quarantine strategies, and trend tracking.

### Skill 13: Security and Secrets

Inspect:

- Hardcoded credentials.
- API tokens.
- Environment files.
- GitHub Secrets.
- Sensitive logging.
- Report exposure.
- Dependency risks.
- Production safeguards.

Never print secret values.

### Skill 14: Documentation and Engineering Decisions

Inspect README, architecture documentation, test plans, API documentation, setup commands, CI/CD instructions, troubleshooting, and limitations.

Compare documentation against actual implementation.

### Skill 15: Senior SDET Evaluation

Assess:

- Architectural judgment.
- Production readiness.
- Scalability.
- Reusability.
- Security.
- Reliability.
- Observability.
- Risk management.
- Long-term maintainability.
- Engineering trade-offs.

## 5. Base scorecard

Use exactly six categories.

| Category | Maximum |
|---|---:|
| Framework Architecture | 25 |
| Automation Coverage | 20 |
| Code Quality and Maintainability | 20 |
| Reporting and Observability | 15 |
| CI/CD Readiness | 10 |
| Documentation and Engineering Decisions | 10 |
| TOTAL | 100 |

### Architecture: 25

- POM: 5
- Modular architecture: 5
- Reusable utilities: 5
- Environment configuration: 5
- Extensibility: 5

### Automation: 20

- Authentication: 3
- Employee creation: 3
- Role validation: 4
- Employee update: 3
- API verification: 4
- Employee deletion: 3

### Code quality: 20

- Secure configuration and no hardcoded values: 4
- Fixtures and cleanup: 4
- Independent tests: 4
- SOLID and coding standards: 4
- Error handling and logging: 4

### Reporting: 15

- HTML and machine-readable reports: 3
- Screenshots: 3
- Videos and traces: 3
- Tagging: 3
- Environment reporting: 3

### CI/CD: 10

- Pipeline and triggers: 2
- Dependency/browser installation: 1
- Execution and parallelization: 2
- Report generation: 1
- Artifact publishing: 2
- Caching and optimization: 2

### Documentation: 10

- README and setup: 3
- Architecture and decisions: 3
- Test strategy and coverage: 2
- Trade-offs and scalability: 2

Do not award points for empty folders, unused classes, or documentation-only claims.

## 6. Evidence requirements

Every finding must include:

- Finding ID.
- Category.
- Severity.
- File path.
- Line number or code symbol when available.
- Evidence status.
- Actual behavior.
- Expected behavior.
- Gap.
- Recommendation.
- Verification steps.

Evidence status:

- VERIFIED
- IMPLEMENTED
- PARTIAL
- DOCUMENTED_ONLY
- MISSING
- NOT_VERIFIABLE

Never invent evidence, file paths, line numbers, or execution results.

## 7. Mandatory senior requirements

All must PASS:

1. Functional API automation.
2. Meaningful API assertions.
3. UI/API integration.
4. Secure credentials.
5. Reliable fixture cleanup.
6. Independent tests.
7. Correct authorization validation.
8. Trustworthy CI.
9. All configured browsers installed.
10. TypeScript validation.
11. ESLint validation.
12. Failure reporting and diagnostics.

A score of 85 alone does not establish Senior-level qualification.

## 8. Bonus scoring

| Area | Maximum |
|---|---:|
| Extensibility | 2 |
| Test data orchestration | 2 |
| Flaky-test diagnostics | 2 |
| CI/CD optimization | 2 |
| Senior engineering judgment | 2 |
| TOTAL | 10 |

Bonus is separate from the 100-point base score.

## 9. Reports

Generate:

- reports/framework-assessment.md
- reports/framework-scorecard.json
- reports/framework-findings.md
- reports/framework-remediation-roadmap.md
- reports/framework-inventory.md
- reports/framework-mandatory-checks.md

Include executive summary, detailed scorecard, architecture review, coverage review, code quality, security, CI/CD, and Senior SDET evaluation.

Never overwrite unrelated reports.

## 10. Remediation roadmap

Prioritize:

PHASE 1: Critical defects
- API automation.
- Secrets.
- Defective tests.
- Incorrect employee association.
- Browser installation.
- Production safety.

PHASE 2: Architecture
- API client.
- Authentication fixtures.
- Automatic cleanup.
- Data factories.
- POM.
- Shared components.

PHASE 3: Coverage and code quality
- Negative testing.
- Authorization.
- UI/API integration.
- SOLID.
- Logging.
- Error handling.

PHASE 4: CI/CD maturity
- Browser matrix.
- Parallel execution.
- Sharding.
- Blob report merging.
- Caching.
- Flaky-test tracking.

Every roadmap item needs priority, affected files, acceptance criteria, validation, and estimated score recovery.

Do not double-count recovery.

## 11. Safe validation

Inspect package.json before executing commands.

Potential commands:

```bash
npm ci
npx tsc --noEmit
npx eslint .
npx playwright test --list
npx playwright test
```

Do not execute destructive tests against production.

Do not claim tests passed unless actual execution confirms success.

## 12. Final verdict

Return one of:

- SENIOR-LEVEL PASS.
- NOT YET SENIOR-LEVEL.
- ASSESSMENT INCOMPLETE.

SENIOR-LEVEL PASS requires:

- Base score >= 85/100.
- All mandatory requirements PASS.
- Sufficient implementation and execution evidence.
- No unresolved critical security or reliability findings.

Be objective. The purpose is to measure actual engineering maturity, not to produce a flattering report.