import { beforeAll, describe, expect, it } from 'vitest';

import { listIso3166SubdivisionLineage } from './listIso3166SubdivisionLineage.js';

describe(listIso3166SubdivisionLineage, () => {
  describe.each<[string, string, string, string[]]>([
    ['a province inside a region', 'ES', 'M', ['M', 'MD']],
    ['a region', 'ES', 'MD', ['MD']],
    ['three levels', 'FR', '67', ['67', '6AE', 'GES']],
    ['a province of Belgium', 'BE', 'VAN', ['VAN', 'VLG']],
    ['a municipality of Estonia', 'EE', '784', ['784', '37']],
    ['a council of Scotland', 'GB', 'EDH', ['EDH', 'SCT', 'GBN', 'UKM']],
    ['a council of Wales', 'GB', 'CRF', ['CRF', 'WLS', 'EAW', 'GBN', 'UKM']],
    ['a district of Northern Ireland', 'GB', 'BFS', ['BFS', 'NIR', 'UKM']],
    ['a province of Equatorial Guinea', 'GQ', 'AN', ['AN', 'I']],
    ['a province of Indonesia', 'ID', 'AC', ['AC', 'SM']],
    ['a municipality of Iceland', 'IS', 'AKN', ['AKN', '3']],
    ['an unassigned code', 'ES', 'XX', ['XX']],
  ])(
    'having %s',
    (
      _: string,
      countryCodeFixture: string,
      subdivisionCodeFixture: string,
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listIso3166SubdivisionLineage(
            countryCodeFixture,
            subdivisionCodeFixture,
          );
        });

        it('should return the code and the ones that contain it', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
