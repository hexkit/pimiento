import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildHttpCartShippingOption } from './buildHttpCartShippingOption.js';

describe(buildHttpCartShippingOption, () => {
  describe('having an amount', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartShippingOption(
          CartFixtures.anyCartShippingOption,
        );
      });

      it('should return the shipping option', () => {
        expect(result).toStrictEqual(CartFixtures.anyHttpCartShippingOption);
      });
    });
  });

  describe('having no amount', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCartShippingOption({
            ...CartFixtures.anyCartShippingOption,
            amount: undefined,
          });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            'The cart service answered with a shipping option without its amount',
          ),
        );
      });
    });
  });
});
