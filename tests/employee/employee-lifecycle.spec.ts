import { test, expect } from '../../fixtures/test';

test.describe('admin employee lifecycle', () => {
  test(
    'can create an employee',
    { tag: ['@regression', '@lifecycle'] },
    async ({ page, employeePage, employee, orangeHrmApi }) => {
      await test.step('Verify the created employee details', async () => {
        await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
        await expect(employeePage.firstNameInput).toHaveValue(employee.firstName);
        await expect(employeePage.lastNameInput).toHaveValue(employee.lastName);
      });

      await test.step('Verify the created employee through the PIM API', async () => {
        const response = await orangeHrmApi.findEmployeeById(employee.employeeId);
        expect(
          response.ok(),
          `Employee API returned ${response.status()} ${response.statusText()}`,
        ).toBe(true);

        const payload: unknown = await response.json();
        expect(payload).toMatchObject({
          data: expect.arrayContaining([
            expect.objectContaining({ employeeId: employee.employeeId }),
          ]),
        });
      });
    },
  );

  test(
    'can update an employee',
    { tag: ['@regression', '@lifecycle'] },
    async ({ employeePage, employee }) => {
      const updatedFirstName = `${employee.firstName}Updated`;
      const updatedLastName = `${employee.lastName}Updated`;

      await test.step('Update employee name', async () => {
        await employeePage.updateEmployee(updatedFirstName, updatedLastName);
        await expect(employeePage.successToast).toContainText(/Successfully Updated/i);
        await expect(employeePage.firstNameInput).toHaveValue(updatedFirstName, { timeout: 50000 });
        await expect(employeePage.lastNameInput).toHaveValue(updatedLastName, { timeout: 50000 });
      });

      await test.step('Verify the updated employee in the list', async () => {
        await employeePage.openEmployeeList();
        await employeePage.searchEmployee(employee.employeeId);
        await expect(employeePage.employeeRows.filter({ hasText: employee.employeeId })).toContainText(
          `${updatedFirstName} ${updatedLastName}`,
        );
      });
    },
  );

  test(
    'can delete an employee',
    { tag: ['@regression', '@lifecycle'] },
    async ({ employeePage, employee }) => {
      const deleted = await employeePage.deleteEmployeeIfPresent(employee.employeeId);
      expect(deleted).toBe(true);
      await expect(employeePage.successToast).toContainText(/Successfully Deleted/i);
      await expect(employeePage.noRecordsMessage).toBeVisible();
    },
  );
});
