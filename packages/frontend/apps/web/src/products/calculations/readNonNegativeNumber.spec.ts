import { beforeAll, describe, expect, it } from 'vitest';

import { readNonNegativeNumber } from './readNonNegativeNumber.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readNonNegativeNumber, () => {
  describe.each<[string, [string, string][], unknown]>([
    ['a decimal', [['weight', ' 0.5 ']], 0.5],
    ['zero', [['weight', '0']], 0],
    ['no number', [['weight', '']], null],
    ['a negative number', [['weight', '-1']], undefined],
    ['a text', [['weight', 'heavy']], undefined],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readNonNegativeNumber(
            buildFormData(fieldsFixture),
            'weight',
          );
        });

        it('should return the number, null when empty or undefined when invalid', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
