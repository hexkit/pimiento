import { beforeAll, describe, expect, it } from 'vitest';

import { normalizeUuids } from './normalizeUuids.js';

describe(normalizeUuids, () => {
  describe('having the same id in uppercase and lowercase', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = normalizeUuids(['AB', 'cd', 'ab']);
      });

      it('should return each id once in lowercase, in order', () => {
        expect(result).toStrictEqual(['ab', 'cd']);
      });
    });
  });
});
