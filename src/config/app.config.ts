export const appConfig = {
  name: 'AKHILAM PSC',
  tagline: 'LEARNING APP',
  version: '1.0.0',
  scheme: 'akhilampsc',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
  requestTimeoutMs: 12000,
} as const;
