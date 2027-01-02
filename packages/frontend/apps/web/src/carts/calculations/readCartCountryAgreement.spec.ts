import { beforeAll, describe, expect, it } from 'vitest';

import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { readCartCountryAgreement } from './readCartCountryAgreement.ts';

describe(readCartCountryAgreement, () => {
  describe.each<[string, CartCountryAgreement]>([
    ['country', 'country'],
    ['country-and-address', 'country-and-address'],
    ['none', 'none'],
    ['anything', 'none'],
    ['', 'none'],
  ])(
    'having "%s"',
    (agreementFixture: string, expectedResult: CartCountryAgreement) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const formData: FormData = new FormData();
          formData.set('agreement', agreementFixture);

          result = readCartCountryAgreement(formData);
        });

        it('should return the agreement', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
