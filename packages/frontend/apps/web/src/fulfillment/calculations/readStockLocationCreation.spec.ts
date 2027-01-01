import { beforeAll, describe, expect, it } from 'vitest';

import { type StockLocationCreation } from '@pimiento/backend-http';

import { readStockLocationCreation } from './readStockLocationCreation.ts';

function buildFormData(fields: Readonly<Record<string, string>>): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

describe(readStockLocationCreation, () => {
  describe.each<
    [string, Readonly<Record<string, string>>, StockLocationCreation]
  >([
    [
      'every field',
      {
        address1: ' Muelle de Uribitarte 1 ',
        address2: 'Dock 4',
        city: 'Bilbao',
        company: 'Harbor and Pine',
        countryCode: 'ES',
        name: ' Bilbao warehouse ',
        phone: '+34 944 000 000',
        postalCode: '48001',
        provinceCode: 'BI',
      },
      {
        address: {
          address1: 'Muelle de Uribitarte 1',
          address2: 'Dock 4',
          city: 'Bilbao',
          company: 'Harbor and Pine',
          countryCode: 'ES',
          phone: '+34 944 000 000',
          postalCode: '48001',
          provinceCode: 'BI',
        },
        name: 'Bilbao warehouse',
      },
    ],
    [
      'blank optional fields and no region',
      {
        address1: 'Caya Betico Croes 1',
        address2: ' ',
        city: '',
        company: '',
        countryCode: 'AW',
        name: 'Oranjestad',
        phone: '',
        postalCode: '',
      },
      {
        address: {
          address1: 'Caya Betico Croes 1',
          address2: null,
          city: null,
          company: null,
          countryCode: 'AW',
          phone: null,
          postalCode: null,
          provinceCode: null,
        },
        name: 'Oranjestad',
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      fieldsFixture: Readonly<Record<string, string>>,
      expected: StockLocationCreation,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readStockLocationCreation(buildFormData(fieldsFixture));
        });

        it('should return a StockLocationCreation', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
