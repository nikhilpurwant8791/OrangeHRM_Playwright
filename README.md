# OrangeHRM Playwright Automation

Playwright + TypeScript UI automation for OrangeHRM. This guide covers setup, environment selection, common test commands, reports, and the repository layout.

## Prerequisites

- Node.js 20 or newer
- npm
- Network access to the configured OrangeHRM environment

## Quick setup

From the repository root, install the locked dependencies and all browsers configured in Playwright:

```bash
npm ci
npx playwright install
```

On Linux CI agents, install browser system dependencies as well:

```bash
npx playwright install --with-deps
```

## Framework structure

```text
.
├── .github/
│   ├── skills/playwright-automation/  # Repository-specific automation guidance
│   └── workflows/playwright.yml      # GitHub Actions workflow
├── docs/
│   └── test-plan.md                  # Test plan
├── api/
│   └── OrangeHrmApi.ts               # Authenticated PIM API requests
├── components/
│   └── SidePanel.ts                  # Shared Admin and PIM navigation
├── config/
│   └── environment.ts                # Environment selection and target URL
├── fixtures/
│   ├── test.ts                       # Environment-aware Playwright fixture
│   └── testAccounts.ts               # Account data by environment
├── pages/
│   ├── BasePage.ts                   # Shared page and side-panel component
│   ├── AdminUserManagementPage.ts    # Admin account management interactions
│   ├── EmployeeManagementPage.ts     # PIM employee interactions
│   ├── LoginPage.ts                  # Login actions and locators
│   └── LogoutPage.ts                 # Logout actions
├── tests/
│   ├── auth/login.spec.ts            # Login, validation, and logout tests
│   ├── auth.setup.ts                 # Administrator login and storageState setup
│   ├── api/employee-api.spec.ts      # API employee creation, verification, cleanup
│   └── employee/
│       ├── employee-lifecycle.spec.ts
│       └── role-access.spec.ts       # ESS account and restricted-navigation checks
├── utils/
│   └── employeeTestData.ts           # Unique employee test data
├── .env.example                      # Example environment variables
├── .env.dev                          # Dev profile
├── .env.demo                         # Demo profile
├── .env.prod                         # Prod profile
├── package.json                      # Commands and dependencies
├── package-lock.json                 # Locked dependency versions
├── playwright.config.ts              # Browser, reporter, and failure artifact config
└── tsconfig.json                     # TypeScript configuration
```

Tests contain scenario intent and verify business outcomes; page objects encapsulate reusable interactions and UI-state waits; shared navigation is composed into the Admin and PIM pages; fixtures supply environment-specific accounts; utilities generate test data.

The employee fixture owns employee creation and cleanup. The role-access test uses a dependent ESS-user fixture, so the ESS account is removed before its linked employee during teardown, including when test assertions fail.

## Configure the target and accounts

Credentials are read only from `ORANGEHRM_ADMIN_USERNAME` and `ORANGEHRM_ADMIN_PASSWORD`; no account values are hardcoded. Set these in your ignored local `.env` file or shell. CI reads them from GitHub Actions Secrets. The role-access spec creates its own ESS user linked to a unique employee; a separate ESS account is not required.

Environment selection precedence is `ENV`, then `ORANGEHRM_ENV`, then `demo`. The `.env.dev`, `.env.demo`, and `.env.prod` profile files provide their environment label and base URL. Review the selected profile before running tests and override `ORANGEHRM_BASE_URL` when targeting another authorized deployment.

For local runs, set the admin credentials in `.env` (copied from `.env.example`) or in your shell. The setup project validates saved browser state under the ignored `.auth/` directory and reuses it when the administrator session is still valid. If the state is missing or expired, it logs in with the configured credentials and refreshes the saved state. A saved session can also be reused when credentials are not currently configured; if it is expired, configure credentials to refresh it.

On PowerShell, copy the example, enter your authorized test account locally, then run the login spec:

```powershell
Copy-Item .env.example .env
# Set ORANGEHRM_ADMIN_USERNAME and ORANGEHRM_ADMIN_PASSWORD in the local .env file.
npm.cmd run test:demo -- tests\auth\login.spec.ts
```

The successful-login test starts with empty storage state and submits the configured credentials; it does not rely on the saved setup session.

For the public demo, the profile selects the demo URL. Configure administrator credentials in the ignored local `.env` file or shell to run login and authenticated scenarios:

```powershell
npm.cmd run test:demo -- --ui
```

The demo command loads `.env.demo` for the target URL. A valid saved session can be reused without credentials, but an expired session requires credentials to refresh. Public demo mutations affect a shared tenant; use a dedicated non-production environment for lifecycle/API runs.

The employee lifecycle creates, updates, and deletes records and is skipped for `prod`. The public demo is shared and may be reset or rate-limited; prefer a dedicated test tenant for state-changing tests.

## Run tests

Headless is the default. Commands below use npm scripts, which work in PowerShell, Command Prompt, macOS, and Linux.

### Run the complete suite by environment

