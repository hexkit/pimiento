import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Context, Hono } from 'hono';

import { securityHeadersMiddleware } from './securityHeadersMiddleware.js';

const ROUTE_PATH: string = '/route';

interface SecurityHeaders {
  cacheControl: string | null;
  contentTypeOptions: string | null;
  status: number;
}

function readSecurityHeaders(response: Response): SecurityHeaders {
  return {
    cacheControl: response.headers.get('Cache-Control'),
    contentTypeOptions: response.headers.get('X-Content-Type-Options'),
    status: response.status,
  };
}

describe(securityHeadersMiddleware, () => {
  let app: Hono;

  beforeAll(() => {
    app = new Hono();

    app.use(securityHeadersMiddleware);
    app.get(ROUTE_PATH, (context: Context): Response =>
      context.text('ok', 200, {
        'Cache-Control': 'public, max-age=60',
      }),
    );
  });

  describe('having a request to a route', () => {
    describe('when called', () => {
      let result: SecurityHeaders;

      beforeAll(async () => {
        result = readSecurityHeaders(await app.request(ROUTE_PATH));
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer the route response with the security headers', () => {
        const expected: SecurityHeaders = {
          cacheControl: 'no-store',
          contentTypeOptions: 'nosniff',
          status: 200,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a request to an unknown path', () => {
    describe('when called', () => {
      let result: SecurityHeaders;

      beforeAll(async () => {
        result = readSecurityHeaders(await app.request('/unknown'));
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer the not found response with the security headers', () => {
        const expected: SecurityHeaders = {
          cacheControl: 'no-store',
          contentTypeOptions: 'nosniff',
          status: 404,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
