import { beforeAll, describe, expect, it } from 'vitest';

import { buildTaxListKeysName } from './buildTaxListKeysName.ts';

describe(buildTaxListKeysName, () => {
  describe.each<[string, string, string]>([['a list', 'steps', 'steps.keys']])(
    'having %s',
    (_: string, inputFixture: string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxListKeysName(inputFixture);
        });

        it('should return the name', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
