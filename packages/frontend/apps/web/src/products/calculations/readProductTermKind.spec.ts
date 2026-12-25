import { beforeAll, describe, expect, it } from 'vitest';

import { readProductTermKind } from './readProductTermKind.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductTermKind, () => {
  describe.each<[string, [string, string][], unknown]>([
    ['kind "tag"', [['kind', 'tag']], 'tag'],
    ['kind "type"', [['kind', 'type']], 'type'],
    ['another kind', [['kind', 'other']], 'tag'],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductTermKind(buildFormData(fieldsFixture));
        });

        it('should return the kind', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
