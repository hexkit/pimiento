import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductAttributes } from '@pimiento/backend-product-application';

import { type ProductAttributesMessage } from '../models/ProductAttributesMessage.js';
import { readProductAttributes } from './readProductAttributes.js';

describe(readProductAttributes, () => {
  describe.each<[string, ProductAttributesMessage, ProductAttributes]>([
    [
      'no attributes',
      {},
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
      messageFixture: ProductAttributesMessage,
      expected: ProductAttributes,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductAttributes(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
