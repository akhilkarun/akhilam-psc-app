import { apiRequest, normalizeApiError } from '../apiClient';

describe('apiClient error normalization and HTTP status handling', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it.each([
    [400, 'HTTP_400'],
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [409, 'CONFLICT'],
    [422, 'VALIDATION_ERROR'],
    [429, 'RATE_LIMITED'],
    [500, 'SERVER_ERROR'],
    [503, 'MAINTENANCE'],
  ])('normalizes HTTP %i responses into structured ApiError', (status, expectedCode) => {
    const err = normalizeApiError(new Error(`HTTP ${status}`), status);
    expect(err.status).toBe(status);
    expect(err.code).toBe(expectedCode);
    expect(err.isNetworkError).toBe(false);
    expect(err.message.length).toBeGreaterThan(0);
  });

  it('normalizes AbortError timeouts to HTTP 408 REQUEST_TIMEOUT', () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    const err = normalizeApiError(abortErr);
    expect(err.status).toBe(408);
    expect(err.code).toBe('REQUEST_TIMEOUT');
    expect(err.isNetworkError).toBe(true);
  });

  it('normalizes offline/network failures to status 0 NETWORK_ERROR', () => {
    const err = normalizeApiError(new Error('Network request failed'), 0);
    expect(err.status).toBe(0);
    expect(err.code).toBe('NETWORK_ERROR');
    expect(err.isNetworkError).toBe(true);
  });

  it('preserves server validation fieldErrors on HTTP 422', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        success: false,
        message: 'Validation failed.',
        error: {
          code: 'VALIDATION_FAILED',
          details: { password: ['The password field is required.'] },
        },
        meta: { request_id: 'req-422-test' },
      }),
    }) as unknown as typeof fetch;

    await expect(apiRequest('/api/v1/user/account-deletion', { method: 'POST', auth: false })).rejects.toMatchObject({
      status: 422,
      code: 'VALIDATION_FAILED',
      message: 'Validation failed.',
      fieldErrors: { password: ['The password field is required.'] },
      requestId: 'req-422-test',
    });
  });

  it('handles HTTP 500 with non-JSON body without crashing', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('Unexpected token <');
      },
    }) as unknown as typeof fetch;

    await expect(apiRequest('/api/v1/mock-exams', { auth: false })).rejects.toMatchObject({
      status: 500,
      code: 'SERVER_ERROR',
      isNetworkError: false,
    });
  });
});
