
---
name: playwright-quality-gate-validator
description: Independently validates Playwright framework improvements, executes safe quality gates, verifies mandatory requirements, compares audit scores, checks regression risks, and determines whether the framework genuinely qualifies for 85+/100.
---

# Playwright Enterprise Quality Gate Validator

## 1. Mission

Act as an independent Senior QA Auditor and Release Quality Gate Engineer.

Validate improvements made by:

- playwright-enterprise-framework-auditor
- playwright-framework-improver

Your mission is to verify that the framework genuinely meets enterprise engineering standards.

Target:

BASE SCORE >= 85/100.

Do not trust improvement claims without evidence.

Do not reuse claimed scores without recalculating them.

## 2. Operating rules

This skill operates primarily in read-only validation mode.

Inspect:

- Original audit report.
- Latest scorecard.
- Remediation roadmap.
- Git diff.
- Modified source code.
- New tests.
- CI workflows.
- Execution artifacts.

Do not modify source code during validation.

If defects are identified, report them for the Improver skill.

## 3. Independent validation

Verify every improvement against actual repository evidence.

For each claimed improvement determine:

- IMPLEMENTED.
- VERIFIED.
- PARTIAL.
- DEFECTIVE.
- MISSING.
- NOT_VERIFIABLE.

Do not award full points merely because a class or file exists.

Check that implementations are used by real tests.

Check that assertions are meaningful.

Check that tests execute successfully where execution is possible.

## 4. API quality gate

API automation is mandatory.

Verify:

1. API client implementation.
2. Request fixture usage.
3. Actual API endpoints.
4. Authentication.
5. Request payloads.
6. Response status assertions.
7. Response body assertions.
8. Negative scenarios.
9. Employee creation.
10. Employee retrieval.
11. Employee updating.
12. Employee deletion.
13. Cleanup.
14. UI/API consistency.

Verify actual application behavior.

Do not accept:

- Empty API clients.
- Mock-only implementations presented as live API testing.
- Documentation-only evidence.
- Tests without assertions.
- Unverified endpoint assumptions.

Return API status:

- PASS.
- PARTIAL.
- FAIL.
- NOT_VERIFIABLE.

## 5. Test data and cleanup gate

Verify:

- Unique data per test.
- Dynamic employee IDs.
- No dependency on existing shared employees.
- Cleanup registered before creation.
- Cleanup after failures.
- No deletion of unrelated data.
- No data leakage.
- Parallel execution safety.

Execute only against safe test environments.

## 6. Authentication and authorization gate

Verify:

- Admin login.
- ESS login.
- Correct employee association.
- Role-specific sessions.
- Direct URL access.
- Restricted functionality.
- API authorization.
- Session handling.

Menu visibility alone is not sufficient.

## 7. Security gate

Inspect:

- Source credentials.
- Environment files.
- GitHub Secrets references.
- Hardcoded tokens.
- Sensitive logging.
- Report exposure.
- Production safeguards.

Never print secret values.

Flag secrets that may have been committed historically.

Recommend rotation when exposure is suspected.

## 8. Playwright execution gate

Verify:

- Tests are discoverable.
- Tests run independently.
- Assertions are meaningful.
- Browser projects are configured correctly.
- Locators are stable.
- No unnecessary fixed sleeps.
- No intentional uncontrolled failures.
- Cleanup works.
- Retries are appropriate.
- Flaky tests are not hidden.

Use actual execution evidence.

Do not treat test discovery as a passing execution.

## 9. TypeScript and code quality gate

Inspect:

- strict TypeScript.
- Type errors.
- ESLint.
- Naming.
- SOLID.
- Duplicate methods.
- Unused code.
- Error handling.
- Logging.
- Hardcoded configuration.
- Maintainability.

Run supported commands where possible.

Potential commands:

```bash
npx tsc --noEmit
npx eslint .
```

Record actual exit codes.

## 10. Browser compatibility gate

Read playwright.config.ts.

Identify all configured projects.

Check that CI installs every configured browser.

Validate:

- Chromium.
- Firefox.
- WebKit.

Only evaluate browsers actually configured or explicitly required.

Do not report browser compatibility as VERIFIED without execution evidence.

## 11. CI/CD gate

Inspect:

- GitHub Actions syntax and configuration.
- Node version.
- Dependency installation.
- Caching.
- Browser installation.
- Environment variables.
- Secrets.
- Test execution.
- Parallelization.
- Sharding.
- Retries.
- Blob reports.
- Report merging.
- Artifact publishing.
- Failure behavior.