| Environment | Command |
|---|---|
| Dev | `npm run test:dev` |
| Demo | `npm run test:demo` |
| Prod | `npm run test:prod` |

On Windows PowerShell, use `npm.cmd` if PowerShell blocks the `npm.ps1` shim:

```powershell
npm.cmd run test:dev
npm.cmd run test:demo
npm.cmd run test:prod
```

These profile scripts load `.env.dev`, `.env.demo`, or `.env.prod`. To run the default profile without a named environment, use `npm test`.

### Browser display and UI Mode

Append the Playwright option after `--`:

```powershell
# Headed browser
npm.cmd run test:demo -- --headed

# Playwright UI Mode
npm.cmd run test:demo -- --ui
```

Use the corresponding `test:dev` or `test:prod` script to select another profile. Direct environment-variable syntax is also available:

```powershell
$env:ENV="demo"; npx.cmd playwright test
$env:ENV="demo"; npx.cmd playwright test --headed
$env:ENV="demo"; npx.cmd playwright test --ui
Remove-Item Env:ENV
```

Bash, macOS, and Linux can use:

```bash
ENV=demo npx playwright test
ENV=demo npx playwright test --headed
ENV=demo npx playwright test --ui
```

### Run a spec, browser, or tag selection

```powershell
# Specific specs
npm.cmd run test:demo -- tests\auth\login.spec.ts
npm.cmd run test:demo -- tests\employee\employee-lifecycle.spec.ts
npm.cmd run test:demo -- tests\api\employee-api.spec.ts

# One browser project
npm.cmd run test:demo -- --project=chromium

# Tag filters
npm.cmd run test:smoke
npm.cmd run test:regression
npm.cmd run test:api
npm.cmd run test:lifecycle
npm.cmd run test:role
```

The `test:role` script selects tests tagged `@role`. There are currently no intentional-failure tests; if an expected failure is introduced, mark it explicitly with Playwright's `test.fail` and document the tracked defect.

## Type checking and reports

```powershell
# TypeScript validation
npm.cmd run typecheck

# Open the most recently generated HTML report
npm.cmd run report
```

Playwright targets Chromium, Firefox, and WebKit. Install all configured browsers with `npx playwright install`. Local runs generate HTML and JUnit reports; CI shards produce blob reports which are merged into one HTML report. Failure screenshots, videos, and traces are written under `test-results/run/`.

Generated reports, auth state, and test results are ignored by Git. CI uploads the merged HTML report and shard blobs as artifacts.

## CI

GitHub Actions runs a 3-browser × 4-shard matrix on pushes, pull requests, and manual dispatch, installs all configured browsers, and merges Playwright blob reports. It type-checks, caches npm dependencies, fails CI when a retry masks a flaky test, and captures a trace on the first retry. Manual dispatch can select all, smoke, regression, API, lifecycle, or role tests.

CI requires an isolated non-production `ORANGEHRM_BASE_URL` repository variable, the `ORANGEHRM_ALLOW_MUTATIONS=true` repository variable, and administrator credentials in GitHub Secrets. The workflow fails before test execution if it detects the public demo or production host. Configure these values before enabling CI; never point the shard matrix at a shared public tenant.

There is no `Jenkinsfile` in the repository. For Jenkins, use a Node.js 20+ Linux agent with the required Playwright browsers and system dependencies, run `npm ci`, `npm run typecheck`, then the intended test command, and archive `playwright-report/**` and `test-results/**` even when tests fail. Map Jenkins Credentials to the admin environment variables.

## Troubleshooting

- If PowerShell blocks `npm` or `npx`, use `npm.cmd` or `npx.cmd`.
- If a browser is missing, run `npx playwright install`; on Linux CI, use `npx playwright install --with-deps`.
- If login fails, confirm that the selected profile, account values, and `ORANGEHRM_BASE_URL` match an authorized environment.
- For failed tests, inspect the HTML report and the associated screenshot, video, and trace in `test-results/`.
- Never commit real passwords, authentication state, or sensitive report artifacts.


------
Prompt to check framework
Act as my Enterprise Playwright Automation Architect.

Use all three repository skills:

playwright-enterprise-framework-auditor
playwright-framework-improver
playwright-quality-gate-validator
Repository: OrangeHRM_Playwright

Operating mode: BOTH (Audit + Improve)

Target: Minimum verified base score of 85/100.

First:

Perform a complete audit.
Execute all 15 specialist assessments.
Generate the baseline reports.
Identify all mandatory requirement failures.
Calculate the baseline score.
Second:

Prepare a prioritized remediation roadmap.
Show affected files and expected outcomes.
Ask for approval before modifying files.
Implement approved improvements incrementally.
Preserve existing working functionality.
Third:

Execute relevant tests and validation.
Independently verify all mandatory requirements.
Recalculate the six-category score.
Generate final reports.
Do not delete failing tests, weaken assertions, hide defects, or manipulate scores to achieve 85%.

Only declare SENIOR-LEVEL PASS if the base score is at least 85/100 and every mandatory requirement is verified PASS.