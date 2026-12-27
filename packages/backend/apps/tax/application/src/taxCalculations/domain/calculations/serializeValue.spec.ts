import { beforeAll, describe, expect, it } from 'vitest';

import { serializeValue } from './serializeValue.js';

describe(serializeValue, () => {
  describe('having an object with a bigint', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = serializeValue({ rate: { decimals: 2, value: 21n } });
      });

      it('should return its JSON', () => {
        expect(result).toBe('{"rate":{"decimals":2,"value":"21"}}');
      });
    });
  });
});
