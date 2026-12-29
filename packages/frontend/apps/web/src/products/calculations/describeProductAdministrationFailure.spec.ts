import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeProductAdministrationFailure } from './describeProductAdministrationFailure.ts';

describe(describeProductAdministrationFailure, () => {
  describe.each<[string, HttpApiFailureCode, string]>([
    [
      'code "product-not-found"',
      'product-not-found',
      'That product no longer exists.',
    ],
    [
      'code "product-option-in-use"',
      'product-option-in-use',
      'A product or a variant still uses that option, or a value you are removing. Change those products and variants first.',
    ],
    [
      'code "tax-class-not-found"',
      'tax-class-not-found',
      'That tax class no longer exists. Choose another tax class.',
    ],
    [
      'code "forbidden"',
      'forbidden',
      'Only admins and managers of this store can manage its products.',
    ],
    [
      'a code of any feature',
      'service-unavailable',
      describeHttpApiFailure('service-unavailable'),
    ],
  ])(
    'having %s',
    (_: string, inputFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeProductAdministrationFailure(inputFixture);
        });

        it('should return the message', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
