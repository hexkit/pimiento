import { beforeAll, describe, expect, it } from 'vitest';

import { describeNoMatches } from './describeNoMatches.ts';

describe(describeNoMatches, () => {
  describe.each<[string, string, string]>([
    [
      'a text of two characters',
      'XL',
      'This store has no tags named exactly “XL”.',
    ],
    [
      'a longer text',
      'win',
      'This store has no tags with a name containing “win”.',
    ],
  ])('having %s', (_: string, textFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeNoMatches('tags', textFixture);
      });

      it('should say how the text was searched', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
