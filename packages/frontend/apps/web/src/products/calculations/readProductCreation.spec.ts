import { beforeAll, describe, expect, it } from 'vitest';

import { readProductCreation } from './readProductCreation.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductCreation, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'every field',
      [
        ['title', 'Wool sweater'],
        ['handle', 'wool-sweater'],
        ['status', 'published'],
      ],
      { handle: 'wool-sweater', status: 'published', title: 'Wool sweater' },
    ],
    [
      'only a title',
      [
        ['title', 'Wool sweater'],
        ['handle', ''],
      ],
      { title: 'Wool sweater' },
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductCreation(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
