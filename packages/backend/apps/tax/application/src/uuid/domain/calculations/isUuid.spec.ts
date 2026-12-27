import { beforeAll, describe, expect, it } from 'vitest';

import { isUuid } from './isUuid.js';

const UUID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(isUuid, () => {
  describe.each<[string, string, boolean]>([
    ['a lowercase UUID', UUID_FIXTURE, true],
    ['an uppercase UUID', UUID_FIXTURE.toUpperCase(), true],
    ['a UUID without hyphens', UUID_FIXTURE.replaceAll('-', ''), false],
    ['a malformed id', 'not-a-uuid', false],
    ['an empty string', '', false],
  ])('having %s', (_: string, valueFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isUuid(valueFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
