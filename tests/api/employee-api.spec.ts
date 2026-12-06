import { expect, test } from '../../fixtures/test';

test(
  'verifies an API-created employee and removes it during fixture teardown',
  { tag: ['@regression', '@api', '@lifecycle'] },
  async ({ orangeHrmApi, apiEmployee }) => {
    expect(await orangeHrmApi.findEmployeeById(apiEmployee.employeeId)).toMatchObject({
      employeeId: apiEmployee.employeeId,
      firstName: apiEmployee.firstName,
      lastName: apiEmployee.lastName,
    });
  },
);
