import pkg from '../../package.json';

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

function deriveHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '127.0.0.1';
  }
}

export const appConfig = {
  name: 'AKHILAM PSC',
  tagline: 'LEARNING APP',
  installedVersion: pkg.version ?? '1.0.0',
  supportedSchemaVersion: '1',
  scheme: 'akhilampsc',
  apiBaseUrl,
  requestTimeoutMs: 12000,
  reverb: {
    host: process.env.EXPO_PUBLIC_REVERB_HOST ?? deriveHost(apiBaseUrl),
    port: Number(process.env.EXPO_PUBLIC_REVERB_PORT ?? 8080),
    scheme: (process.env.EXPO_PUBLIC_REVERB_SCHEME ?? (apiBaseUrl.startsWith('https') ? 'wss' : 'ws')) as 'ws' | 'wss',
    appKey: process.env.EXPO_PUBLIC_REVERB_APP_KEY ?? 'akhilam-reverb-key',
  },
} as const;
