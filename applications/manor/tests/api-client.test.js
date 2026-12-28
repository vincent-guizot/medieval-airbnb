import { describe, expect, it } from 'vitest';
import { errorMessageFor } from '@/lib/error-messages';
import {
  ApiError,
  createApiClient,
  unwrapItem,
  unwrapList,
  unwrapPage,
} from '@/services/api';

describe('API client envelope helpers and bounded refresh retry', () => {
  it('unwraps item, list, and paginated envelopes accurately', () => {
    const item = unwrapItem({
      status: 200,
      data: {
        success: true,
        message: 'OK',
        data: { id: 'prop-1', price: 950000, currency: 'IDR' },
        meta: null,
        error: null,
        requestId: 'req_1',
      },
    });
    expect(item).toEqual({ id: 'prop-1', price: 950000, currency: 'IDR' });

    const list = unwrapList({
      status: 200,
      data: {
        success: true,
        message: 'OK',
        data: [{ id: '1' }, { id: '2' }],
        meta: null,
        error: null,
        requestId: 'req_2',
      },
    });
    expect(list).toHaveLength(2);

    const page = unwrapPage({
      status: 200,
      data: {
        success: true,
        message: 'OK',
        data: [{ id: 'stay-1' }],
        meta: {
          pagination: {
            page: 2,
            limit: 10,
            total: 25,
            totalPages: 3,
            hasNextPage: true,
            hasPrevPage: true,
          },
        },
        error: null,
        requestId: 'req_3',
      },
    });
    expect(page.items).toHaveLength(1);
    expect(page.pagination.totalPages).toBe(3);
  });

  it('turns failed envelopes into ApiError and maps user messages', () => {
    expect(() =>
      unwrapItem({
        status: 409,
        data: {
          success: false,
          message: 'Room already reserved',
          data: null,
          meta: null,
          error: { code: 'ROOM_UNAVAILABLE', details: null },
          requestId: 'req_err',
        },
      }),
    ).toThrow(ApiError);

    const msg = errorMessageFor(
      new ApiError({ code: 'INTERNAL_ERROR', message: 'Internal server error' }),
    );
    expect(msg).toContain('Something went wrong');
  });

  it('retries once after refreshing an expired access token', async () => {
    let tokens = { accessToken: 'expired-token', refreshToken: 'valid-refresh' };
    const calls = [];

    const client = createApiClient({
      baseURL: 'http://localhost:3555/api',
      getTokens: () => tokens,
      setTokens: (next) => {
        tokens = next;
      },
      clearTokens: () => {
        tokens = null;
      },
      adapter: async (config) => {
        calls.push({ url: config.url, auth: config.headers?.Authorization });
        if (config.url === '/auth/refresh') {
          return {
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
            data: {
              success: true,
              message: 'Token refreshed',
              data: { accessToken: 'fresh-token', refreshToken: 'rotated-refresh' },
              meta: null,
              error: null,
              requestId: 'req_ref',
            },
          };
        }
        if (config.headers?.Authorization === 'Bearer expired-token') {
          const err = new Error('Unauthorized');
          err.config = config;
          err.response = {
            status: 401,
            data: {
              success: false,
              message: 'Token expired',
              data: null,
              meta: null,
              error: { code: 'UNAUTHORIZED', details: null },
              requestId: 'req_401',
            },
          };
          throw err;
        }
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            success: true,
            message: 'OK',
            data: { id: 'user-1', role: 'MEMBER' },
            meta: null,
            error: null,
            requestId: 'req_me',
          },
        };
      },
    });

    const response = await client.get('/auth/me');
    const user = unwrapItem(response);
    expect(user.id).toBe('user-1');
    expect(tokens.accessToken).toBe('fresh-token');
    expect(calls).toHaveLength(3);
  });
});
