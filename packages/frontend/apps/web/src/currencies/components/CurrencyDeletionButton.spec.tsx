import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deleteCurrency.ts'), () => ({
  deleteCurrency: vitest.fn(),
}));
vitest.mock(import('../../common/components/DeletionButton.tsx'), () => ({
  DeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render } from '@testing-library/react';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deleteCurrency } from '../actions/deleteCurrency.ts';
import { describeCurrencyAdministrationFailure } from '../calculations/describeCurrencyAdministrationFailure.ts';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import { CurrencyDeletionButton } from './CurrencyDeletionButton.tsx';

describe(CurrencyDeletionButton, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<CurrencyDeletionButton currency={CurrencyFixtures.any} />);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton for the currency', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: deleteCurrency,
        describeFailure: describeCurrencyAdministrationFailure,
        fields: { code: CurrencyFixtures.any.code },
        itemName: CurrencyFixtures.any.name,
        prompt: `Delete “${CurrencyFixtures.any.name}”? A currency that a price or a price region uses cannot be deleted.`,
      });
    });
  });
});
