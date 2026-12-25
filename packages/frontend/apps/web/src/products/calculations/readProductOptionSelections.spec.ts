import { beforeAll, describe, expect, it } from 'vitest';

import { readProductOptionSelections } from './readProductOptionSelections.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductOptionSelections, () => {
  describe.each<[string, [string, string][], unknown]>([
    ['no options', [], []],
    [
      'a shared option and a new one, in order',
      [
        ['optionKeys', '4'],
        ['options.4.title', 'Engraving'],
        ['options.4.values', 'Initials'],
        ['optionKeys', '0'],
        ['options.0.optionId', 'color-id'],
        ['options.0.valueIds', 'red-id'],
        ['options.0.valueIds', 'blue-id'],
      ],
      [
        { title: 'Engraving', values: ['Initials'] },
        { optionId: 'color-id', valueIds: ['red-id', 'blue-id'] },
      ],
    ],
    [
      'an option without chosen values',
      [
        ['optionKeys', '0'],
        ['options.0.optionId', 'color-id'],
      ],
      undefined,
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductOptionSelections(buildFormData(fieldsFixture));
        });

        it('should return the selections', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
