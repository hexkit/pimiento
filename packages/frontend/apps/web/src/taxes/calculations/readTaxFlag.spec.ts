import { beforeAll, describe, expect, it } from 'vitest';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxFlag } from './readTaxFlag.ts';

describe(readTaxFlag, () => {
  describe.each<[string, FormData, boolean]>([
    ['a true value', FormDataFixtures.withFields([['flag', 'true']]), true],
    ['a false value', FormDataFixtures.withFields([['flag', 'false']]), false],
    ['no value', FormDataFixtures.withFields([]), false],
  ])('having %s', (_: string, inputFixture: FormData, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readTaxFlag(inputFixture, 'flag');
      });

      it('should return the flag', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
