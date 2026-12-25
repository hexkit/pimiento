import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductAttributesChanges } from '../models/ProductAttributesChanges.js';
import { areValidProductAttributes } from './areValidProductAttributes.js';

describe(areValidProductAttributes, () => {
  describe.each<[string, ProductAttributesChanges, boolean]>([
    [
      'no attributes',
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
      true,
    ],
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
      true,
    ],
    [
      'every attribute',
      {
        height: 1,
        hsCode: '620520',
        length: 1,
        material: 'Linen',
        midCode: 'ES1',
        originCountry: 'ES',
        weight: 1,
        width: 0,
      },
      true,
    ],
    [
      'an invalid height',
      {
        height: -1,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid hsCode',
      {
        height: undefined,
        hsCode: 'a'.repeat(65),
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid length',
      {
        height: undefined,
        hsCode: undefined,
        length: -1,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid material',
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: 'a'.repeat(256),
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid midCode',
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: '',
        originCountry: undefined,
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid originCountry',
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: 'XX',
        weight: undefined,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid weight',
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: -1,
        width: undefined,
      },
      false,
    ],
    [
      'an invalid width',
      {
        height: undefined,
        hsCode: undefined,
        length: undefined,
        material: undefined,
        midCode: undefined,
        originCountry: undefined,
        weight: undefined,
        width: -1,
      },
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      attributesFixture: ProductAttributesChanges,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidProductAttributes(attributesFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
