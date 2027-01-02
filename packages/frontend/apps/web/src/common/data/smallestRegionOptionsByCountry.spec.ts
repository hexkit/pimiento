import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoOption } from '../models/GeoOption.ts';
import { regionOptionsByCountry } from './regionOptionsByCountry.ts';
import { smallestRegionOptionsByCountry } from './smallestRegionOptionsByCountry.ts';

describe('smallest region options by country', () => {
  describe.each<[string, string, string[], string[]]>([
    ['Spain', 'ES', ['BI', 'CE', 'M', 'TF'], ['CN', 'MD', 'PV']],
    ['the United Kingdom', 'GB', ['EDH', 'BFS'], ['SCT', 'NIR', 'UKM']],
    ['Belgium', 'BE', ['BRU', 'VAN'], ['VLG', 'WAL']],
    ['Estonia', 'EE', ['784'], ['37']],
    ['Equatorial Guinea', 'GQ', ['AN'], ['C', 'I']],
    ['Indonesia', 'ID', ['AC'], ['SM']],
    ['Iceland', 'IS', ['AKN'], ['3']],
  ])(
    'having %s',
    (
      _: string,
      countryCodeFixture: string,
      expectedCodes: string[],
      unexpectedCodes: string[],
    ) => {
      let codes: string[];

      beforeAll(() => {
        codes = (
          smallestRegionOptionsByCountry.get(countryCodeFixture) ?? []
        ).map(({ code }: GeoOption): string => code);
      });

      it('should have the regions that contain no other', () => {
        expect(codes).toStrictEqual(expect.arrayContaining(expectedCodes));
      });

      it('should not have the ones that contain others', () => {
        expect(
          codes.filter((code: string): boolean =>
            unexpectedCodes.includes(code),
          ),
        ).toStrictEqual([]);
      });
    },
  );

  describe('having a country without regions', () => {
    it('should have nothing', () => {
      expect(smallestRegionOptionsByCountry.get('PR')).toBeUndefined();
    });
  });

  describe('having every country with regions', () => {
    it('should leave none without an option', () => {
      expect([...smallestRegionOptionsByCountry.keys()]).toStrictEqual([
        ...regionOptionsByCountry.keys(),
      ]);
      expect([...smallestRegionOptionsByCountry.values()]).not.toContainEqual(
        [],
      );
    });
  });
});
