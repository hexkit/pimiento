import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductAttributesChanges } from '@pimiento/backend-product-application';

import { type ProductAttributesChangesMessage } from '../models/ProductAttributesChangesMessage.js';
import { readProductAttributesChanges } from './readProductAttributesChanges.js';

describe(readProductAttributesChanges, () => {
  describe.each<
    [string, ProductAttributesChangesMessage, ProductAttributesChanges]
  >([
    [
      'no attributes',
      {},
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
    ],
    [
      'cleared attributes',
      {
        height: {},
        hsCode: {},
        length: {},
        material: {},
        midCode: {},
        originCountry: {},
        weight: {},
        width: {},
      },
      {
        height: null,
        hsCode: null,
        length: null,
        material: null,
        midCode: null,
        originCountry: null,
        weight: null,
        width: null,
      },
    ],
    [
      'every attribute',
      {
        height: { value: 1 },
        hsCode: { value: '620520' },
        length: { value: 2 },
        material: { value: 'Linen' },
        midCode: { value: 'ES1' },
        originCountry: { value: 'ES' },
        weight: { value: 3 },
        width: { value: 0 },
      },
      {
        height: 1,
        hsCode: '620520',
        length: 2,
        material: 'Linen',
        midCode: 'ES1',
        originCountry: 'ES',
        weight: 3,
        width: 0,
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: ProductAttributesChangesMessage,
      expected: ProductAttributesChanges,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductAttributesChanges(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
