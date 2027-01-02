import { Platform } from 'react-native';
import { appConfig } from '../config/app.config';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../stores/authStore';
import type { ApiError, ApiSuccessEnvelope } from '../types';
import { createIdempotencyKey } from '../utils/actionGuard';

export type RequestOptions<T> = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  auth?: boolean;
  idempotencyKey?: string;
  /** Controls in-flight request deduplication. Defaults to true for GET and critical mutations. */
  dedupe?: boolean;
  skipRefresh?: boolean;
  validate?: (payload: unknown) => T;
};

const IDEMPOTENT_MUTATION_PATTERNS: readonly RegExp[] = [
  /\/mock-exams\/[^/]+\/start$/,
  /\/mock-exam-attempts\/[^/]+\/submit$/,
  /\/daily-quiz\/[^/]+\/submit$/,
  /\/topic-quizzes\/generate$/,
  /\/topic-quizzes\/[^/]+\/submit$/,
  /\/sync\/batch$/,
  /\/user\/account-deletion$/,
  /\/user\/data-export$/,
  /\/questions\/[^/]+\/reports$/,
  /\/community\/threads$/,
  /\/communities$/,
  /\/communities\/[^/]+\/messages$/,
  /\/communities\/[^/]+\/posts$/,
  /\/posts\/[^/]+\/replies$/,
  /\/reports$/,
];

const inFlightRequests = new Map<string, Promise<unknown>>();

function isCriticalIdempotentMutation(method: string, path: string): boolean {
  if (method === 'GET' || method === 'HEAD') {
    return false;
  }
  const cleanPath = path.split('?')[0].replace(/\/+$/, '');
  return IDEMPOTENT_MUTATION_PATTERNS.some((pattern) => pattern.test(cleanPath));
}

function buildDedupeKey(
  method: string,
  url: string,
  userId: string | number | null | undefined,
  body: unknown,
  idempotencyKey?: string,
): string | null {
  if (body instanceof FormData) {
    return null;
  }
  const actor = userId ? String(userId) : 'anon';
  let bodyPart = '';
  if (body !== undefined) {
    try {
      bodyPart = JSON.stringify(body);
    } catch {
      return null;
    }
  }
  const keyPart = idempotencyKey ? `|ik:${idempotencyKey}` : '';
  return `${actor}|${method}|${url}|${bodyPart}${keyPart}`;
}

const HTTP_ERROR_MESSAGES: Record<number, { code: string; message: string }> = {
  401: { code: 'UNAUTHORIZED', message: 'Your session is invalid or expired. Please sign in again.' },
  403: { code: 'FORBIDDEN', message: 'Access to this resource is not permitted.' },
  404: { code: 'NOT_FOUND', message: 'Requested resource was not found.' },
  409: { code: 'CONFLICT', message: 'This request conflicts with an existing submission.' },
  422: { code: 'VALIDATION_ERROR', message: 'Please check the highlighted fields and try again.' },
  429: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a moment and retry.' },
  500: { code: 'SERVER_ERROR', message: 'Server error encountered. Please try again shortly.' },
  503: { code: 'MAINTENANCE', message: 'Service is temporarily unavailable. Please try again shortly.' },
};

function parseServerErrorPayload(
  payload: unknown,
  status: number,
): { code: string; message: string; fieldErrors?: Record<string, string[]>; requestId?: string } | null {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  const errorObj = record.error && typeof record.error === 'object' ? (record.error as Record<string, unknown>) : null;
  const metaObj = record.meta && typeof record.meta === 'object' ? (record.meta as Record<string, unknown>) : null;

  const rawDetails = errorObj?.details ?? record.errors;
  let fieldErrors: Record<string, string[]> | undefined;
  if (rawDetails && typeof rawDetails === 'object' && !Array.isArray(rawDetails)) {
    const parsed: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(rawDetails as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        const msgs = val.filter((v): v is string => typeof v === 'string');
        if (msgs.length > 0) parsed[key] = msgs;
      } else if (typeof val === 'string' && val.trim()) {
        parsed[key] = [val];
      }
    }
    if (Object.keys(parsed).length > 0) {
      fieldErrors = parsed;
    }
  }

  const code =
    typeof errorObj?.code === 'string' && errorObj.code.trim()
      ? errorObj.code
      : HTTP_ERROR_MESSAGES[status]?.code ?? `HTTP_${status}`;
  const message =
    typeof record.message === 'string' && record.message.trim()
      ? record.message
      : HTTP_ERROR_MESSAGES[status]?.message ?? `Request failed with status ${status}.`;
  const requestId = typeof metaObj?.request_id === 'string' ? metaObj.request_id : undefined;

  return { code, message, fieldErrors, requestId };
}

export function normalizeApiError(error: unknown, status = 0): ApiError {
  if (error && typeof error === 'object' && 'isNetworkError' in error && 'code' in error) {
    return error as ApiError;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return {
        status: 408,
        code: 'REQUEST_TIMEOUT',
        message: 'The request timed out. Please check your connection and retry.',
        isNetworkError: true,
      };
    }

    if (
      error.message === 'INVALID_JSON' ||
      error.message === 'INVALID_BOOTSTRAP_PAYLOAD' ||
      error.message === 'INVALID_BOOTSTRAP_ENVELOPE' ||
      error.message === 'MISSING_BOOTSTRAP_FIELDS' ||
      error.message === 'INVALID_BOOTSTRAP_FIELD_TYPES'
    ) {
      return {
        status: status || 502,
        code: error.message,
        message: 'Received an unexpected response format from the server.',
        isNetworkError: false,
      };
    }

    if (error.message === 'UNSUPPORTED_SCHEMA_VERSION') {
      return {
        status: status || 426,
        code: 'UNSUPPORTED_SCHEMA_VERSION',
        message: 'App schema is outdated. Please update the application.',
        isNetworkError: false,
      };
    }
  }

  const mapped = HTTP_ERROR_MESSAGES[status];
  if (mapped) {
    return {
      status,
      code: mapped.code,
      message: mapped.message,
      isNetworkError: false,
    };
  }

  return {
    status,
    code: status > 0 ? `HTTP_${status}` : 'NETWORK_ERROR',
    message:
      status > 0
        ? `Request failed with status ${status}. Please try again.`
        : 'No internet connection or server unreachable. Please retry.',
    isNetworkError: status === 0,
  };
}

