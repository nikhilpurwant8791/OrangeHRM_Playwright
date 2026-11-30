export const testAccounts = {
  dev: {
    account1: {
      username: process.env.ORANGEHRM_ADMIN_USERNAME ?? '',
      password: process.env.ORANGEHRM_ADMIN_PASSWORD ?? '',
    },
  },
  demo: {
    account1: {
      username: process.env.ORANGEHRM_ADMIN_USERNAME || 'Admin',
      password: process.env.ORANGEHRM_ADMIN_PASSWORD || 'admin123',
    },
  },
  prod: {
    account1: {
      username: process.env.ORANGEHRM_ADMIN_USERNAME ?? '',
      password: process.env.ORANGEHRM_ADMIN_PASSWORD ?? '',
    },
  },
} as const;
