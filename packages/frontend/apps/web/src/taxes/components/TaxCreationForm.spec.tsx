import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createTax.ts'), () => ({
  createTax: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createTax } from '../actions/createTax.ts';
import { readTaxCreation } from '../calculations/readTaxCreation.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxCreationForm } from './TaxCreationForm.tsx';

describe(TaxCreationForm, () => {
  describe('when submitted', () => {
    beforeAll(async () => {
      (createTax as Mock).mockResolvedValueOnce({
        failureCode: undefined,
        savedCount: 1,
        savedName: 'Saved',
      });

      render(
        <TaxCreationForm
          storeId={StoreFixtures.any.id}
          taxZones={[TaxZoneFixtures.any]}
        />,
      );
      await userEvent.type(screen.getByLabelText('Tax name'), 'Delivery fee');
      await userEvent.selectOptions(
        screen.getByLabelText(
          'What is it calculated for? This cannot change later.',
        ),
        'order',
      );
      await userEvent.click(screen.getByRole('button', { name: 'Create tax' }));
      await screen.findByText('Created “Saved”.');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should submit the tax', () => {
      expect(
        readTaxCreation((createTax as Mock).mock.calls[0]?.[1] as FormData),
      ).toStrictEqual({
        effect: 'charge',
        isNeverIncluded: false,
        name: 'Delivery fee',
        place: 'destination',
        rounding: { level: 'line', mode: 'half-up' },
        scope: 'order',
        taxZoneId: TaxZoneFixtures.any.id,
      });
    });
  });
});
