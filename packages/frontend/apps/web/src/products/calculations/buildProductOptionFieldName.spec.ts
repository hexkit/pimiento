import { beforeAll, describe, expect, it } from 'vitest';

import { buildProductOptionFieldName } from './buildProductOptionFieldName.ts';

describe(buildProductOptionFieldName, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildProductOptionFieldName(3, 'valueIds');
    });

    it('should return a name of that option only', () => {
      expect(result).toBe('options.3.valueIds');
    });
  });
});
