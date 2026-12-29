import { beforeAll, describe, expect, it } from 'vitest';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { buildTaxFormState } from './buildTaxFormState.ts';

describe(buildTaxFormState, () => {
  describe.each<[string, HttpApiResult<TaxItem>, TaxFormState]>([
    [
      'a success',
      { isSuccess: true, value: TaxClassFixtures.any },
      {
        failureCode: undefined,
        savedCount: 3,
        savedName: TaxClassFixtures.any.name,
      },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      {
        failureCode: HttpApiResultFixtures.anyFailure.code,
        savedCount: 2,
        savedName: undefined,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: HttpApiResult<TaxItem>,
      expected: TaxFormState,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxFormState(
            { failureCode: undefined, savedCount: 2, savedName: undefined },
            inputFixture,
          );
        });

        it('should return the next state', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
