import pkg from '../../package.json';

export const appConfig = {
  name: 'AKHILAM PSC',
  tagline: 'LEARNING APP',
  installedVersion: pkg.version ?? '1.0.0',
  supportedSchemaVersion: '1',
  scheme: 'akhilampsc',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://akhilam-psc.test',
  requestTimeoutMs: 12000,
} as const;
