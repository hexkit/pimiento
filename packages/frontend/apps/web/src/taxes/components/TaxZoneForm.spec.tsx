import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createTaxZone.ts'), () => ({
  createTaxZone: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxZone.ts'), () => ({
  updateTaxZone: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createTaxZone } from '../actions/createTaxZone.ts';
import { updateTaxZone } from '../actions/updateTaxZone.ts';
import { readTaxZoneCreation } from '../calculations/readTaxZoneCreation.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneForm } from './TaxZoneForm.tsx';

function readSubmittedForm(actionMock: Mock): FormData {
  return actionMock.mock.calls[0]?.[1] as FormData;
}

describe(TaxZoneForm, () => {
  describe('having no tax zone', () => {
    describe('when submitted without an included area, and createTaxZone() resolves a failure', () => {
      beforeAll(async () => {
        (createTaxZone as Mock).mockResolvedValueOnce({
          failureCode: 'invalid-request',
          savedCount: 0,
          savedName: undefined,
        });

        render(<TaxZoneForm storeId={StoreFixtures.any.id} />);
        await userEvent.type(screen.getByLabelText('Tax zone name'), 'Spain');
        await userEvent.click(
          screen.getByRole('button', { name: 'Create tax zone' }),
        );
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say that an area must be included and keep the input', () => {
        expect(screen.getByRole('alert').textContent).toContain(
          'At least one area must be included.',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Tax zone name').value,
        ).toBe('Spain');
      });
    });
  });

  describe('having a tax zone', () => {
    describe('when submitted unchanged', () => {
      let formData: FormData;

      beforeAll(async () => {
        (updateTaxZone as Mock).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Saved',
        });

        render(
          <TaxZoneForm
            storeId={StoreFixtures.any.id}
            taxZone={TaxZoneFixtures.any}
          />,
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Save tax zone' }),
        );
        await screen.findByText('Saved “Saved”.');

        formData = readSubmittedForm(updateTaxZone as Mock);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should submit the same tax zone', () => {
        expect(formData.get('id')).toBe(TaxZoneFixtures.any.id);
        expect(readTaxZoneCreation(formData)).toStrictEqual({
          areas: TaxZoneFixtures.any.areas,
          name: TaxZoneFixtures.any.name,
        });
      });
    });
  });
});
