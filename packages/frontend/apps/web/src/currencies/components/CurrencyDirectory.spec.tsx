import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./CurrencyDeletionButton.tsx'), () => ({
  CurrencyDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./CurrencyForm.tsx'), () => ({
  CurrencyForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import { CurrencyDeletionButton } from './CurrencyDeletionButton.tsx';
import { CurrencyDirectory } from './CurrencyDirectory.tsx';
import { CurrencyForm } from './CurrencyForm.tsx';

describe(CurrencyDirectory, () => {
  describe('having no currencies', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<CurrencyDirectory currencies={[]} />);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first currency', () => {
        expect(
          screen.getByText(
            'There are no currencies yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should link back to the administration', () => {
        expect(
          screen
            .getByRole('link', { name: 'Administration' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('having a currency', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<CurrencyDirectory currencies={[CurrencyFixtures.any]} />);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the currency', () => {
        expect(screen.getByRole('listitem').textContent).toContain(
          'usd · US$ · 2 decimal digits',
        );
      });

      it('should render a deletion button and an edit form for the currency, and a creation form', () => {
        expect(
          (CurrencyDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ currency: CurrencyFixtures.any });
        expect(
          (CurrencyForm as Mock).mock.calls.map(
            ([props]: unknown[]): unknown => props,
          ),
        ).toStrictEqual([{ currency: CurrencyFixtures.any }, {}]);
      });
    });
  });
});
