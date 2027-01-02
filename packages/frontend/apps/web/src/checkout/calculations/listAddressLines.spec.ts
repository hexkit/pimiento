import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAddress } from '@pimiento/backend-http';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { listAddressLines } from './listAddressLines.ts';

describe(listAddressLines, () => {
  describe.each<[string, CartAddress, string[]]>([
    [
      'every field',
      CheckoutFixtures.bilbaoAddress,
      [
        'Ada Lovelace',
        'Analytical Engines',
        'Gran Vía 1',
        '3 B',
        '48001 Bilbao',
        'Bizkaia',
        'Spain',
        '+34 600 000 000',
      ],
    ],
    [
      'only the required fields',
      {
        ...CheckoutFixtures.bilbaoAddress,
        address2: null,
        company: null,
        phone: null,
        postalCode: null,
        provinceCode: null,
      },
      ['Ada Lovelace', 'Gran Vía 1', 'Bilbao', 'Spain'],
    ],
  ])(
    'having %s',
    (_: string, addressFixture: CartAddress, expectedResult: string[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listAddressLines(addressFixture);
        });

        it('should return a line for each part it has', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
