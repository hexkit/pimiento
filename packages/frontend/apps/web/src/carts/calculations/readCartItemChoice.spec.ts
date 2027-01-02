import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { readCartItemChoice } from './readCartItemChoice.ts';

function buildFormData(
  overrides: Partial<Record<keyof CartItemChoice, string>>,
): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries({
    ...CartFixtures.anyChoice,
    ...overrides,
  })) {
    formData.set(name, String(value));
  }

  return formData;
}

describe(readCartItemChoice, () => {
  describe.each<[string, string]>([
    ['one unit', '1'],
    ['999 units', '999'],
  ])('having %s', (_: string, quantityFixture: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readCartItemChoice(
          buildFormData({ quantity: quantityFixture }),
        );
      });

      it('should return the choice', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyChoice,
          quantity: Number(quantityFixture),
        });
      });
    });
  });

  describe.each<[string, Partial<Record<keyof CartItemChoice, string>>]>([
    ['no units', { quantity: '0' }],
    ['1000 units', { quantity: '1000' }],
    ['half a unit', { quantity: '0.5' }],
    ['a quantity that is not a number', { quantity: 'two' }],
    ['no quantity', { quantity: '' }],
    ['a text that is not a country code', { countryCode: 'XX' }],
    ['a store that is not a UUID', { storeId: '../users/me' }],
    ['a product that is not a UUID', { productId: '../users/me' }],
    ['a variant that is not a UUID', { productVariantId: '' }],
  ])(
    'having %s',
    (
      _: string,
      overridesFixture: Partial<Record<keyof CartItemChoice, string>>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readCartItemChoice(buildFormData(overridesFixture));
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    },
  );
});
