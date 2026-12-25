import { beforeAll, describe, expect, it } from 'vitest';

import { readProductOptionUpdate } from './readProductOptionUpdate.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductOptionUpdate, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'kept and new values',
      [
        ['title', 'Color'],
        ['valueIds', 'red-id'],
        ['values', 'Red'],
        ['valueIds', ''],
        ['values', 'Green'],
      ],
      {
        title: 'Color',
        values: [{ id: 'red-id', value: 'Red' }, { value: 'Green' }],
      },
    ],
    ['no values', [['title', 'Color']], undefined],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductOptionUpdate(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
