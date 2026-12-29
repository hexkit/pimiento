import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createTaxRequirement.ts'), () => ({
  createTaxRequirement: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxRequirement.ts'), () => ({
  updateTaxRequirement: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createTaxRequirement } from '../actions/createTaxRequirement.ts';
import { updateTaxRequirement } from '../actions/updateTaxRequirement.ts';
import { readTaxRequirementCreation } from '../calculations/readTaxRequirementCreation.ts';
import { readTaxRequirementUpdate } from '../calculations/readTaxRequirementUpdate.ts';
import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.ts';
import { TaxRequirementForm } from './TaxRequirementForm.tsx';

function readSubmittedForm(actionMock: Mock): FormData {
  return actionMock.mock.calls[0]?.[1] as FormData;
}

describe(TaxRequirementForm, () => {
  describe('having no tax requirement', () => {
    describe('when submitted', () => {
      let formData: FormData;

      beforeAll(async () => {
        (createTaxRequirement as Mock).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Saved',
        });

        render(<TaxRequirementForm storeId={StoreFixtures.any.id} />);
        await userEvent.type(
          screen.getByLabelText('Tax requirement name'),
          'Certificate',
        );
        await userEvent.selectOptions(
          screen.getByLabelText('When is it met?'),
          'line',
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Add a step' }),
        );
        await userEvent.type(screen.getByLabelText('Step name'), 'Send it');
        await userEvent.click(
          screen.getByRole('button', { name: 'Create tax requirement' }),
        );
        await screen.findByText('Created “Saved”.');

        formData = readSubmittedForm(createTaxRequirement as Mock);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the tax requirement', () => {
        expect(readTaxRequirementCreation(formData)).toStrictEqual({
          name: 'Certificate',
          scope: 'line',
          steps: [{ actor: 'buyer', instructions: null, name: 'Send it' }],
        });
      });
    });
  });

  describe('having a tax requirement', () => {
    describe('when submitted with its second step moved up', () => {
      let formData: FormData;

      beforeAll(async () => {
        (updateTaxRequirement as Mock).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Saved',
        });

        render(
          <TaxRequirementForm
            storeId={StoreFixtures.any.id}
            taxRequirement={TaxRequirementFixtures.any}
          />,
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Move Step 2 up' }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Save tax requirement' }),
        );
        await screen.findByText('Saved “Saved”.');

        formData = readSubmittedForm(updateTaxRequirement as Mock);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the steps in their new order', () => {
        expect(readTaxRequirementUpdate(formData)).toStrictEqual({
          name: TaxRequirementFixtures.any.name,
          steps: [...TaxRequirementFixtures.any.steps].reverse(),
        });
      });

      it('should show the scope without letting it change', () => {
        expect(screen.getByText('For the whole order')).toBeDefined();
        expect(screen.queryByLabelText('When is it met?')).toBeNull();
      });
    });
  });
});
