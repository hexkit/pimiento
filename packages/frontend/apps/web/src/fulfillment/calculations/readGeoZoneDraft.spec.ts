import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoZoneDraft } from '../models/GeoZoneDraft.ts';
import { readGeoZoneDraft } from './readGeoZoneDraft.ts';

function buildFormData(
  entries: readonly (readonly [string, string])[],
): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of entries) {
    formData.append(name, value);
  }

  return formData;
}

describe(readGeoZoneDraft, () => {
  describe.each<[string, readonly (readonly [string, string])[], GeoZoneDraft]>(
    [
      [
        'a full form',
        [
          ['city', '  Madrid  '],
          ['countryCode', 'ES'],
          ['coverage', 'zip'],
          ['provinceCode', 'M'],
          ['provinceCode', 'B'],
          ['zips', '28013 28014'],
        ],
        {
          city: 'Madrid',
          countryCode: 'ES',
          coverage: 'zip',
          provinceCodes: ['M', 'B'],
          zips: ['28013', '28014'],
        },
      ],
      [
        'an empty form',
        [],
        {
          city: '',
          countryCode: '',
          coverage: 'country',
          provinceCodes: [],
          zips: [],
        },
      ],
      [
        'an unknown coverage',
        [
          ['countryCode', 'ES'],
          ['coverage', 'continent'],
        ],
        {
          city: '',
          countryCode: 'ES',
          coverage: 'country',
          provinceCodes: [],
          zips: [],
        },
      ],
      [
        'zips split by spaces, commas, semicolons and new lines with blanks and duplicates',
        [
          ['coverage', 'zip'],
          ['zips', ' 28013,28014;\n28015 ,, 28013\r\n\t28016; '],
        ],
        {
          city: '',
          countryCode: '',
          coverage: 'zip',
          provinceCodes: [],
          zips: ['28013', '28014', '28015', '28016'],
        },
      ],
      [
        'empty province codes',
        [
          ['coverage', 'province'],
          ['provinceCode', ''],
          ['provinceCode', 'M'],
          ['provinceCode', ''],
        ],
        {
          city: '',
          countryCode: '',
          coverage: 'province',
          provinceCodes: ['M'],
          zips: [],
        },
      ],
    ],
  )(
    'having %s',
    (
      _: string,
      entriesFixture: readonly (readonly [string, string])[],
      expected: GeoZoneDraft,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readGeoZoneDraft(buildFormData(entriesFixture));
        });

        it('should return the geo zone draft', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a province code file entry', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = buildFormData([
        ['coverage', 'province'],
        ['provinceCode', 'M'],
      ]);
      formDataFixture.append('provinceCode', new Blob(['B']), 'province.txt');
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readGeoZoneDraft(formDataFixture);
      });

      it('should ignore the file entry', () => {
        const expected: GeoZoneDraft = {
          city: '',
          countryCode: '',
          coverage: 'province',
          provinceCodes: ['M'],
          zips: [],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
