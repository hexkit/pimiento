import { beforeAll, describe, expect, it } from 'vitest';

import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxAddressField } from '../models/TaxAddressField.js';
import { evaluateProvince } from './evaluateProvince.js';

describe(evaluateProvince, () => {
  describe.each<[string, string, string, Truth<TaxAddressField>]>([
    ['the same province', 'TF', 'TF', { holds: true, isDecided: true }],
    [
      'an area of a region and an address in one of its provinces',
      'CN',
      'TF',
      { holds: true, isDecided: true },
    ],
    [
      'an area of a province and an address that names only its region',
      'TF',
      'CN',
      { isDecided: false, missing: [TaxAddressField.provinceCode] },
    ],
    [
      'an area of a region and an address in a province of another one',
      'CN',
      'M',
      { holds: false, isDecided: true },
    ],
    [
      'two provinces of one region',
      'TF',
      'GC',
      { holds: false, isDecided: true },
    ],
  ])(
    'having %s',
    (
      _: string,
      areaProvinceCodeFixture: string,
      provinceCodeFixture: string,
      expected: Truth<TaxAddressField>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = evaluateProvince(
            areaProvinceCodeFixture,
            provinceCodeFixture,
            'ES',
          );
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
