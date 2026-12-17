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
import { getFromHttpApi } from './getFromHttpApi.ts';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';
const PATH_FIXTURE: string = '/v1/users/me';
const HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: 'Bearer token',
};

describe(getFromHttpApi, () => {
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

      await getFromHttpApi<object>(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a GET without headers', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          cache: 'no-store',
          headers: {},
          method: 'GET',
        },
      );
    });
  });

  describe('when called with headers', () => {
    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      await getFromHttpApi<object>(
        HTTP_API_URL_FIXTURE,
        PATH_FIXTURE,
        HEADERS_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a GET and the headers', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          cache: 'no-store',
          headers: HEADERS_FIXTURE,
          method: 'GET',
        },
      );
    });
  });

  describe('when called, and fetch() rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      result = await getFromHttpApi<object>(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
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

  describe('when called, and fetch() resolves a problem response', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            code: 'authentication-required',
            status: 401,
            title: 'Unauthorized',
            type: 'about:blank',
          }),
          {
            headers: { 'content-type': 'application/problem+json' },
            status: 401,
          },
        ),
      );

      result = await getFromHttpApi<object>(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a failure with the problem code', () => {
      const expected: HttpApiResult<undefined> = {
        code: 'authentication-required',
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

      fetchSpy.mockResolvedValueOnce(
        new Response(JSON.stringify(valueFixture), {
          headers: { 'content-type': 'application/json' },
          status: 200,
        }),
      );

      result = await getFromHttpApi<object>(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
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