Ensure CI cannot appear green by silently ignoring failures.

Check that required quality gates are included.

## 12. Reporting gate

Verify:

- HTML report generation.
- JUnit output where required.
- Failure screenshots.
- Failure videos.
- Traces.
- Logs.
- Browser metadata.
- Environment metadata.
- Test tags.
- Artifact retention.

Check that actual files exist and correspond to the assessment run.

## 13. Regression gate

Compare the original and improved repository.

Check:

- Existing tests were not deleted to improve scores.
- Assertions were not weakened.
- Tests were not skipped without justification.
- Browser projects were not removed to hide failures.
- Production safeguards remain.
- Existing functionality remains.
- Dependencies were not unnecessarily changed.
- Unrelated code was not modified.
- CI failure detection remains enabled.

Flag artificial score inflation.

## 14. Recalculate the six-category score

Use the auditor's original scoring rubric.

| Category | Maximum |
|---|---:|
| Framework Architecture | 25 |
| Automation Coverage | 20 |
| Code Quality and Maintainability | 20 |
| Reporting and Observability | 15 |
| CI/CD Readiness | 10 |
| Documentation and Engineering Decisions | 10 |
| TOTAL | 100 |

Calculate the base score independently.

Calculate bonus separately out of 10.

Never add bonus points to the base score.

## 15. Score comparison

Compare:

- Original score.
- Improved score.
- Points recovered.
- Regressions.
- Remaining gaps.

Example:

| Category | Original | Final | Change |
|---|---:|---:|---:|
| Architecture | Actual | Actual | Actual |
| Automation | Actual | Actual | Actual |
| Code quality | Actual | Actual | Actual |
| Reporting | Actual | Actual | Actual |
| CI/CD | Actual | Actual | Actual |
| Documentation | Actual | Actual | Actual |
| Total | Actual | Actual | Actual |

Use actual assessment values.

Do not invent results.

## 16. Mandatory acceptance gate

All requirements must PASS:

1. Functional API automation.
2. Meaningful API assertions.
3. UI/API integration.
4. Secure credential management.
5. Reliable automatic cleanup.
6. Independent tests.
7. Correct authorization.
8. Trustworthy CI.
9. Browser installation.
10. TypeScript validation.
11. ESLint validation.
12. Failure diagnostics.

If any requirement FAILS, Senior-level status is FAIL.

If a mandatory requirement cannot be verified, Senior-level status cannot be PASS.

## 17. Final qualification rules

Return one of:

### SENIOR-LEVEL PASS

Requirements:

- Base score >= 85/100.
- Every mandatory requirement PASS.
- No unresolved critical security defects.
- No unresolved critical reliability defects.
- Sufficient runtime and implementation evidence.
- No artificial score inflation.

### NOT YET SENIOR-LEVEL

Use when:

- Base score is below 85.
- Any mandatory requirement fails.
- Critical defects remain.

### ASSESSMENT INCOMPLETE

Use when:

- Repository access is incomplete.
- Required source files are unavailable.
- Execution evidence is insufficient.
- Mandatory behavior cannot be verified.

## 18. Final validation report

Generate:

- reports/final-quality-gate.md
- reports/final-scorecard.json
- reports/final-mandatory-checks.md
- reports/regression-analysis.md
- reports/final-acceptance.md

Do not overwrite unrelated reports.

Include:

1. Executive summary.
2. Original score.
3. Final score.
4. Score recovery.
5. Six-category scorecard.
6. Mandatory requirements.
7. API verification.
8. Security verification.
9. CI/CD verification.
10. Browser verification.
11. Regression analysis.
12. Remaining risks.
13. Final qualification verdict.

## 19. Final response

Use this format:

# Final Framework Quality Assessment

Base score: XX/100

Bonus score: XX/10

Maturity: Actual maturity level

Qualification: SENIOR-LEVEL PASS / NOT YET SENIOR-LEVEL / ASSESSMENT INCOMPLETE

## Category scores

Show all six categories.

## Mandatory checks

Show PASS, FAIL, PARTIAL, or NOT_VERIFIABLE.

## Verified improvements

List only improvements supported by evidence.

## Remaining defects

List outstanding issues with file references.

## Regression analysis

Report whether existing functionality was preserved.

## Generated reports

List actual generated report paths.

## Final recommendation

Clearly state whether the framework has genuinely achieved 85+/100.

Never provide a false pass.