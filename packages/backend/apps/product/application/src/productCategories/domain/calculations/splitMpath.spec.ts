import { beforeAll, describe, expect, it } from 'vitest';

import { splitMpath } from './splitMpath.js';

describe(splitMpath, () => {
  describe.each<[string, string, string[]]>([
    ['the path of a root category', 'root', ['root']],
    [
      'the path of a nested category',
      'root.child.grandchild',
      ['root', 'child', 'grandchild'],
    ],
  ])('having %s', (_: string, mpathFixture: string, expected: string[]) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = splitMpath(mpathFixture);
      });

      it('should return the identifiers from the root to the category', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
