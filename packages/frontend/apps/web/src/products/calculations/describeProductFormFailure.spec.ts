import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeProductFormFailure } from './describeProductFormFailure.ts';

describe(describeProductFormFailure, () => {
  describe.each<[string, HttpApiFailureCode, string]>([
    ['code "invalid-request"', 'invalid-request', 'Use a title.'],
    ['another code', 'product-not-found', 'That product no longer exists.'],
  ])(
    'having %s',
    (_: string, inputFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeProductFormFailure(inputFixture, 'Use a title.');
        });

        it('should return the message', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
