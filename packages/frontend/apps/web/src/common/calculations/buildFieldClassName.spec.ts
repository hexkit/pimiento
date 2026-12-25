import { beforeAll, describe, expect, it } from 'vitest';

import { buildFieldClassName } from './buildFieldClassName.ts';

describe(buildFieldClassName, () => {
  describe('when called', () => {
    let result: string;

    beforeAll(() => {
      result = buildFieldClassName();
    });

    it('should return the classes of a full width field', () => {
      expect(result.split(' ')).toContain('w-full');
    });
  });
});
