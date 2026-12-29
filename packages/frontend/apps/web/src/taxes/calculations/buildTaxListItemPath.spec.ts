import { beforeAll, describe, expect, it } from 'vitest';

import { buildTaxListItemPath } from './buildTaxListItemPath.ts';

describe(buildTaxListItemPath, () => {
  describe.each<[string, number | string, string]>([
    ['a number', 0, 'steps.0'],
    ['a text', '1', 'steps.1'],
  ])(
    'having %s',
    (_: string, inputFixture: number | string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxListItemPath('steps', inputFixture);
        });

        it('should return the path', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
