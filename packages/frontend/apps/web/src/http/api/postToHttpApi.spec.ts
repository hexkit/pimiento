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
import { postToHttpApi } from './postToHttpApi.ts';

const HTTP_API_URL_FIXTURE: string = 'https://api.pimiento.test';
const PATH_FIXTURE: string = '/v1/users/password';
const BODY_FIXTURE: object = { email: 'shopper@pimiento.test' };

function buildJsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
    status,
  });
}

describe(postToHttpApi, () => {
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

      await postToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE, BODY_FIXTURE);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call fetch() with a JSON POST', () => {
      expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
        `${HTTP_API_URL_FIXTURE}${PATH_FIXTURE}`,
        {
          body: JSON.stringify(BODY_FIXTURE),
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
        },
      );
    });
  });

  describe('when called with headers', () => {
    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));

      await postToHttpApi(HTTP_API_URL_FIXTURE, PATH_FIXTURE, BODY_FIXTURE, {
        'Content-Type': 'text/plain',
        'Pimiento-Client-Address': '203.0.113.7',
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
            'Content-Type': 'application/json',
            'Pimiento-Client-Address': '203.0.113.7',
          },
          method: 'POST',
        },
      );
    });
  });

  describe('when called, and fetch() rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      result = await postToHttpApi(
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

      result = await postToHttpApi(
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

  describe.each<[string, number]>([
    ['No Content', 204],
    ['Accepted', 202],
  ])(
    'when called, and fetch() resolves a %s response',
    (_statusName: string, status: number) => {
      let result: unknown;

      beforeAll(async () => {
        fetchSpy.mockResolvedValueOnce(new Response(null, { status }));

        result = await postToHttpApi(
          HTTP_API_URL_FIXTURE,
          PATH_FIXTURE,
          BODY_FIXTURE,
        );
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
    },
  );

  describe('when called, and fetch() resolves a problem response', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(
        buildJsonResponse(
          {
            code: 'email-already-used',
            status: 409,
            title: 'Conflict',
            type: 'about:blank',
          },
          409,
        ),
      );

      result = await postToHttpApi(
        HTTP_API_URL_FIXTURE,
        PATH_FIXTURE,
        BODY_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return a failure with the problem code', () => {
      const expected: HttpApiResult<undefined> = {
        code: 'email-already-used',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });

  describe('when called, and fetch() resolves an error response without JSON', () => {
    let result: unknown;

    beforeAll(async () => {
      fetchSpy.mockResolvedValueOnce(
        new Response('Bad gateway', { status: 502 }),
      );

      result = await postToHttpApi(
        HTTP_API_URL_FIXTURE,
        PATH_FIXTURE,
        BODY_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should return an "internal-error" failure', () => {
      const expected: HttpApiResult<undefined> = {
        code: 'internal-error',
        isSuccess: false,
      };

      expect(result).toStrictEqual(expected);
    });
  });
});
