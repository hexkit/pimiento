import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import {
  createNoopMeter,
  type Histogram,
  type Meter,
  type MeterProvider,
} from '@opentelemetry/api';
import { type Problem } from '@pimiento/backend-http';
import { type Context, type Hono } from 'hono';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { buildHttpHonoApp } from './buildHttpHonoApp.js';

const CONNECTION_ADDRESS: string = '203.0.113.7';
const ALLOWED_ORIGIN: string = 'https://app.example.com';
const MAX_BODY_BYTES: number = 16_384;
const CURRENCIES_PATH: string = '/v1/currencies';
const FAILING_PATH: string = '/v1/authentications/password';
const REACHABLE_PATH: string = '/v1/users/password';
const CURRENT_AUTHENTICATION_PATH: string = '/v1/authentications/current';
const CURRENT_USER_PATH: string = '/v1/users/me';
const USERS_PATH: string = '/v1/users';
const USER_PATH: string = '/v1/users/1B4E28BA-2FA1-41D2-883F-0016D3CCA427';
const USER_PATH_PATTERN: string = '/v1/users/:userId';
const FAILURE_MESSAGE: string = 'boom';
const STACKLESS_FAILING_PATH: string = '/v1/authentications/oauth';
const STORES_PATH: string = '/v1/stores';
const STORE_PATH: string = '/v1/stores/2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const STORE_PATH_PATTERN: string = '/v1/stores/:storeId';
const STORE_MANAGERS_PATH: string = `${STORE_PATH}/managers`;
const STORE_MANAGER_PATH: string = `${STORE_MANAGERS_PATH}/1b4e28ba-2fa1-41d2-883f-0016d3cca427`;
const STORE_MANAGER_PATH_PATTERN: string =
  '/v1/stores/:storeId/managers/:userId';
const FULFILLMENT_SETS_PATH: string = `${STORE_PATH}/fulfillment-sets`;
const FULFILLMENT_SET_PATH: string = `${FULFILLMENT_SETS_PATH}/3a7c1e5f-0d2b-4c6e-8f1a-9b3d5e7f1a2c`;
const CARTS_PATH: string = '/v1/carts';
const CART_PATH: string = `${CARTS_PATH}/e0000001-0000-4000-8000-000000000000`;
const STOCK_LOCATIONS_PATH: string = `${STORE_PATH}/stock-locations`;
const STOCK_LOCATION_PATH: string = `${STOCK_LOCATIONS_PATH}/3a7c1e5f-0d2b-4c6e-8f1a-9b3d5e7f1a2c`;
const SERVICE_ZONES_PATH: string = `${FULFILLMENT_SET_PATH}/service-zones`;
const SERVICE_ZONE_PATH: string = `${SERVICE_ZONES_PATH}/4b8d2f6a-1e3c-4d7f-9a2b-0c4e6f8a2b3d`;
const GEO_ZONES_PATH: string = `${SERVICE_ZONE_PATH}/geo-zones`;
const GEO_ZONE_PATH: string = `${GEO_ZONES_PATH}/5c9e3a7b-2f4d-4e8a-8b3c-1d5f7a9b3c4e`;
const GEO_ZONE_PATH_PATTERN: string =
  '/v1/stores/:storeId/fulfillment-sets/:fulfillmentSetId/service-zones/:serviceZoneId/geo-zones/:geoZoneId';
const PRODUCT_ID: string = 'e1000000-0000-4000-8000-000000000001';
const PRODUCT_MAX_BODY_BYTES: number = 524_288;
const PRODUCT_OPTION_MAX_BODY_BYTES: number = 65_536;
const PRODUCTS_PATH: string = `${STORE_PATH}/products`;
const PRODUCT_OPTIONS_PATH: string = `${STORE_PATH}/product-options`;
const TAX_MAX_BODY_BYTES: number = 65_536;
const TAX_ZONE_MAX_BODY_BYTES: number = 131_072;
const STACKLESS_FAILURE_MESSAGE: string = 'stackless boom';
const JSON_BODY: string = JSON.stringify({
  email: 'jsmith@example.com',
  password: 'correct-horse',
});

const NOOP_METER_PROVIDER: MeterProvider = {
  getMeter: (): Meter => createNoopMeter(),
};

interface AppResponse {
  body: unknown;
  status: number;
}

function buildProblem(
  code: Problem['code'],
  status: number,
  title: string,
): Problem {
  return {
    code,
    status,
    title,
    type: 'about:blank',
  };
}

