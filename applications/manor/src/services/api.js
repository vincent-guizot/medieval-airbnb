import axios from 'axios';

const SESSION_STORAGE_KEY = 'manor_auth_tokens';

export class ApiError extends Error {
  constructor({
    code = 'INTERNAL_ERROR',
    message = 'Request failed',
    requestId = null,
    details = null,
    statusCode = 500,
  } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.requestId = requestId;
    this.details = details;
    this.statusCode = statusCode;
  }
}

export function getSessionTokens() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSessionTokens(tokens) {
  if (typeof window === 'undefined') return;
  if (!tokens) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    }),
  );
}

export function clearSessionTokens() {
  setSessionTokens(null);
}

function extractEnvelope(responseOrPayload) {
  const payload =
    responseOrPayload &&
    typeof responseOrPayload === 'object' &&
    'data' in responseOrPayload &&
    'status' in responseOrPayload
      ? responseOrPayload.data
      : responseOrPayload;

  if (!payload || typeof payload !== 'object' || !('success' in payload)) {
    throw new ApiError({
      code: 'BAD_RESPONSE',
      message: 'Malformed API response envelope',
    });
  }

  if (!payload.success) {
    throw new ApiError({
      code: payload.error?.code || 'INTERNAL_ERROR',
      message: payload.message || 'Request failed',
      requestId: payload.requestId || null,
      details: payload.error?.details || null,
      statusCode: responseOrPayload?.status || 400,
    });
  }

  return payload;
}

export function unwrapItem(response) {
  const envelope = extractEnvelope(response);
  return envelope.data;
}

export function unwrapList(response) {
  const envelope = extractEnvelope(response);
  return Array.isArray(envelope.data) ? envelope.data : [];
}

export function unwrapPage(response) {
  const envelope = extractEnvelope(response);
  return {
    items: Array.isArray(envelope.data) ? envelope.data : [],
    pagination: envelope.meta?.pagination || {
      page: 1,
      limit: 20,
      total: Array.isArray(envelope.data) ? envelope.data.length : 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

function toApiError(error) {
  if (error instanceof ApiError) return error;
  const status = error?.response?.status || 500;
  const body = error?.response?.data;
  if (body && typeof body === 'object') {
    return new ApiError({
      code: body.error?.code || (status === 401 ? 'UNAUTHORIZED' : 'INTERNAL_ERROR'),
      message: body.message || error.message || 'Request failed',
      requestId: body.requestId || error?.response?.headers?.['x-request-id'] || null,
      details: body.error?.details || null,
      statusCode: status,
    });
  }
  return new ApiError({
    code: 'NETWORK_ERROR',
    message: error?.message || 'Unable to reach the API server',
    statusCode: status,
  });
}

export function createApiClient({
  baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3555/api',
  getTokens = getSessionTokens,
  setTokens = setSessionTokens,
  clearTokens = clearSessionTokens,
  adapter,
} = {}) {
  const client = axios.create({
    baseURL,
    timeout: 15_000,
    headers: { 'Content-Type': 'application/json' },
    ...(adapter ? { adapter } : {}),
  });

  let refreshPromise = null;

  client.interceptors.request.use((config) => {
    const tokens = getTokens();
    if (tokens?.accessToken && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const original = error?.config;
      const status = error?.response?.status;
      const isAuthRoute =
        original?.url?.includes('/auth/login') ||
        original?.url?.includes('/auth/register') ||
        original?.url?.includes('/auth/refresh');

      if (status === 401 && original && !original._retried && !isAuthRoute) {
        const tokens = getTokens();
        if (tokens?.refreshToken) {
          original._retried = true;
          try {
            if (!refreshPromise) {
              refreshPromise = client
                .post('/auth/refresh', { refreshToken: tokens.refreshToken })
                .then((res) => {
                  const data = unwrapItem(res);
                  const updated = {
                    accessToken: data.accessToken,
                    refreshToken: data.refreshToken || tokens.refreshToken,
                  };
                  setTokens(updated);
                  return updated;
                })
                .finally(() => {
                  refreshPromise = null;
                });
            }
            const nextTokens = await refreshPromise;
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${nextTokens.accessToken}`;
            return client(original);
          } catch (refreshErr) {
            clearTokens();
            throw toApiError(refreshErr);
          }
        }
      }

      throw toApiError(error);
    },
  );

  return client;
}

export const apiClient = createApiClient();
