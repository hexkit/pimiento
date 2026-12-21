import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type MockInstance,
  vitest,
} from 'vitest';

import { HttpOperationFixtures } from '../fixtures/HttpOperationFixtures.js';
import { type HttpApiDriverOptions } from '../models/HttpApiDriverOptions.js';
import { type HttpRequest } from '../models/HttpRequest.js';
import { type RecordedHttpResponse } from '../models/RecordedHttpResponse.js';
import { HttpApiDriver } from './HttpApiDriver.js';

describe(HttpApiDriver, () => {
  let optionsFixture: HttpApiDriverOptions;
  let fetchMock: Mock<typeof fetch>;
  let httpApiDriver: HttpApiDriver;

  beforeAll(() => {
    optionsFixture = {
      forwarding: {
        clientAddress: '198.18.0.1',
        secret: 'e2e-forwarding-secret-with-32-characters',
      },
      httpApiUrl: 'http://127.0.0.1:20021',
    };
    fetchMock = vitest.fn();

    vitest.stubGlobal('fetch', fetchMock);

    httpApiDriver = new HttpApiDriver(optionsFixture);
  });

  afterAll(() => {
    vitest.unstubAllGlobals();
  });

  describe('.isReachable', () => {
    describe('when called, and fetch() resolves an ok response', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockResolvedValueOnce(new Response('{}', { status: 200 }));

        result = await httpApiDriver.isReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call fetch()', () => {
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(
          new URL('http://127.0.0.1:20021/docs/spec'),
          { signal: expect.any(AbortSignal) },
        );
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });

    describe('when called, and fetch() resolves a failed response', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }));

        result = await httpApiDriver.isReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });

    describe('when called, and fetch() rejects', () => {
      let result: unknown;

      beforeAll(async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));

        result = await httpApiDriver.isReachable();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });

  describe('.send', () => {
    describe('having a request with an access token and a body', () => {
      let requestFixture: HttpRequest;

      beforeAll(() => {
        requestFixture = {
          accessToken: 'access-token',
          body: { email: 'alice@e2e.pimiento.test' },
          operation: HttpOperationFixtures.withMethodPost,
        };
      });

      describe('when called, and fetch() resolves a JSON response', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            new Response('{"id":"user-id"}', {
              headers: { 'content-type': 'application/json' },
              status: 201,
            }),
          );

          result = await httpApiDriver.send(requestFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch()', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
          expect(fetchMock).toHaveBeenCalledWith(
            new URL('http://127.0.0.1:20021/v1/users/password'),
            {
              body: '{"email":"alice@e2e.pimiento.test"}',
              headers: new Headers({
                accept: 'application/json, application/problem+json',
                authorization: 'Bearer access-token',
                'content-type': 'application/json',
                'pimiento-client-address': '198.18.0.1',
                'pimiento-forwarding-secret':
                  'e2e-forwarding-secret-with-32-characters',
              }),
              method: 'POST',
              signal: expect.any(AbortSignal),
            },
          );
        });

        it('should return a RecordedHttpResponse', () => {
          const expected: RecordedHttpResponse = {
            body: { id: 'user-id' },
            headers: { 'content-type': 'application/json' },
            operation: requestFixture.operation,
            status: 201,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    });

    describe('having a request without an access token or a body', () => {
      let requestFixture: HttpRequest;

      beforeAll(() => {
        requestFixture = {
          operation: HttpOperationFixtures.any,
        };
      });

      describe('when called, and fetch() resolves an empty response', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

          result = await httpApiDriver.send(requestFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch()', () => {
          expect(fetchMock).toHaveBeenCalledTimes(1);
          expect(fetchMock).toHaveBeenCalledWith(
            new URL('http://127.0.0.1:20021/v1/users/me'),
            {
              headers: new Headers({
                accept: 'application/json, application/problem+json',
                'pimiento-client-address': '198.18.0.1',
                'pimiento-forwarding-secret':
                  'e2e-forwarding-secret-with-32-characters',
              }),
              method: 'GET',
              signal: expect.any(AbortSignal),
            },
          );
        });

        it('should return a RecordedHttpResponse without a body', () => {
          const expected: RecordedHttpResponse = {
            body: undefined,
            headers: {},
            operation: requestFixture.operation,
            status: 204,
          };

          expect(result).toStrictEqual(expected);
        });
      });

      describe('when called, and fetch() resolves a non JSON response', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(
            new Response('Bad Gateway', { status: 502 }),
          );

          try {
            await httpApiDriver.send(requestFixture);
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an Error', () => {
          const expected: Partial<Error> = {
            message: 'Expected JSON from GET /v1/users/me (502): Bad Gateway',
          };

          expect(result).toBeInstanceOf(Error);
          expect(result).toStrictEqual(expect.objectContaining(expected));
        });
      });
    });

    describe('having a request with a query', () => {
      let requestFixture: HttpRequest;

      beforeAll(() => {
        requestFixture = {
          operation: HttpOperationFixtures.any,
          query: {
            emailLike: 'smith',
            ids: ['first-id', 'second-id'],
            page: '2',
          },
        };
      });

      describe('when called, and fetch() resolves an empty response', () => {
        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

          await httpApiDriver.send(requestFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() with the query in the URL, repeating each value of an array', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            new URL(
              'http://127.0.0.1:20021/v1/users/me?emailLike=smith&ids=first-id&ids=second-id&page=2',
            ),
            expect.any(Object),
          );
        });
      });
    });

    describe('having a request with path parameters', () => {
      let requestFixture: HttpRequest;

      beforeAll(() => {
        requestFixture = {
          operation: HttpOperationFixtures.withPathParameters,
          pathParameters: {
            storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
            userId: 'not a/uuid',
          },
        };
      });

      describe('when called, and fetch() resolves an empty response', () => {
        let result: unknown;

        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

          result = await httpApiDriver.send(requestFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() with the encoded parameters in the path', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            new URL(
              'http://127.0.0.1:20021/v1/stores/2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b/managers/not%20a%2Fuuid',
            ),
            expect.objectContaining({ method: 'PUT' }),
          );
        });

        it('should record the response under the operation template', () => {
          expect(result).toMatchObject({
            operation: HttpOperationFixtures.withPathParameters,
          });
        });
      });
    });

    describe.each<[string, number | undefined, number]>([
      ['a timeout', 250, 250],
      ['no timeout', undefined, 10_000],
    ])(
      'having a request with %s',
      (_: string, timeoutMs: number | undefined, expectedTimeoutMs: number) => {
        let requestFixture: HttpRequest;

        beforeAll(() => {
          requestFixture = {
            operation: HttpOperationFixtures.any,
            ...(timeoutMs === undefined ? {} : { timeoutMs }),
          };
        });

        describe('when called, and fetch() resolves an empty response', () => {
          let abortSignalTimeoutSpy: MockInstance<typeof AbortSignal.timeout>;

          beforeAll(async () => {
            abortSignalTimeoutSpy = vitest.spyOn(AbortSignal, 'timeout');
            fetchMock.mockResolvedValueOnce(
              new Response(null, { status: 204 }),
            );

            await httpApiDriver.send(requestFixture);
          });

          afterAll(() => {
            abortSignalTimeoutSpy.mockRestore();
            vitest.clearAllMocks();
          });

          it('should cancel the request after the timeout', () => {
            expect(abortSignalTimeoutSpy).toHaveBeenCalledExactlyOnceWith(
              expectedTimeoutMs,
            );
          });
        });
      },
    );

    describe('having a driver without forwarding', () => {
      let requestFixture: HttpRequest;
      let httpApiDriverWithoutForwarding: HttpApiDriver;

      beforeAll(() => {
        requestFixture = {
          operation: HttpOperationFixtures.any,
        };
        httpApiDriverWithoutForwarding = new HttpApiDriver({
          forwarding: undefined,
          httpApiUrl: 'http://127.0.0.1:20021',
        });
      });

      describe('when called, and fetch() resolves an empty response', () => {
        beforeAll(async () => {
          fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

          await httpApiDriverWithoutForwarding.send(requestFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fetch() without forwarding headers', () => {
          expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
            new URL('http://127.0.0.1:20021/v1/users/me'),
            {
              headers: new Headers({
                accept: 'application/json, application/problem+json',
              }),
              method: 'GET',
              signal: expect.any(AbortSignal),
            },
          );
        });
      });
    });
  });
});
