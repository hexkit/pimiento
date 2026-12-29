import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';

import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { describeTaxZoneArea } from './describeTaxZoneArea.ts';

describe(describeTaxZoneArea, () => {
  describe.each<[string, TaxZoneArea, string]>([
    ['a country', TaxZoneFixtures.anyArea, 'Spain'],
    ['a province', TaxZoneFixtures.anyExcludedArea, 'Las Palmas, Spain'],
    [
      'an exact postal code of a city',
      TaxZoneFixtures.withPostalCodeExact,
      '35001, Las Palmas, Las Palmas, Spain',
    ],
    [
      'a postal code prefix',
      TaxZoneFixtures.withPostalCodePrefix,
      '35…, Spain',
    ],
    [
      'a postal code range',
      TaxZoneFixtures.withPostalCodeRange,
      '38000 to 38999, Spain',
    ],
  ])('having %s', (_: string, inputFixture: TaxZoneArea, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeTaxZoneArea(inputFixture);
      });

      it('should describe the area', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
