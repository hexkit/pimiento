import { beforeAll, describe, expect, it } from 'vitest';

import { readProductAttributes } from './readProductAttributes.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductAttributes, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'every attribute',
      [
        ['height', '2'],
        ['hsCode', '611011'],
        ['length', '60'],
        ['material', 'Wool'],
        ['midCode', 'ESPIM123'],
        ['originCountry', 'ES'],
        ['weight', '0.4'],
        ['width', '50'],
      ],
      {
        height: 2,
        hsCode: '611011',
        length: 60,
        material: 'Wool',
        midCode: 'ESPIM123',
        originCountry: 'ES',
        weight: 0.4,
        width: 50,
      },
    ],
    [
      'no attributes',
      [],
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
    ],
    ['an invalid measure', [['weight', '-1']], undefined],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductAttributes(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
