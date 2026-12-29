import { beforeAll, describe, expect, it } from 'vitest';

import { readTaxName } from './readTaxName.ts';

describe(readTaxName, () => {
  describe.each<[string, [string, string][], string]>([
    ['no name', [], ''],
    ['a name', [['name', 'Printed books']], 'Printed books'],
    ['a name within white space', [['name', ' Books ']], 'Books'],
  ])(
    'having form data with %s',
    (_: string, fieldsFixture: [string, string][], expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const formData: FormData = new FormData();

          for (const [name, value] of fieldsFixture) {
            formData.append(name, value);
          }

          result = readTaxName(formData);
        });

        it('should return the trimmed name', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
