import { beforeAll, describe, expect, it } from 'vitest';

import { ServiceZoneNotFoundError } from './ServiceZoneNotFoundError.js';

describe(ServiceZoneNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ServiceZoneNotFoundError', new ServiceZoneNotFoundError(), true],
      [
        'an object marked by another copy of ServiceZoneNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isServiceZoneNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ServiceZoneNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ServiceZoneNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
