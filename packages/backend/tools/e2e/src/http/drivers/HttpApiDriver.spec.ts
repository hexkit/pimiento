import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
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
      clientAddress: '198.18.0.1',
      forwardingSecret: 'e2e-forwarding-secret-with-32-characters',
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
              headers: { 'Content-Type': 'application/json' },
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
                Accept: 'application/json, application/problem+json',
                Authorization: 'Bearer access-token',
                'Content-Type': 'application/json',
                'Pimiento-Client-Address': optionsFixture.clientAddress,
                'Pimiento-Forwarding-Secret': optionsFixture.forwardingSecret,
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
                Accept: 'application/json, application/problem+json',
                'Pimiento-Client-Address': optionsFixture.clientAddress,
                'Pimiento-Forwarding-Secret': optionsFixture.forwardingSecret,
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
  });
});
