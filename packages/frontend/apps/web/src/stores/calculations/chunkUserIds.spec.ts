import { beforeAll, describe, expect, it } from 'vitest';

import { chunkUserIds } from './chunkUserIds.ts';

describe(chunkUserIds, () => {
  describe('having no user ids', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = chunkUserIds([], 2);
      });

      it('should return no chunks', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });

  describe('having more user ids than the chunk size', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = chunkUserIds(['a', 'b', 'c', 'd', 'e'], 2);
      });

      it('should return the ids in chunks of at most the chunk size', () => {
        expect(result).toStrictEqual([['a', 'b'], ['c', 'd'], ['e']]);
      });
    });
  });
});
