import { beforeAll, describe, expect, it } from 'vitest';

import { readLiveSearchText } from './readLiveSearchText.ts';

describe(readLiveSearchText, () => {
  describe.each<[string, string, string | undefined]>([
    ['an empty value', '', undefined],
    ['two characters', 'ab', undefined],
    ['two characters padded with spaces', '  ab  ', undefined],
    ['three characters', 'abc', 'abc'],
    ['three characters padded with spaces', ' abc ', 'abc'],
    ['three code points of two code units each', '🌶🌶🌶', '🌶🌶🌶'],
  ])(
    'having %s',
    (_: string, valueFixture: string, expected: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readLiveSearchText(valueFixture);
        });

        it('should return the trimmed text when it is long enough', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
