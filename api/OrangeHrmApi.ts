import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { EmployeeTestData } from '../utils/employeeTestData';

export interface EmployeeApiRecord extends Omit<EmployeeTestData, 'employeeId'> {
  employeeId: string | null;
  empNumber: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isEmployeeApiRecord(value: unknown): value is EmployeeApiRecord {
  return (
    isRecord(value) &&
    typeof value.empNumber === 'number' &&
    (typeof value.employeeId === 'string' || value.employeeId === null) &&
    typeof value.firstName === 'string' &&
    typeof value.lastName === 'string'
  );
}

export function parseEmployeeCollection(payload: unknown): EmployeeApiRecord[] {
  if (!isRecord(payload) || !Array.isArray(payload.data) || !payload.data.every(isEmployeeApiRecord)) {
    throw new Error('PIM employee collection response has an unexpected shape.');
  }
  return payload.data;
}

export function parseEmployeeRecord(payload: unknown): EmployeeApiRecord {
  if (
    !isRecord(payload) ||
    !isEmployeeApiRecord(payload.data) ||
    typeof payload.data.employeeId !== 'string'
  ) {
    throw new Error('PIM employee response has an unexpected shape.');
  }
  return payload.data;
}

export class OrangeHrmApi {
  constructor(private readonly request: APIRequestContext) {}

  async createEmployee(employee: EmployeeTestData): Promise<APIResponse> {
    return this.request.post('/web/index.php/api/v2/pim/employees', {
      data: {
        employeeId: employee.employeeId,
        firstName: employee.firstName,
        lastName: employee.lastName,
        middleName: '',
        empPicture: null,
      },
    });
  }

  async findEmployeeById(employeeId: string): Promise<EmployeeApiRecord | undefined> {
    const limit = 50;
    let offset = 0;

    while (true) {
      const response = await this.request.get('/web/index.php/api/v2/pim/employees', {
        params: { limit, offset },
      });
      if (!response.ok()) {
        throw new Error(
          `Employee API lookup returned ${response.status()} ${response.statusText()}.`,
        );
      }

      const employees = parseEmployeeCollection(await response.json());
      const employee = employees.find((record) => record.employeeId === employeeId);
      if (employee || employees.length < limit) return employee;
      offset += employees.length;
    }
  }

  async deleteEmployee(empNumber: number): Promise<APIResponse> {
    return this.request.delete('/web/index.php/api/v2/pim/employees', {
      data: { ids: [String(empNumber)] },
    });
  }
}
