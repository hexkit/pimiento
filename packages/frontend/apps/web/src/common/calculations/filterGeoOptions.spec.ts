import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoOption } from '../models/GeoOption.ts';
import { filterGeoOptions } from './filterGeoOptions.ts';

const ALAND_ISLANDS_OPTION: GeoOption = {
  code: 'AX',
  hint: 'AX',
  label: 'Åland Islands',
};
const MADRID_OPTION: GeoOption = {
  code: 'M',
  hint: 'ES-M · Madrid, Comunidad de',
  label: 'Madrid',
};
const SPAIN_OPTION: GeoOption = { code: 'ES', hint: 'ES', label: 'Spain' };

const OPTIONS: readonly GeoOption[] = [
  ALAND_ISLANDS_OPTION,
  MADRID_OPTION,
  SPAIN_OPTION,
];

describe(filterGeoOptions, () => {
  describe.each<[string, string, GeoOption[]]>([
    ['an empty text', '', [ALAND_ISLANDS_OPTION, MADRID_OPTION, SPAIN_OPTION]],
    [
      'a blank text',
      '   ',
      [ALAND_ISLANDS_OPTION, MADRID_OPTION, SPAIN_OPTION],
    ],
    ['a label match in another case', 'SPA', [SPAIN_OPTION]],
    ['a label match without accents', 'aland', [ALAND_ISLANDS_OPTION]],
    ['a label match padded with spaces', '  spain  ', [SPAIN_OPTION]],
    ['a hint match', 'es-m', [MADRID_OPTION]],
    [
      'a text with accents matching an unaccented label',
      'Mádrid',
      [MADRID_OPTION],
    ],
    ['no match', 'France', []],
  ])('having %s', (_: string, textFixture: string, expected: GeoOption[]) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = filterGeoOptions(OPTIONS, textFixture);
      });

      it('should return the matching options', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
