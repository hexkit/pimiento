import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type HttpApiResult } from '../models/HttpApiResult.ts';
import { readHttpApiResult } from './readHttpApiResult.ts';

function buildJsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json' },
    status,
  });
}

describe(readHttpApiResult, () => {
  describe('when called, and the response rejects', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await readHttpApiResult(
        Promise.reject(new TypeError('Failed to fetch')),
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

  describe('when called, and the response resolves a JSON success response', () => {
    let valueFixture: object;

    let result: unknown;

    beforeAll(async () => {
      valueFixture = { id: 'user-id' };

      result = await readHttpApiResult(
        Promise.resolve(buildJsonResponse(valueFixture, 201)),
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
    'when called, and the response resolves a %s response',
    (_statusName: string, status: number) => {
      let result: unknown;

      beforeAll(async () => {
        result = await readHttpApiResult(
          Promise.resolve(new Response(null, { status })),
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

  describe('when called, and the response resolves a problem response', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await readHttpApiResult(
        Promise.resolve(
          buildJsonResponse(
            {
              code: 'email-already-used',
              status: 409,
              title: 'Conflict',
              type: 'about:blank',
            },
            409,
          ),
        ),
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

  describe('when called, and the response resolves an error response without JSON', () => {
    let result: unknown;

    beforeAll(async () => {
      result = await readHttpApiResult(
        Promise.resolve(new Response('Bad gateway', { status: 502 })),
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
