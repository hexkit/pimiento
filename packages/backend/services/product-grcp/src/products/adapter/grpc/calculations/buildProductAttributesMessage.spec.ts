import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductAttributes } from '@pimiento/backend-product-application';

import { type ProductAttributesMessage } from '../models/ProductAttributesMessage.js';
import { buildProductAttributesMessage } from './buildProductAttributesMessage.js';

describe(buildProductAttributesMessage, () => {
  describe.each<[string, ProductAttributes, ProductAttributesMessage]>([
    [
      'null attributes',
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
      'every attribute',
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
      attributesFixture: ProductAttributes,
      expected: ProductAttributesMessage,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildProductAttributesMessage(attributesFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
