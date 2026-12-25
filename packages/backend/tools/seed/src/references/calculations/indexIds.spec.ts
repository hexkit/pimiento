import { beforeAll, describe, expect, it } from 'vitest';

import { indexIds } from './indexIds.js';

describe(indexIds, () => {
  describe('having entities', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = indexIds(
          [
            { id: '1', name: 'one' },
            { id: '2', name: 'two' },
          ],
          (entity: { id: string; name: string }): string => entity.name,
        );
      });

      it('should return the identifiers by key', () => {
        expect(result).toStrictEqual(
          new Map([
            ['one', '1'],
            ['two', '2'],
          ]),
        );
      });
    });
  });
});
