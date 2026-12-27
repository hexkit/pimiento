import { beforeAll, describe, expect, it } from 'vitest';

import { groupBy } from './groupBy.js';

describe(groupBy, () => {
  describe('having values with the same key', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = groupBy(['a1', 'b1', 'a2'], (value: string): string =>
          value.slice(0, 1),
        );
      });

      it('should group them in the order of their first value', () => {
        expect(result).toStrictEqual([['a1', 'a2'], ['b1']]);
      });
    });
  });
});
