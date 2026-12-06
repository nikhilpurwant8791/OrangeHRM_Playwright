import { expect, test } from '../../fixtures/test';
import { parseEmployeeCollection } from '../../api/OrangeHrmApi';

test(
  'verifies an API-created employee and removes it during fixture teardown',
  { tag: ['@regression', '@api', '@lifecycle'] },
  async ({ orangeHrmApi, apiEmployee }) => {
    const response = await orangeHrmApi.findEmployeeById(apiEmployee.employeeId);
    expect(
      response.ok(),
      `Employee API lookup returned ${response.status()} ${response.statusText()}`,
    ).toBe(true);

    expect(parseEmployeeCollection(await response.json())).toContainEqual(
      expect.objectContaining({
        employeeId: apiEmployee.employeeId,
        firstName: apiEmployee.firstName,
        lastName: apiEmployee.lastName,
      }),
    );
  },
);
