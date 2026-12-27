import { beforeAll, describe, expect, it } from 'vitest';

import { uniqueValues } from './uniqueValues.js';

describe(uniqueValues, () => {
  describe('having equal objects', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = uniqueValues([{ value: 1n }, { value: 2n }, { value: 1n }]);
      });

      it('should keep one of each', () => {
        expect(result).toStrictEqual([{ value: 1n }, { value: 2n }]);
      });
    });
  });
});