function buildUrl(path: string, query?: RequestOptions<unknown>['query']): string {
  const base = appConfig.apiBaseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!query) return `${base}${normalizedPath}`;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${base}${normalizedPath}?${qs}` : `${base}${normalizedPath}`;
}

let inFlightRefresh: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    const auth = useAuthStore.getState();
    if (!auth.refreshToken) {
      return false;
    }
    const deviceUuid = auth.deviceUuid ?? (await auth.ensureDeviceUuid());
    try {
      const response = await apiRequest<
        ApiSuccessEnvelope<{ access_token: string; refresh_token: string; expires_in: number }>
      >('/api/v1/auth/token/refresh', {
        method: 'POST',
        auth: false,
        skipRefresh: true,
        body: {
          refresh_token: auth.refreshToken,
          device_uuid: deviceUuid,
        },
      });
      await auth.updateTokens({
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        expiresInSeconds: response.data.expires_in,
      });
      return true;
    } catch {
      await auth.clearSession();
      return false;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export async function apiRequest<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  if (!appConfig.apiBaseUrl) {
    throw normalizeApiError(new Error('API base URL is not configured'), 0);
  }

  const method = (options.method ?? 'GET').toUpperCase() as NonNullable<RequestOptions<T>['method']>;
  const fullUrl = buildUrl(path, options.query);
  const authState = useAuthStore.getState();
  const isCriticalMutation = isCriticalIdempotentMutation(method, path);
  const shouldDedupe =
    options.dedupe !== false &&
    (method === 'GET' || isCriticalMutation || Boolean(options.idempotencyKey));
  const resolvedIdempotencyKey =
    options.idempotencyKey ?? (isCriticalMutation ? createIdempotencyKey('akh') : undefined);

  const dedupeKey = shouldDedupe
    ? buildDedupeKey(method, fullUrl, authState.user?.id, options.body, options.idempotencyKey)
    : null;

  if (dedupeKey && inFlightRequests.has(dedupeKey)) {
    return inFlightRequests.get(dedupeKey) as Promise<T>;
  }

  const execute = async (): Promise<T> => {
    const currentAuth = useAuthStore.getState();
    const appState = useAppStore.getState();
    const deviceUuid =
      currentAuth.deviceUuid ?? (await currentAuth.ensureDeviceUuid().catch(() => null));
    const useAuth = options.auth !== false && Boolean(currentAuth.accessToken);
    const platformName = Platform.OS === 'ios' ? 'ios' : 'android';

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Accept-Language': appState.language || 'en',
      'X-App-Platform': platformName,
      'X-App-Version': appConfig.installedVersion,
      ...(deviceUuid ? { 'X-Device-Id': deviceUuid } : {}),
      ...(resolvedIdempotencyKey ? { 'Idempotency-Key': resolvedIdempotencyKey } : {}),
      ...options.headers,
    };

    if (options.body !== undefined && !(options.body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
    }

    if (useAuth && currentAuth.accessToken && !headers.Authorization) {
      headers.Authorization = `Bearer ${currentAuth.accessToken}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? appConfig.requestTimeoutMs,
    );

    try {
      const response = await fetch(fullUrl, {
        method,
        headers,
        body:
          options.body === undefined
            ? undefined
            : options.body instanceof FormData
              ? options.body
              : JSON.stringify(options.body),
        signal: controller.signal,
      });

      if (
        response.status === 401 &&
        !options.skipRefresh &&
        options.auth !== false &&
        currentAuth.refreshToken &&
        !path.includes('/auth/token/refresh')
      ) {
        clearTimeout(timeoutId);
        const refreshed = await tryRefreshSession();
        if (refreshed) {
          return apiRequest<T>(path, {
            ...options,
            idempotencyKey: resolvedIdempotencyKey,
            dedupe: false,
            skipRefresh: true,
          });
        }
      }

      let json: unknown;
      try {
        json = await response.json();
      } catch {
        if (!response.ok) {
          throw normalizeApiError(new Error(`HTTP ${response.status}`), response.status);
        }
        throw normalizeApiError(new Error('INVALID_JSON'), response.status);
      }

      if (!response.ok) {
        const parsed = parseServerErrorPayload(json, response.status);
        if (parsed) {
          const apiError: ApiError = {
            status: response.status,
            code: parsed.code,
            message: parsed.message,
            isNetworkError: false,
            fieldErrors: parsed.fieldErrors,
            requestId: parsed.requestId,
          };
          throw apiError;
        }
        throw normalizeApiError(new Error(`HTTP ${response.status}`), response.status);
      }

      return options.validate ? options.validate(json) : (json as T);
    } catch (error) {
      throw normalizeApiError(error);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const promise = execute();
  if (dedupeKey) {
    inFlightRequests.set(dedupeKey, promise);
    const cleanup = () => {
      if (inFlightRequests.get(dedupeKey) === promise) {
        inFlightRequests.delete(dedupeKey);
      }
    };
    promise.then(cleanup, cleanup);
  }
  return promise;
}

export function unwrapData<T>(envelope: ApiSuccessEnvelope<T>): T {
  return envelope.data;
}
