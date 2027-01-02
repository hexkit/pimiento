import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type CartMoney } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { AmountRow } from './AmountRow.tsx';

const AMOUNT_FIXTURE: CartMoney = {
  currencyCode: 'eur',
  decimals: 2,
  value: 150,
};

describe(AmountRow, () => {
  describe.each<[string, boolean | undefined, string]>([
    ['an amount', undefined, '€1.50'],
    ['an amount that is subtracted', true, '−€1.50'],
  ])(
    'having %s',
    (
      _: string,
      isSubtractedFixture: boolean | undefined,
      expectedAmount: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <dl>
              <AmountRow
                amount={AMOUNT_FIXTURE}
                label="IVA"
                {...(isSubtractedFixture === undefined
                  ? {}
                  : { isSubtracted: isSubtractedFixture })}
              />
            </dl>,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should show the label and the amount', () => {
          expect(screen.getByRole('term').textContent).toBe('IVA');
          expect(screen.getByRole('definition').textContent).toBe(
            expectedAmount,
          );
        });
      });
    },
  );

  describe('having no amount', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <dl>
            <AmountRow amount={null} label="IVA" />
          </dl>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should show nothing', () => {
        expect(screen.queryByText('IVA')).toBeNull();
      });
    });
  });
});
