import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'akhilam_access_token';
const REFRESH_TOKEN_KEY = 'akhilam_refresh_token';
const DEVICE_UUID_KEY = 'akhilam_device_uuid';

const memoryStore = new Map<string, string>();

type SecureStoreModule = {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  deleteItemAsync: (key: string) => Promise<void>;
};

let cachedSecureStore: SecureStoreModule | null | undefined;

async function getSecureStore(): Promise<SecureStoreModule | null> {
  if (cachedSecureStore !== undefined) {
    return cachedSecureStore;
  }

  if (Platform.OS === 'web') {
    cachedSecureStore = null;
    return null;
  }

  try {
    const mod = await import('expo-secure-store');
    if (typeof mod.getItemAsync === 'function') {
      cachedSecureStore = mod;
      return mod;
    }
  } catch {
    // Running in Node test environment or without native SecureStore
  }

  cachedSecureStore = null;
  return null;
}

async function readSecureItem(key: string): Promise<string | null> {
  const store = await getSecureStore();
  if (store) {
    try {
      return await store.getItemAsync(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  return memoryStore.get(key) ?? null;
}

async function writeSecureItem(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  const store = await getSecureStore();
  if (store) {
    try {
      await store.setItemAsync(key, value);
    } catch {
      // Fallback kept in memoryStore for current process
    }
  }
}

async function deleteSecureItem(key: string): Promise<void> {
  memoryStore.delete(key);
  const store = await getSecureStore();
  if (store) {
    try {
      await store.deleteItemAsync(key);
    } catch {
      // Ignore native delete error
    }
  }
}

export function generateUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0;
    const val = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

export async function getOrCreateDeviceUuid(): Promise<string> {
  const existing = await readSecureItem(DEVICE_UUID_KEY);
  if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) {
    return existing;
  }
  const fresh = generateUuidV4();
  await writeSecureItem(DEVICE_UUID_KEY, fresh);
  return fresh;
}

export async function saveSessionTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    writeSecureItem(ACCESS_TOKEN_KEY, accessToken),
    writeSecureItem(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

export async function loadSessionTokens(): Promise<{ accessToken: string | null; refreshToken: string | null }> {
  const [accessToken, refreshToken] = await Promise.all([
    readSecureItem(ACCESS_TOKEN_KEY),
    readSecureItem(REFRESH_TOKEN_KEY),
  ]);
  return { accessToken, refreshToken };
}

export async function clearSessionTokens(): Promise<void> {
  await Promise.all([
    deleteSecureItem(ACCESS_TOKEN_KEY),
    deleteSecureItem(REFRESH_TOKEN_KEY),
  ]);
}
