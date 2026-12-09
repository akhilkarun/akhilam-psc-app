import { appConfig } from '../config/app.config';
import type { ApiError } from '../types';

export type RequestOptions<T> = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  validate?: (payload: unknown) => T;
};

export function normalizeApiError(error: unknown, status = 0): ApiError {
  if (error && typeof error === 'object' && 'isNetworkError' in error && 'code' in error) {
    return error as ApiError;
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return {
      status: 408,
      code: 'REQUEST_TIMEOUT',
      message: 'The request timed out. Please check your connection and retry.',
      isNetworkError: true,
    };
  }

  return {
    status,
    code: status > 0 ? `HTTP_${status}` : 'NETWORK_ERROR',
    message: 'Unable to complete the request right now. Please try again.',
    isNetworkError: status === 0,
  };
}

export async function apiRequest<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  if (!appConfig.apiBaseUrl) {
    throw normalizeApiError(new Error('API base URL is not configured'), 0);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? appConfig.requestTimeoutMs,
  );

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw normalizeApiError(new Error(`HTTP ${response.status}`), response.status);
    }

    const json: unknown = await response.json();
    return options.validate ? options.validate(json) : (json as T);
  } catch (error) {
    throw normalizeApiError(error);
  } finally {
    clearTimeout(timeoutId);
  }
}
