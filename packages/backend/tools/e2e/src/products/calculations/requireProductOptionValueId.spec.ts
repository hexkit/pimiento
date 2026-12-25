import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductOptionValue } from '@pimiento/backend-http';

import { requireProductOptionValueId } from './requireProductOptionValueId.js';

const VALUES: readonly ProductOptionValue[] = [
  { id: 'b2000000-0000-4000-8000-000000000001', value: 'S' },
  { id: 'b2000000-0000-4000-8000-000000000002', value: 'M' },
];

describe(requireProductOptionValueId, () => {
  describe('having a value of the option', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireProductOptionValueId(VALUES, 'M');
      });

      it('should return its identifier', () => {
        expect(result).toBe('b2000000-0000-4000-8000-000000000002');
      });
    });
  });

  describe('having a value the option does not have', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          requireProductOptionValueId(VALUES, 'XL');
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The product option has no value "XL"'),
        );
      });
    });
  });
});
