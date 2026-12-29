import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/updateTaxSettings.ts'), () => ({
  updateTaxSettings: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { updateTaxSettings } from '../actions/updateTaxSettings.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxSettingsForm } from './TaxSettingsForm.tsx';

function readSubmittedForm(actionMock: Mock): FormData {
  return actionMock.mock.calls[0]?.[1] as FormData;
}

describe(TaxSettingsForm, () => {
  describe('when submitted', () => {
    beforeAll(async () => {
      (updateTaxSettings as Mock).mockResolvedValueOnce({
        failureCode: undefined,
        savedCount: 1,
        savedName: 'Saved',
      });

      render(
        <TaxSettingsForm
          tax={TaxFixtures.any}
          taxZones={[TaxZoneFixtures.any]}
        />,
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Save settings' }),
      );
      await screen.findByText('Saved “Saved”.');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should submit the tax id', () => {
      expect(readSubmittedForm(updateTaxSettings as Mock).get('id')).toBe(
        TaxFixtures.any.id,
      );
    });

    it('should show the scope without letting it change', () => {
      expect(screen.getByText('Each item', { selector: 'p' })).toBeDefined();
      expect(screen.queryByLabelText('What is it calculated for?')).toBeNull();
    });
  });
});
