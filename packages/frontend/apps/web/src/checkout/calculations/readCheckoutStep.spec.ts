import { beforeAll, describe, expect, it } from 'vitest';

import { type CheckoutStep } from '../models/CheckoutStep.ts';
import { readCheckoutStep } from './readCheckoutStep.ts';

describe(readCheckoutStep, () => {
  describe.each<
    [string, string | string[] | undefined, CheckoutStep | undefined]
  >([
    ['the address', 'address', 'address'],
    ['the delivery', 'delivery', 'delivery'],
    ['a section that cannot be changed', 'review', undefined],
    ['several values', ['address', 'delivery'], undefined],
    ['nothing', undefined, undefined],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | string[] | undefined,
      expectedResult: CheckoutStep | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readCheckoutStep(valueFixture);
        });

        it('should return the step, if it is one', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
