# OrangeHRM employee lifecycle test plan

## Scope

UI coverage for authentication and employee workflows, plus authenticated PIM API verification, at the configured `ORANGEHRM_BASE_URL`.

## Prerequisites

- Node.js 20+ and installed npm dependencies
- Chromium, Firefox, and WebKit installed with `npx playwright install`
- `.env` copied from `.env.example`
- `ORANGEHRM_ADMIN_USERNAME` and `ORANGEHRM_ADMIN_PASSWORD` configured for positive administrator scenarios
- Network access to the configured OrangeHRM instance

## Scenarios

| Scenario | Steps | Expected result |
|---|---|---|
| Successful login | Open login page, enter configured username/password, submit | User reaches the OrangeHRM Dashboard URL and the Dashboard heading is visible. |
| Invalid credentials | Open login page, enter deliberately invalid values, submit | User remains on the login URL and an authentication-related error is visible. |
| Empty credentials | Open login page, submit without entering values | Login page remains visible and both username/password fields show `Required` validation. |
| Employee creation and API verification | Create a uniquely identified employee as administrator, then query the PIM employees API using Playwright's authenticated API request context | Personal Details shows the generated employee name and the API response contains the generated employee ID. |
| API employee lifecycle | Create a uniquely identified employee through authenticated PIM API requests, verify it by ID, and allow fixture teardown to delete it | The API returns the created employee values and cleanup verifies it is absent. |
| Employee update | Create an isolated employee, update their name, and find the row by employee ID | Updated values appear on the details page and in the employee list. |
| Employee deletion | Create an isolated employee and delete it | Confirmation succeeds and the employee ID search returns no records. |
| Restricted-role navigation | Create an employee and an ESS user linked to that employee, log in as ESS, and verify PIM visibility | Dashboard is reachable, PIM navigation is absent, and direct PIM navigation does not render Employee Information. The ESS and employee records are cleaned up. |

## Test design

- Each test owns its browser page and uses unique employee data; lifecycle tests set up and clean up their own employee through a fixture.
- Locators are based on the verified accessible `Username`, `Password`, and `Login` controls.
- Assertions use Playwright web-first assertions; no fixed sleeps are used.
- Each lifecycle test creates a unique employee and removes only that record during fixture teardown.
- API checks use Playwright's authenticated `request` fixture and verify records by unique employee ID.
- The authentication setup project saves admin `storageState` under ignored `.auth/`; browser projects and request fixtures reuse it. Login tests explicitly use an empty state.
- Role coverage creates its own ESS user linked to the employee created by the test and cleans up both records.
- Credentials are read from environment variables/GitHub Secrets and are never embedded in test source.
- Tests use `@smoke`, `@regression`, `@lifecycle`, and `@role` tags for selection.

## Known limitations

- The public demo may be rate-limited, reset, or temporarily unavailable.
- The invalid-login message may vary by deployment or account-protection state; the page object accepts the observed OrangeHRM authentication/retry/restriction variants.
- Credential-dependent tests are skipped when administrator credentials are not configured; UI-only invalid and empty login checks still run.
- CI runs a 3-browser, 4-shard matrix and merges blob reports. It requires a dedicated isolated non-production target; do not use the shared demo for sharded mutations.
- The role test needs administrator credentials but creates its own ESS account. It checks UI navigation/route rendering only, not backend authorization.
- The OrangeHRM public demo is shared and may change its DOM or data; validate on a dedicated environment before running destructive workflows elsewhere.
