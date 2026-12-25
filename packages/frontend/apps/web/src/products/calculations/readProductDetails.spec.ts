import { beforeAll, describe, expect, it } from 'vitest';

import { readProductDetails } from './readProductDetails.ts';

function buildFormData(fields: readonly [string, string][]): FormData {
  const formData: FormData = new FormData();

  for (const [name, value] of fields) {
    formData.append(name, value);
  }

  return formData;
}

describe(readProductDetails, () => {
  describe.each<[string, [string, string][], unknown]>([
    [
      'every field',
      [
        ['title', 'Wool sweater'],
        ['handle', 'wool-sweater'],
        ['status', 'draft'],
        ['subtitle', 'Warm'],
        ['description', 'Knitted.'],
        ['thumbnail', 'https://images.pimiento.test/a.png'],
      ],
      {
        description: 'Knitted.',
        handle: 'wool-sweater',
        status: 'draft',
        subtitle: 'Warm',
        thumbnail: 'https://images.pimiento.test/a.png',
        title: 'Wool sweater',
      },
    ],
    [
      'empty optional fields',
      [
        ['title', 'Wool sweater'],
        ['handle', 'wool-sweater'],
        ['status', 'draft'],
        ['subtitle', ''],
        ['description', ''],
        ['thumbnail', ''],
      ],
      {
        description: null,
        handle: 'wool-sweater',
        status: 'draft',
        subtitle: null,
        thumbnail: null,
        title: 'Wool sweater',
      },
    ],
  ])(
    'having %s',
    (_: string, fieldsFixture: [string, string][], expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductDetails(buildFormData(fieldsFixture));
        });

        it('should return the fields', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
