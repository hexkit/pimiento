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
import { putToHttpApi } from './putToHttpApi.ts';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';
const PATH_FIXTURE: string = '/v1/stores/store-id/managers/user-id';
const HEADERS_FIXTURE: Readonly<Record<string, string>> = {
  authorization: 'Bearer token',
};

describe(putToHttpApi, () => {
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

      await putToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a PUT without headers', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          cache: 'no-store',
          headers: {},
          method: 'PUT',
        },
      );
    });
  });

  describe('when called with headers', () => {
    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      await putToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE, HEADERS_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a PUT and the headers', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          cache: 'no-store',
          headers: HEADERS_FIXTURE,
          method: 'PUT',
        },
      );
    });
  });

  describe('when called, and fetch() rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      result = await putToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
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

      result = await putToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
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

  describe('when called, and fetch() resolves a No Content response', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      result = await putToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a success without a value', () => {
      const expected: HttpApiResult<undefined> = {
        isSuccess: true,
        value: undefined,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
