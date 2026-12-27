import { beforeAll, describe, expect, it } from 'vitest';

import { getViolatedConstraint } from './getViolatedConstraint.js';

describe(getViolatedConstraint, () => {
  describe.each<
    [string, { meta?: Record<string, unknown> }, string | undefined]
  >([
    [
      'a driver adapter error with a constraint',
      {
        meta: {
          driverAdapterError: {
            cause: { constraint: { index: 'TaxClass_store_id_fkey' } },
          },
        },
      },
      'TaxClass_store_id_fkey',
    ],
    [
      'a driver adapter error without a constraint',
      { meta: { driverAdapterError: { cause: {} } } },
      undefined,
    ],
    ['no meta', {}, undefined],
  ])(
    'having %s',
    (
      _: string,
      errorFixture: { meta?: Record<string, unknown> },
      expected: string | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = getViolatedConstraint(errorFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
