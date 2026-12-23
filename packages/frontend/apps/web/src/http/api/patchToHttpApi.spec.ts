import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type MockInstance,
  vitest,
} from 'vitest';

import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { patchToHttpApi } from './patchToHttpApi.ts';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';
const PATH_FIXTURE: string = '/v1/users/password';
const BODY_FIXTURE: object = { email: 'shopper@pimiento.test' };

function buildJsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json' },
    status,
  });
}

describe(patchToHttpApi, () => {
  let fetchSpy: MockInstance<typeof fetch>;

  beforeAll(() => {
    fetchSpy = vitest.spyOn(globalThis, 'fetch');
  });

  afterAll(() => {
    fetchSpy.mockRestore();
  });

  describe('when called', () => {
    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      await patchToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE, BODY_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a JSON PATCH', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          body: JSON.stringify(BODY_FIXTURE),
          cache: 'no-store',
          headers: { 'content-type': 'application/json' },
          method: 'PATCH',
        },
      );
    });
  });

  describe('when called with headers', () => {
    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      await patchToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE, BODY_FIXTURE, {
        'content-type': 'text/plain',
        'pimiento-client-address': '203.0.113.7',
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with the headers and a JSON content type', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          body: JSON.stringify(BODY_FIXTURE),
          cache: 'no-store',
          headers: {
            'content-type': 'application/json',
            'pimiento-client-address': '203.0.113.7',
          },
          method: 'PATCH',
        },
      );
    });
  });

  describe('when called, and fetch() rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      result = await patchToHttpApi(
        HTTP_API_URL_FIXTURE,
        PATH_FIXTURE,
        BODY_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return an "unreachable" failure', () => {
      const expected: HttpApiResult<undefined> = {
        code: 'unreachable',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and fetch() resolves a JSON success response', () => {
    let valueFixture: object;

    let result: unknown;

    beforeAll(async () => {
      valueFixture = { id: 'user-id' };

      fetchSpy.mockResolvedValueOnce(buildJsonResponse(valueFixture, 201));

      result = await patchToHttpApi(
        HTTP_API_URL_FIXTURE,
        PATH_FIXTURE,
        BODY_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a success with the body', () => {
      const expected: HttpApiResult<object> = {
        isSuccess: true,
        value: valueFixture,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
