import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { PriceList } from './PriceList.tsx';

describe(PriceList, () => {
  describe('having several prices', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceList
            label="Prices of Express"
            prices={[
              { currencyCode: 'eur', decimals: 2, value: 999 },
              { currencyCode: 'jpy', decimals: 0, value: 1500 },
            ]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a labelled list of amounts with their currency', () => {
        expect(
          screen.getByRole('list', { name: 'Prices of Express' }),
        ).toBeDefined();
        expect(
          screen
            .getAllByRole('listitem')
            .map((item: HTMLElement): string | null => item.textContent),
        ).toStrictEqual(['9.99 EUR', '1500 JPY']);
      });
    });
  });
});
