import type { APIRequestContext, APIResponse } from '@playwright/test';

export class OrangeHrmApi {
  constructor(private readonly request: APIRequestContext) {}

  async findEmployeeById(employeeId: string): Promise<APIResponse> {
    return this.request.get('/web/index.php/api/v2/pim/employees', {
      params: {
        employeeId,
        limit: 50,
        offset: 0,
      },
    });
  }
}
