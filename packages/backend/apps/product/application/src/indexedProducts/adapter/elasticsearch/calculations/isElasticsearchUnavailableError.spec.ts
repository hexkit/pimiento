import { beforeAll, describe, expect, it } from 'vitest';

import { errors } from '@elastic/elasticsearch';

import { ElasticsearchErrorFixtures } from '../fixtures/ElasticsearchErrorFixtures.js';
import { isElasticsearchUnavailableError } from './isElasticsearchUnavailableError.js';

describe(isElasticsearchUnavailableError, () => {
  describe.each<[string, unknown, boolean]>([
    ['a ConnectionError', new errors.ConnectionError('refused'), true],
    ['a TimeoutError', new errors.TimeoutError('timed out'), true],
    [
      'a ResponseError with status 503',
      ElasticsearchErrorFixtures.withStatusCode(503),
      true,
    ],
    [
      'a ResponseError with status 429',
      ElasticsearchErrorFixtures.withStatusCode(429),
      true,
    ],
    [
      'a ResponseError with status 400',
      ElasticsearchErrorFixtures.withStatusCode(400),
      false,
    ],
    ['an Error', new Error('error fixture'), false],
  ])('having %s', (_: string, errorFixture: unknown, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isElasticsearchUnavailableError(errorFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
