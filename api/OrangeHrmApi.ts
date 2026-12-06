import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { EmployeeTestData } from '../utils/employeeTestData';

export interface EmployeeApiRecord extends EmployeeTestData {
  empNumber: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isEmployeeApiRecord(value: unknown): value is EmployeeApiRecord {
  return (
    isRecord(value) &&
    typeof value.empNumber === 'number' &&
    typeof value.employeeId === 'string' &&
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
  if (!isRecord(payload) || !isEmployeeApiRecord(payload.data)) {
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

  async findEmployeeById(employeeId: string): Promise<APIResponse> {
    return this.request.get('/web/index.php/api/v2/pim/employees', {
      params: {
        employeeId,
        limit: 50,
        offset: 0,
      },
    });
  }

  async deleteEmployee(empNumber: number): Promise<APIResponse> {
    return this.request.delete('/web/index.php/api/v2/pim/employees', {
      data: { ids: [String(empNumber)] },
    });
  }
}
