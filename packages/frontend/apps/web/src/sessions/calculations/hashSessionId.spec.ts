import { beforeAll, describe, expect, it } from 'vitest';

import { hashSessionId } from './hashSessionId.ts';

describe(hashSessionId, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = hashSessionId('session-id');
    });

    it('should return the SHA-256 hex digest', () => {
      expect(result).toBe(
        '4bdf1e15df716f27ff6ebcc119aa4b8863a221cd54e87772d824888f4aeac5c0',
      );
    });
  });
});
