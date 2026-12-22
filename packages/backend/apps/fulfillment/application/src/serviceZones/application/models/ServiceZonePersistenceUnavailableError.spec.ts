import { beforeAll, describe, expect, it } from 'vitest';

import { ServiceZonePersistenceUnavailableError } from './ServiceZonePersistenceUnavailableError.js';

describe(ServiceZonePersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ServiceZonePersistenceUnavailableError',
        new ServiceZonePersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ServiceZonePersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isServiceZonePersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ServiceZonePersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ServiceZonePersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
