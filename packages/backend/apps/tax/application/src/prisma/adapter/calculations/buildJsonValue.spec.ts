import { beforeAll, describe, expect, it } from 'vitest';

import { buildJsonValue } from './buildJsonValue.js';

describe(buildJsonValue, () => {
  describe('having an object with a bigint', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildJsonValue([
          { key: null, rate: { decimals: 2, value: 21n } },
        ]);
      });

      it('should return its JSON value with the bigint as text', () => {
        expect(result).toStrictEqual([
          { key: null, rate: { decimals: 2, value: '21' } },
        ]);
      });
    });
  });
});
