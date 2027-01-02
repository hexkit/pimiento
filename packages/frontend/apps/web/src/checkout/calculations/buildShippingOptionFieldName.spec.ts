import { beforeAll, describe, expect, it } from 'vitest';

import { buildShippingOptionFieldName } from './buildShippingOptionFieldName.ts';

describe(buildShippingOptionFieldName, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildShippingOptionFieldName('profile-id');
    });

    it('should return the field of the group', () => {
      expect(result).toBe('shippingOptionId.profile-id');
    });
  });
});
