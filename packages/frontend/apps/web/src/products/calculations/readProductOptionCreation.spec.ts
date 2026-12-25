import { beforeAll, describe, expect, it } from 'vitest';

import { readProductOptionCreation } from './readProductOptionCreation.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductOptionCreation, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'values',
      [
        ['title', 'Color'],
        ['values', 'Red'],
        ['values', 'Blue'],
      ],
      { title: 'Color', values: ['Red', 'Blue'] },
    ],
    ['no values', [['title', 'Color']], undefined],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductOptionCreation(
            buildFormData(fieldsFixture),
            'title',
            'values',
          );
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
