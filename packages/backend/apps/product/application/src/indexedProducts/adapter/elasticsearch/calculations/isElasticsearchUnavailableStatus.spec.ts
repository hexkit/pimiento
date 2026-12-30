import { beforeAll, describe, expect, it } from 'vitest';

import { isElasticsearchUnavailableStatus } from './isElasticsearchUnavailableStatus.js';

describe(isElasticsearchUnavailableStatus, () => {
  describe.each<[number | undefined, boolean]>([
    [429, true],
    [502, true],
    [503, true],
    [504, true],
    [400, false],
    [undefined, false],
  ])(
    'having status %s',
    (statusFixture: number | undefined, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isElasticsearchUnavailableStatus(statusFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
