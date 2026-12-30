import { beforeAll, describe, expect, it } from 'vitest';

import { readSearchText } from './readSearchText.ts';

describe(readSearchText, () => {
  describe.each<[string, string, string | undefined]>([
    ['only spaces', '  ', undefined],
    ['a text padded with spaces', ' TV ', 'TV'],
  ])(
    'having %s',
    (_: string, valueFixture: string, expected: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readSearchText(valueFixture);
        });

        it('should return the trimmed text, if any', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
