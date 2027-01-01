import { beforeAll, describe, expect, it } from 'vitest';

import { countDistinctIds } from './countDistinctIds.js';

describe(countDistinctIds, () => {
  describe('having identifiers repeated in another letter case', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = countDistinctIds([
          '10000000-0000-4000-8000-00000000000a',
          '10000000-0000-4000-8000-00000000000A',
          '10000000-0000-4000-8000-00000000000b',
        ]);
      });

      it('should count each identifier once', () => {
        expect(result).toBe(2);
      });
    });
  });
});
