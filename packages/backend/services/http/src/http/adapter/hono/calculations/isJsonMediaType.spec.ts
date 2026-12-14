import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { isJsonMediaType } from './isJsonMediaType.js';

describe(isJsonMediaType, () => {
  describe.each<[string, string | undefined, boolean]>([
    ['no content type', undefined, false],
    ['application/json', 'application/json', true],
    [
      'a mixed case JSON media type with a UTF-8 charset',
      'Application/JSON; Charset=UTF-8',
      true,
    ],
    [
      'a JSON media type with a quoted UTF-8 charset',
      'application/json; charset="utf-8"',
      true,
    ],
    [
      'a JSON media type with another charset',
      'application/json; charset=latin1',
      false,
    ],
    ['a form media type', 'application/x-www-form-urlencoded', false],
    ['a plain text media type', 'text/plain', false],
  ])(
    'having %s',
    (_: string, contentTypeFixture: string | undefined, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isJsonMediaType(contentTypeFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
