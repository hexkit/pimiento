import { beforeAll, describe, expect, it } from 'vitest';

import { escapeLikePattern } from './escapeLikePattern.js';

describe(escapeLikePattern, () => {
  describe.each<[string, string, string]>([
    ['a value without special characters', 'smith', 'smith'],
    ['a value with a percent sign', '100%', '100\\%'],
    ['a value with an underscore', 'j_smith', 'j\\_smith'],
    ['a value with a backslash', 'a\\b', 'a\\\\b'],
    ['a value with every special character', '%_\\', '\\%\\_\\\\'],
  ])('having %s', (_: string, valueFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = escapeLikePattern(valueFixture);
      });

      it('should return the value with LIKE special characters escaped', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
