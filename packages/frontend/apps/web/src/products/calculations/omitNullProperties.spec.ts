import { beforeAll, describe, expect, it } from 'vitest';

import { omitNullProperties } from './omitNullProperties.ts';

describe(omitNullProperties, () => {
  describe.each<[string, object, object]>([
    [
      'null, empty and false properties',
      { a: null, b: '', c: 0, d: false },
      { b: '', c: 0, d: false },
    ],
  ])('having %s', (_: string, inputFixture: object, expected: object) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = omitNullProperties(inputFixture);
      });

      it('should return the properties that are not null', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
