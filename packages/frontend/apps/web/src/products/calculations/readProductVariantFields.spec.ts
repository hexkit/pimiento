import { beforeAll, describe, expect, it } from 'vitest';

import { readProductVariantFields } from './readProductVariantFields.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductVariantFields, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'every field',
      [
        ['title', 'Red'],
        ['sku', 'RED'],
        ['barcode', '1'],
        ['ean', '2'],
        ['upc', '3'],
        ['rank', '4'],
        ['thumbnail', 'https://images.pimiento.test/a.png'],
        ['optionValueIds', 'red-id'],
        ['imageIds', 'front-id'],
        ['imageIds', 'back-id'],
        ['priceCurrencyCode', 'eur'],
        ['priceAmount', '49.99'],
        ['weight', '0.5'],
      ],
      {
        barcode: '1',
        ean: '2',
        height: null,
        hsCode: null,
        imageIds: ['front-id', 'back-id'],
        length: null,
        material: null,
        midCode: null,
        optionValueIds: ['red-id'],
        originCountry: null,
        priceSet: {
          prices: [{ currencyCode: 'eur', decimals: 2, value: 4999 }],
        },
        rank: 4,
        sku: 'RED',
        thumbnail: 'https://images.pimiento.test/a.png',
        title: 'Red',
        upc: '3',
        weight: 0.5,
        width: null,
      },
    ],
    [
      'only a title',
      [
        ['title', 'Red'],
        ['rank', ''],
      ],
      {
        barcode: null,
        ean: null,
        height: null,
        hsCode: null,
        imageIds: [],
        length: null,
        material: null,
        midCode: null,
        optionValueIds: [],
        originCountry: null,
        priceSet: { prices: [] },
        sku: null,
        thumbnail: null,
        title: 'Red',
        upc: null,
        weight: null,
        width: null,
      },
    ],
    [
      'an invalid amount',
      [
        ['title', 'Red'],
        ['priceCurrencyCode', 'eur'],
        ['priceAmount', 'a lot'],
      ],
      undefined,
    ],
    [
      'an invalid measure',
      [
        ['title', 'Red'],
        ['weight', '-1'],
      ],
      undefined,
    ],
    [
      'an invalid rank',
      [
        ['title', 'Red'],
        ['rank', '-1'],
      ],
      undefined,
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductVariantFields(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
