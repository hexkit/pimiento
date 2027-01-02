import { beforeAll, describe, expect, it } from 'vitest';

import { buildAddressFieldName } from './buildAddressFieldName.ts';

describe(buildAddressFieldName, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildAddressFieldName('billing', 'city');
    });

    it('should return the field with its address', () => {
      expect(result).toBe('billing.city');
    });
  });
});