async function request(
  app: Hono,
  path: string,
  requestInit: RequestInit,
): Promise<Response> {
  return app.request(path, requestInit, {
    incoming: {
      socket: {
        remoteAddress: CONNECTION_ADDRESS,
      },
    },
  });
}

async function readAppResponse(response: Response): Promise<AppResponse> {
  const text: string = await response.text();

  return {
    body: text === '' ? undefined : (JSON.parse(text) as unknown),
    status: response.status,
  };
}

function buildJsonRequestInit(body: string): RequestInit {
  return {
    body,
    headers: {
      'content-type': 'application/json',
    },
    method: 'POST',
  };
}

describe(buildHttpHonoApp, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };
  });

  describe('having an allowed origin and no trusted proxy hops', () => {
    let app: Hono;

    beforeAll(() => {
      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.post(FAILING_PATH, (): never => {
        throw new Error(FAILURE_MESSAGE);
      });
      app.post(STACKLESS_FAILING_PATH, (): never => {
        const error: Error = new Error(STACKLESS_FAILURE_MESSAGE);

        delete error.stack;

        throw error;
      });
      app.post(REACHABLE_PATH, (context: Context): Response =>
        context.json({
          clientAddress: context.get('clientAddress'),
        }),
      );
    });

    describe('when called, and an unknown path is requested', () => {
      let response: Response;
      let result: AppResponse;

      beforeAll(async () => {
        response = await request(
          app,
          '/v1/unknown',
          buildJsonRequestInit(JSON_BODY),
        );
        result = await readAppResponse(response);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer a not-found problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('not-found', 404, 'Not Found'),
          status: 404,
        });
      });

      it('should answer Cache-Control no-store', () => {
        expect(response.headers.get('cache-control')).toBe('no-store');
      });

      it('should answer X-Content-Type-Options nosniff', () => {
        expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      });
    });

    describe('when called, and another method on an operation path is requested', () => {
      let response: Response;
      let result: AppResponse;

      beforeAll(async () => {
        response = await request(app, REACHABLE_PATH, {
          method: 'GET',
        });
        result = await readAppResponse(response);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer a method-not-allowed problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
          status: 405,
        });
      });

      it('should answer Allow POST', () => {
        expect(response.headers.get('allow')).toBe('POST');
      });
    });

    describe.each<[string, string, RequestInit, Problem]>([
      [
        'an oversized body',
        REACHABLE_PATH,
        buildJsonRequestInit(`"${'a'.repeat(MAX_BODY_BYTES - 1)}"`),
        buildProblem('payload-too-large', 413, 'Payload Too Large'),
      ],
      [
        'a wrong content type',
        REACHABLE_PATH,
        {
          body: JSON_BODY,
          headers: {
            'content-type': 'text/plain',
          },
          method: 'POST',
        },
        buildProblem('unsupported-media-type', 415, 'Unsupported Media Type'),
      ],
      [
        'a query string',
        `${REACHABLE_PATH}?roles=admin`,
        buildJsonRequestInit(JSON_BODY),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
      [
        'malformed JSON',
        REACHABLE_PATH,
        buildJsonRequestInit('{"email":'),
        buildProblem('invalid-request', 400, 'Bad Request'),
      ],
    ])(
      'when called, and a request with %s is sent to an operation path',
      (
        _: string,
        pathFixture: string,
        requestInitFixture: RequestInit,
        problem: Problem,
      ) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, pathFixture, requestInitFixture),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer the problem', () => {
          expect(result).toStrictEqual({
            body: problem,
            status: problem.status,
          });
        });
      },
    );

    describe.each<[string, string, number]>([
      ['products', PRODUCTS_PATH, PRODUCT_MAX_BODY_BYTES],
      ['product options', PRODUCT_OPTIONS_PATH, PRODUCT_OPTION_MAX_BODY_BYTES],
      [
        'tax requirements',
        `${STORE_PATH}/tax-requirements`,
        TAX_MAX_BODY_BYTES,
      ],
      ['tax rules', `${STORE_PATH}/taxes/tax-id/tax-rules`, TAX_MAX_BODY_BYTES],
      ['tax zones', `${STORE_PATH}/tax-zones`, TAX_ZONE_MAX_BODY_BYTES],
      ['taxes', `${STORE_PATH}/taxes`, TAX_MAX_BODY_BYTES],
    ])(
      'when called, and bodies are sent to the %s path',
      (_: string, pathFixture: string, maxBodyBytes: number) => {
        let atLimitStatus: number;
        let overLimitStatus: number;

        beforeAll(async () => {
          atLimitStatus = (
            await request(
              app,
              pathFixture,
              buildJsonRequestInit(`"${'a'.repeat(maxBodyBytes - 2)}"`),
            )
          ).status;
          overLimitStatus = (
            await request(
              app,
              pathFixture,
              buildJsonRequestInit(`"${'a'.repeat(maxBodyBytes - 1)}"`),
            )
          ).status;
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should let a body of the limit of the operation through', () => {
          expect(atLimitStatus).not.toBe(413);
        });

        it('should refuse a body over the limit of the operation', () => {
          expect(overLimitStatus).toBe(413);
        });
      },
    );

    describe('when called, and a route throws an Error', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, FAILING_PATH, buildJsonRequestInit(JSON_BODY)),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call logger.error()', () => {
        expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
          expect.stringContaining(
            `Unexpected failure: Error: ${FAILURE_MESSAGE}`,
          ),
        );
      });

      it('should answer an internal-error problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('internal-error', 500, 'Internal Server Error'),
          status: 500,
        });
      });
    });

    describe('when called, and a route throws an Error without stack', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(
            app,
            STACKLESS_FAILING_PATH,
            buildJsonRequestInit(JSON_BODY),
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call logger.error() with the message', () => {
        expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
          `Unexpected failure: ${STACKLESS_FAILURE_MESSAGE}`,
        );
      });

      it('should answer an internal-error problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('internal-error', 500, 'Internal Server Error'),
          status: 500,
        });
      });
    });

    describe('when called, and a valid request is sent to an operation path', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, REACHABLE_PATH, {
            ...buildJsonRequestInit(JSON_BODY),
            headers: {
              'content-type': 'application/json',
              'x-forwarded-for': '198.51.100.1',
            },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call logger.error()', () => {
        expect(loggerMock.error).not.toHaveBeenCalled();
      });

      it('should reach the route with the connection address', () => {
        expect(result).toStrictEqual({
          body: {
            clientAddress: CONNECTION_ADDRESS,
          },
          status: 200,
        });
      });
    });

    describe('when called, and a preflight from the allowed origin is sent', () => {
      let response: Response;

      beforeAll(async () => {
        response = await request(app, REACHABLE_PATH, {
          headers: {
            'access-control-request-method': 'POST',
            origin: ALLOWED_ORIGIN,
          },
          method: 'OPTIONS',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer the CORS headers', () => {
        expect({
          allowMethods: response.headers.get('access-control-allow-methods'),
          allowOrigin: response.headers.get('access-control-allow-origin'),
          maxAge: response.headers.get('access-control-max-age'),
          status: response.status,
        }).toStrictEqual({
          allowMethods: 'POST',
          allowOrigin: ALLOWED_ORIGIN,
          maxAge: '600',
          status: 204,
        });
      });
    });

    describe('when called, and a preflight from another origin is sent', () => {
      let response: Response;

      beforeAll(async () => {
        response = await request(app, REACHABLE_PATH, {
          headers: {
            'access-control-request-method': 'POST',
            origin: 'https://evil.example',
          },
          method: 'OPTIONS',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer no Access-Control-Allow-* header', () => {
        expect(
          [...response.headers.keys()].filter((name: string): boolean =>
            name.startsWith('access-control-allow-'),
          ),
        ).toStrictEqual([]);
      });

      it('should answer a method-not-allowed problem', async () => {
        await expect(readAppResponse(response)).resolves.toStrictEqual({
          body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
          status: 405,
        });
      });
    });

    describe('when called, and a preflight from the allowed origin is sent to an unknown path', () => {
      let response: Response;

      beforeAll(async () => {
        response = await request(app, '/v1/unknown', {
          headers: {
            'access-control-request-method': 'POST',
            origin: ALLOWED_ORIGIN,
          },
          method: 'OPTIONS',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer no Access-Control-Allow-Origin header', () => {
        expect(response.headers.get('access-control-allow-origin')).toBeNull();
      });

      it('should answer a not-found problem', async () => {
        await expect(readAppResponse(response)).resolves.toStrictEqual({
          body: buildProblem('not-found', 404, 'Not Found'),
          status: 404,
        });
      });
    });

    describe('when called, and a body over the limit is sent to an unknown path', () => {
      let response: AppResponse;

      beforeAll(async () => {
        response = await readAppResponse(
          await request(
            app,
            '/v1/unknown',
            buildJsonRequestInit('x'.repeat(MAX_BODY_BYTES + 1)),
          ),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer a not-found problem', () => {
        expect(response).toStrictEqual({
          body: buildProblem('not-found', 404, 'Not Found'),
          status: 404,
        });
      });
    });
  });

  describe('having one trusted proxy hop', () => {
    let app: Hono;

    beforeAll(() => {
      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withTrustProxyHopsOne,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.post(REACHABLE_PATH, (context: Context): Response =>
        context.json({
          clientAddress: context.get('clientAddress'),
        }),
      );
    });

    describe('when called, and a valid request through a proxy is sent to an operation path', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, REACHABLE_PATH, {
            ...buildJsonRequestInit(JSON_BODY),
            headers: {
              'content-type': 'application/json',
              'x-forwarded-for': '198.51.100.9, 198.51.100.1',
            },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route with the last forwarded address', () => {
        expect(result).toStrictEqual({
          body: {
            clientAddress: '198.51.100.1',
          },
          status: 200,
        });
      });
    });
  });

  describe('having a forwarding secret', () => {
    let app: Hono;

    beforeAll(() => {
      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withForwardingSecrets,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.post(REACHABLE_PATH, (context: Context): Response =>
        context.json({
          clientAddress: context.get('clientAddress'),
        }),
      );
    });

    describe('when called, and a valid request forwards a client address with the secret', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, REACHABLE_PATH, {
            ...buildJsonRequestInit(JSON_BODY),
            headers: {
              'content-type': 'application/json',
              'pimiento-client-address': '203.0.113.7',
              'pimiento-forwarding-secret':
                HttpEnvironmentFixtures.withForwardingSecrets
                  .forwardingSecrets[1] ?? '',
            },
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route with the forwarded address', () => {
        expect(result).toStrictEqual({
          body: {
            clientAddress: '203.0.113.7',
          },
          status: 200,
        });
      });
    });
  });
  describe('having an allowed origin and a forwarding secret, with operations without a body', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        {
          ...HttpEnvironmentFixtures.withForwardingSecrets,
          allowedOrigins: [ALLOWED_ORIGIN],
        },
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.get(CURRENT_USER_PATH, (context: Context): Response => {
        routeHandlerMock();

        return context.json({
          clientAddress: context.get('clientAddress'),
        });
      });
      app.delete(CURRENT_AUTHENTICATION_PATH, (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      });
    });

    describe('when called, and a query string is sent to an operation without a body', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, `${CURRENT_USER_PATH}?roles=admin`, {
            method: 'GET',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not reach the route', () => {
        expect(routeHandlerMock).not.toHaveBeenCalled();
      });

      it('should answer an invalid-request problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          status: 400,
        });
      });
    });

    describe('when called, and a DELETE with a text content type is sent to an operation without a body', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, CURRENT_AUTHENTICATION_PATH, {
            body: 'ignored',
            headers: {
              'content-type': 'text/plain',
            },
            method: 'DELETE',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(204);
      });
    });

    describe('when called, and a preflight from the allowed origin is sent to the sign-out path', () => {
      let response: Response;

      beforeAll(async () => {
        response = await request(app, CURRENT_AUTHENTICATION_PATH, {
          headers: {
            'access-control-request-headers': 'authorization',
            'access-control-request-method': 'DELETE',
            origin: ALLOWED_ORIGIN,
          },
          method: 'OPTIONS',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer the DELETE method and the Authorization header', () => {
        expect({
          allowHeaders: response.headers.get('access-control-allow-headers'),
          allowMethods: response.headers.get('access-control-allow-methods'),
          status: response.status,
        }).toStrictEqual({
          allowHeaders: 'authorization,content-type',
          allowMethods: 'DELETE',
          status: 204,
        });
      });
    });

    describe('when called, and a POST is sent to the sign-out path', () => {
      let response: Response;
      let result: AppResponse;

      beforeAll(async () => {
        response = await request(
          app,
          CURRENT_AUTHENTICATION_PATH,
          buildJsonRequestInit(JSON_BODY),
        );
        result = await readAppResponse(response);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer a method-not-allowed problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
          status: 405,
        });
      });

      it('should answer Allow DELETE', () => {
        expect(response.headers.get('allow')).toBe('DELETE');
      });
    });

    describe('when called, and a forwarded client address with a wrong secret is sent to an operation without a body', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, CURRENT_USER_PATH, {
            headers: {
              'pimiento-client-address': '198.51.100.1',
              'pimiento-forwarding-secret': 'wrong-forwarding-secret',
            },
            method: 'GET',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not reach the route', () => {
        expect(routeHandlerMock).not.toHaveBeenCalled();
      });

      it('should answer an invalid-request problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          status: 400,
        });
      });
    });

    describe('when called, and an operation without a body is requested directly', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, CURRENT_USER_PATH, {
            method: 'GET',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route with the connection address', () => {
        expect(result).toStrictEqual({
          body: {
            clientAddress: CONNECTION_ADDRESS,
          },
          status: 200,
        });
      });
    });
  });

  describe('having an allowed origin, with the store operations', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        {
          ...HttpEnvironmentFixtures.withAllowedOriginApp,
          allowedOrigins: [ALLOWED_ORIGIN],
        },
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.get(STORE_PATH_PATTERN, (context: Context): Response => {
        routeHandlerMock();

        return context.json({});
      });

      app.delete(STORE_PATH_PATTERN, (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      });
    });

    describe.each<[string, string, string, string]>([
      ['a PUT to a store path', STORE_PATH, 'PUT', 'GET, PATCH, DELETE'],
      ['a PUT to the stores path', STORES_PATH, 'PUT', 'POST, GET'],
    ])(
      'when called, and %s is sent',
      (_: string, path: string, method: string, allow: string) => {
        let response: Response;
        let result: AppResponse;

        beforeAll(async () => {
          response = await request(app, path, {
            method,
          });
          result = await readAppResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer a method-not-allowed problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );

    describe('when called, and a preflight from the allowed origin is sent to a store path', () => {
      let response: Response;

      beforeAll(async () => {
        response = await request(app, STORE_PATH, {
          headers: {
            'access-control-request-headers': 'authorization,content-type',
            'access-control-request-method': 'PATCH',
            origin: ALLOWED_ORIGIN,
          },
          method: 'OPTIONS',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer the GET, PATCH, and DELETE methods', () => {
        expect({
          allowMethods: response.headers.get('access-control-allow-methods'),
          status: response.status,
        }).toStrictEqual({
          allowMethods: 'GET,PATCH,DELETE',
          status: 204,
        });
      });
    });

    describe('when called, and a query string is sent to a store read', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, `${STORE_PATH}?name=Acme`, {
            method: 'GET',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not reach the route', () => {
        expect(routeHandlerMock).not.toHaveBeenCalled();
      });

      it('should answer an invalid-request problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          status: 400,
        });
      });
    });

    describe.each<[string, string, RequestInit]>([
      [
        'a JSON body',
        STORE_PATH,
        {
          body: '{}',
          headers: {
            'content-length': '2',
            'content-type': 'application/json',
          },
          method: 'DELETE',
        },
      ],
      ['a query string', `${STORE_PATH}?force=true`, { method: 'DELETE' }],
    ])(
      'when called, and a store deletion with %s is sent',
      (_: string, path: string, requestInit: RequestInit) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(await request(app, path, requestInit));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );

    describe('when called, and a store deletion without a body is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, STORE_PATH, {
            method: 'DELETE',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(204);
      });
    });

    describe('when called, and a store read is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, STORE_PATH, {
            method: 'GET',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(200);
      });
    });
  });

  describe('having an allowed origin, with the store manager operations', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.put(STORE_MANAGER_PATH_PATTERN, (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      });
    });

    describe.each<[string, string, string, string]>([
      ['a POST to a store managers path', STORE_MANAGERS_PATH, 'POST', 'GET'],
      [
        'a GET to a store manager path',
        STORE_MANAGER_PATH,
        'GET',
        'PUT, DELETE',
      ],
      ['a PUT to a store path', STORE_PATH, 'PUT', 'GET, PATCH, DELETE'],
    ])(
      'when called, and %s is sent',
      (_: string, path: string, method: string, allow: string) => {
        let response: Response;
        let result: AppResponse;

        beforeAll(async () => {
          response = await request(app, path, {
            method,
          });
          result = await readAppResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer a method-not-allowed problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );

    describe.each<[string, string, string, string]>([
      ['a store managers path', STORE_MANAGERS_PATH, 'GET', 'GET'],
      ['a store manager path', STORE_MANAGER_PATH, 'PUT', 'PUT,DELETE'],
    ])(
      'when called, and a preflight from the allowed origin is sent to %s',
      (
        _: string,
        path: string,
        requestMethod: string,
        allowMethods: string,
      ) => {
        let response: Response;

        beforeAll(async () => {
          response = await request(app, path, {
            headers: {
              'access-control-request-headers': 'authorization',
              'access-control-request-method': requestMethod,
              origin: ALLOWED_ORIGIN,
            },
            method: 'OPTIONS',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should answer the methods ${allowMethods}`, () => {
          expect({
            allowMethods: response.headers.get('access-control-allow-methods'),
            status: response.status,
          }).toStrictEqual({
            allowMethods,
            status: 204,
          });
        });
      },
    );

    describe.each<[string, string, RequestInit]>([
      [
        'a JSON body',
        STORE_MANAGER_PATH,
        {
          body: '{}',
          headers: {
            'content-length': '2',
            'content-type': 'application/json',
          },
          method: 'PUT',
        },
      ],
      ['a query string', `${STORE_MANAGER_PATH}?force=true`, { method: 'PUT' }],
    ])(
      'when called, and a store manager addition with %s is sent',
      (_: string, path: string, requestInit: RequestInit) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(await request(app, path, requestInit));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );

    describe('when called, and a store manager addition without a body is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, STORE_MANAGER_PATH, {
            method: 'PUT',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(204);
      });
    });
  });

  describe('having an allowed origin, with the fulfillment operations', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.delete(GEO_ZONE_PATH_PATTERN, (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      });
    });

    describe.each<[string, string, string, string]>([
      [
        'a PUT to a fulfillment sets path',
        FULFILLMENT_SETS_PATH,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a fulfillment set path',
        FULFILLMENT_SET_PATH,
        'GET',
        'PATCH, DELETE',
      ],
      ['a PUT to a service zones path', SERVICE_ZONES_PATH, 'PUT', 'POST, GET'],
      ['a GET to a service zone path', SERVICE_ZONE_PATH, 'GET', 'DELETE'],
      ['a PUT to a geo zones path', GEO_ZONES_PATH, 'PUT', 'POST, GET'],
      ['a GET to a geo zone path', GEO_ZONE_PATH, 'GET', 'DELETE'],
      ['a PUT to the carts path', CARTS_PATH, 'PUT', 'POST, GET'],
      ['a GET to a cart path', CART_PATH, 'GET', 'PATCH'],
      ['a PUT to a cart items path', `${CART_PATH}/items`, 'PUT', 'POST'],
      [
        'a GET to a cart item path',
        `${CART_PATH}/items/1`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a GET to a cart shipping methods path',
        `${CART_PATH}/shipping-methods`,
        'GET',
        'POST',
      ],
      [
        'a GET to a cart shipping method path',
        `${CART_PATH}/shipping-methods/1`,
        'GET',
        'DELETE',
      ],
      [
        'a POST to a cart shipping options path',
        `${CART_PATH}/shipping-options`,
        'POST',
        'GET',
      ],
      [
        'a PUT to a stock locations path',
        STOCK_LOCATIONS_PATH,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a stock location path',
        STOCK_LOCATION_PATH,
        'GET',
        'PATCH, DELETE',
      ],
    ])(
      'when called, and %s is sent',
      (_: string, path: string, method: string, allow: string) => {
        let response: Response;
        let result: AppResponse;

        beforeAll(async () => {
          response = await request(app, path, {
            method,
          });
          result = await readAppResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer a method-not-allowed problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );

    describe('when called, and a geo zone deletion with a JSON body is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, GEO_ZONE_PATH, {
            body: '{}',
            headers: {
              'content-length': '2',
              'content-type': 'application/json',
            },
            method: 'DELETE',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not reach the route', () => {
        expect(routeHandlerMock).not.toHaveBeenCalled();
      });

      it('should answer an invalid-request problem', () => {
        expect(result).toStrictEqual({
          body: buildProblem('invalid-request', 400, 'Bad Request'),
          status: 400,
        });
      });
    });

    describe('when called, and a geo zone deletion without a body is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, GEO_ZONE_PATH, {
            method: 'DELETE',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(204);
      });
    });
  });

  describe('having an allowed origin, with the product operations', () => {
    let app: Hono;

    beforeAll(() => {
      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );
    });

    describe.each<[string, string, string, string]>([
      [
        'a PUT to a products path',
        `${STORE_PATH}/products`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a product path',
        `${STORE_PATH}/products/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a PUT to a product options path',
        `${STORE_PATH}/product-options`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a product option path',
        `${STORE_PATH}/product-options/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a PUT to a product categories path',
        `${STORE_PATH}/product-categories`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a product category path',
        `${STORE_PATH}/product-categories/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a PUT to a product tags path',
        `${STORE_PATH}/product-tags`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a product tag path',
        `${STORE_PATH}/product-tags/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a PUT to a product types path',
        `${STORE_PATH}/product-types`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a product type path',
        `${STORE_PATH}/product-types/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
      [
        'a GET to the product search path',
        '/v1/stores/products/searches',
        'GET',
        'POST',
      ],
      [
        'a PUT to a variants path',
        `${STORE_PATH}/products/${PRODUCT_ID}/variants`,
        'PUT',
        'POST, GET',
      ],
      [
        'a GET to a variant path',
        `${STORE_PATH}/products/${PRODUCT_ID}/variants/${PRODUCT_ID}`,
        'GET',
        'PATCH, DELETE',
      ],
    ])(
      'when called, and %s is sent',
      (_: string, path: string, method: string, allow: string) => {
        let response: Response;
        let result: AppResponse;

        beforeAll(async () => {
          response = await request(app, path, { method });
          result = await readAppResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should answer a method-not-allowed problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );
  });

  describe('having an allowed origin, with the user search operation', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.get(USERS_PATH, (context: Context): Response => {
        routeHandlerMock();

        return context.json({});
      });
    });

    describe.each<[string, string]>([
      ['no query string', ''],
      [
        'every search parameter',
        '?emailLike=smith&ids=1b4e28ba-2fa1-41d2-883f-0016d3cca427&ids=6f9619ff-8b86-4d01-b42d-00cf4fc964ff&page=2&pageSize=20',
      ],
    ])(
      'when called, and a user search with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${USERS_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reach the route', () => {
          expect(routeHandlerMock).toHaveBeenCalledTimes(1);
          expect(result.status).toBe(200);
        });
      },
    );

    describe.each<[string, string]>([
      ['an unknown parameter', '?roles=admin'],
      ['a repeated parameter', '?page=1&page=2'],
    ])(
      'when called, and a user search with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${USERS_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );
  });

  describe('having an allowed origin, with the currency list operation', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.get(CURRENCIES_PATH, (context: Context): Response => {
        routeHandlerMock();

        return context.json({});
      });
    });

    describe.each<[string, string]>([
      ['no query string', ''],
      ['several codes', '?codes=eur&codes=usd'],
    ])(
      'when called, and a currency list with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${CURRENCIES_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reach the route', () => {
          expect(routeHandlerMock).toHaveBeenCalledTimes(1);
          expect(result.status).toBe(200);
        });
      },
    );

    describe.each<[string, string]>([
      ['an unknown parameter', '?page=1'],
      ['an unknown parameter and a code', '?codes=usd&page=1'],
    ])(
      'when called, and a currency list with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${CURRENCIES_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );
  });

  describe('having an allowed origin, with the store search operation', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.get(STORES_PATH, (context: Context): Response => {
        routeHandlerMock();

        return context.json({});
      });
    });

    describe.each<[string, string]>([
      ['no query string', ''],
      ['every search parameter', '?nameLike=acme&page=2&pageSize=20'],
      ['repeated ids', '?ids=a&ids=b'],
    ])(
      'when called, and a store search with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${STORES_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reach the route', () => {
          expect(routeHandlerMock).toHaveBeenCalledTimes(1);
          expect(result.status).toBe(200);
        });
      },
    );

    describe.each<[string, string]>([
      ['an unknown parameter', '?emailLike=acme'],
      ['a repeated parameter', '?page=1&page=2'],
    ])(
      'when called, and a store search with %s is sent',
      (_: string, search: string) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(
            await request(app, `${STORES_PATH}${search}`, {
              method: 'GET',
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );
  });

  describe('having an allowed origin, with the user deletion operation', () => {
    let app: Hono;
    let routeHandlerMock: Mocked<() => void>;

    beforeAll(() => {
      routeHandlerMock = vitest.fn();

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        NOOP_METER_PROVIDER,
      );

      app.delete(USER_PATH_PATTERN, (context: Context): Response => {
        routeHandlerMock();

        return context.body(null, 204);
      });
    });

    describe.each<[string, string, string, string]>([
      ['a GET to a user path', USER_PATH, 'GET', 'DELETE'],
      ['a POST to the users path', USERS_PATH, 'POST', 'GET'],
      ['a GET to the password sign-up path', REACHABLE_PATH, 'GET', 'POST'],
      ['a POST to the current user path', CURRENT_USER_PATH, 'POST', 'GET'],
    ])(
      'when called, and %s is sent',
      (_: string, path: string, method: string, allow: string) => {
        let response: Response;
        let result: AppResponse;

        beforeAll(async () => {
          response = await request(app, path, {
            method,
          });
          result = await readAppResponse(response);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer a method-not-allowed problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('method-not-allowed', 405, 'Method Not Allowed'),
            status: 405,
          });
        });

        it(`should answer Allow ${allow}`, () => {
          expect(response.headers.get('allow')).toBe(allow);
        });
      },
    );

    describe.each<[string, string, string]>([
      ['a user path', USER_PATH, 'DELETE'],
      ['the current user path', CURRENT_USER_PATH, 'GET'],
    ])(
      'when called, and a preflight from the allowed origin is sent to %s',
      (_: string, path: string, allowMethods: string) => {
        let response: Response;

        beforeAll(async () => {
          response = await request(app, path, {
            headers: {
              'access-control-request-headers': 'authorization',
              'access-control-request-method': allowMethods,
              origin: ALLOWED_ORIGIN,
            },
            method: 'OPTIONS',
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should answer the ${allowMethods} method`, () => {
          expect({
            allowMethods: response.headers.get('access-control-allow-methods'),
            status: response.status,
          }).toStrictEqual({
            allowMethods,
            status: 204,
          });
        });
      },
    );

    describe.each<[string, string, RequestInit]>([
      [
        'a JSON body',
        USER_PATH,
        {
          body: '{}',
          headers: {
            'content-length': '2',
            'content-type': 'application/json',
          },
          method: 'DELETE',
        },
      ],
      ['a query string', `${USER_PATH}?force=true`, { method: 'DELETE' }],
    ])(
      'when called, and a user deletion with %s is sent',
      (_: string, path: string, requestInit: RequestInit) => {
        let result: AppResponse;

        beforeAll(async () => {
          result = await readAppResponse(await request(app, path, requestInit));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not reach the route', () => {
          expect(routeHandlerMock).not.toHaveBeenCalled();
        });

        it('should answer an invalid-request problem', () => {
          expect(result).toStrictEqual({
            body: buildProblem('invalid-request', 400, 'Bad Request'),
            status: 400,
          });
        });
      },
    );

    describe('when called, and a user deletion without a body is sent', () => {
      let result: AppResponse;

      beforeAll(async () => {
        result = await readAppResponse(
          await request(app, USER_PATH, {
            method: 'DELETE',
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reach the route', () => {
        expect(routeHandlerMock).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(204);
      });
    });
  });

  describe('having a meter provider', () => {
    let app: Hono;
    let requestDurationMock: Mocked<Histogram>;
    let meterProviderMock: Mocked<MeterProvider>;

    beforeAll(() => {
      requestDurationMock = {
        record: vitest.fn(),
      };

      const meter: Meter = createNoopMeter();

      vitest
        .spyOn(meter, 'createHistogram')
        .mockReturnValue(requestDurationMock);

      meterProviderMock = {
        getMeter: vitest
          .fn()
          .mockReturnValue(meter) as Mocked<MeterProvider>['getMeter'],
      };

      app = buildHttpHonoApp(
        HttpEnvironmentFixtures.withAllowedOriginApp,
        loggerMock as unknown as Logger,
        meterProviderMock,
      );

      app.get(STORE_PATH_PATTERN, (context: Context): Response =>
        context.json({}),
      );
    });

    describe('when called, and a store path is requested', () => {
      beforeAll(async () => {
        await request(app, STORE_PATH, {
          method: 'GET',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should record the request duration under the route pattern', () => {
        expect(requestDurationMock.record).toHaveBeenCalledExactlyOnceWith(
          expect.any(Number),
          expect.objectContaining({
            'http.request.method': 'GET',
            'http.response.status_code': 200,
            'http.route': STORE_PATH_PATTERN,
          }),
        );
      });
    });

    describe.each<[string, string, string, number, string]>([
      [
        'a store path with a query string',
        `${STORE_PATH}?expand=managers`,
        'GET',
        400,
        STORE_PATH_PATTERN,
      ],
      ['an unknown path', '/v1/unknown', 'GET', 404, '/*'],
      ['a PUT to a store path', STORE_PATH, 'PUT', 405, '/*'],
    ])(
      'when called, and %s is requested',
      (
        _: string,
        path: string,
        method: string,
        status: number,
        route: string,
      ) => {
        beforeAll(async () => {
          await request(app, path, {
            method,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should record the request duration under ${route}`, () => {
          expect(requestDurationMock.record).toHaveBeenCalledExactlyOnceWith(
            expect.any(Number),
            expect.objectContaining({
              'http.request.method': method,
              'http.response.status_code': status,
              'http.route': route,
            }),
          );
        });
      },
    );
  });
});
