import { beforeAll, describe, expect, it } from 'vitest';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import { buildProductFormState } from './buildProductFormState.ts';

describe(buildProductFormState, () => {
  describe.each<[string, HttpApiResult<string>, ProductFormState]>([
    [
      'a failure',
      HttpApiResultFixtures.withCodeForbidden,
      { failureCode: 'forbidden', savedCount: 2, savedName: undefined },
    ],
    [
      'a success',
      { isSuccess: true, value: 'sweater' },
      { failureCode: undefined, savedCount: 3, savedName: 'Saved sweater' },
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: HttpApiResult<string>,
      expected: ProductFormState,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductFormState(
            {
              failureCode: 'internal-error',
              savedCount: 2,
              savedName: undefined,
            },
            inputFixture,
            (value: string): string => `Saved ${value}`,
          );
        });

        it('should return the new state', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
