export const ENVIRONMENTS = ['dev', 'demo', 'prod'] as const;

export type Environment = (typeof ENVIRONMENTS)[number];

export const DEFAULT_BASE_URL = 'https://opensource-demo.orangehrmlive.com';

function isEnvironment(environment: string): environment is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(environment);
}

export function getEnvironment(): Environment {
  const environment = process.env.ENV ?? process.env.ORANGEHRM_ENV ?? 'demo';

  if (!isEnvironment(environment)) {
    throw new Error(`Unsupported ENV "${environment}". Use ${ENVIRONMENTS.join(', ')}.`);
  }

  return environment;
}

export function getBaseURL(): string {
  return process.env.ORANGEHRM_BASE_URL || DEFAULT_BASE_URL;
}

export function isPublicDemo(baseURL: string): boolean {
  return new URL(baseURL).origin === new URL(DEFAULT_BASE_URL).origin;
}
