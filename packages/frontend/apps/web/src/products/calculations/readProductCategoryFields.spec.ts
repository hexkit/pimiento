import { beforeAll, describe, expect, it } from 'vitest';

import { readProductCategoryFields } from './readProductCategoryFields.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductCategoryFields, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'every field',
      [
        ['name', 'Sweaters'],
        ['handle', 'sweaters'],
        ['description', 'Warm.'],
        ['parentCategoryId', 'clothing-id'],
        ['rank', '2'],
        ['taxClassId', 'books-id'],
        ['isActive', 'true'],
        ['isInternal', 'true'],
      ],
      {
        description: 'Warm.',
        handle: 'sweaters',
        isActive: true,
        isInternal: true,
        name: 'Sweaters',
        parentCategoryId: 'clothing-id',
        rank: 2,
        taxClassId: 'books-id',
      },
    ],
    [
      'only a name',
      [
        ['name', 'Sweaters'],
        ['handle', ''],
        ['parentCategoryId', ''],
        ['rank', ''],
      ],
      {
        description: '',
        isActive: false,
        isInternal: false,
        name: 'Sweaters',
        parentCategoryId: null,
        taxClassId: null,
      },
    ],
    [
      'an invalid rank',
      [
        ['name', 'Sweaters'],
        ['rank', 'first'],
      ],
      undefined,
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductCategoryFields(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
