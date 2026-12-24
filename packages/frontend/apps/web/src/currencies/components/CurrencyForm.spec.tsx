import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createCurrency.ts'), () => ({
  createCurrency: vitest.fn(),
}));
vitest.mock(import('../actions/updateCurrency.ts'), () => ({
  updateCurrency: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { createCurrency } from '../actions/createCurrency.ts';
import { updateCurrency } from '../actions/updateCurrency.ts';
import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import { CurrencyForm } from './CurrencyForm.tsx';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): Record<string, FormDataEntryValue> {
  return Object.fromEntries(actionMock.mock.calls[0]?.[1] ?? []);
}

async function createAnyCurrency(): Promise<void> {
  render(<CurrencyForm />);

  await userEvent.type(
    screen.getByLabelText('Code'),
    CurrencyFixtures.any.code,
  );
  await userEvent.type(
    screen.getByLabelText('Name'),
    CurrencyFixtures.any.name,
  );
  await userEvent.type(
    screen.getByLabelText('Symbol'),
    CurrencyFixtures.any.symbol,
  );
  await userEvent.type(
    screen.getByLabelText('Native symbol'),
    CurrencyFixtures.any.nativeSymbol,
  );
  await userEvent.selectOptions(screen.getByLabelText('Decimal digits'), '3');
  await userEvent.click(
    screen.getByRole('button', { name: 'Create currency' }),
  );
}

describe(CurrencyForm, () => {
  describe('having no currency', () => {
    describe('when submitted, and createCurrency() resolves a failure', () => {
      beforeAll(async () => {
        (createCurrency as Mock<typeof createCurrency>).mockResolvedValueOnce({
          failureCode: 'currency-code-already-used',
          savedCount: 0,
          savedName: undefined,
        });

        await createAnyCurrency();
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call createCurrency() with the fields', () => {
        expect(
          readSubmittedFields(createCurrency as Mock<typeof createCurrency>),
        ).toStrictEqual({
          code: CurrencyFixtures.any.code,
          decimalDigits: '3',
          name: CurrencyFixtures.any.name,
          nativeSymbol: CurrencyFixtures.any.nativeSymbol,
          symbol: CurrencyFixtures.any.symbol,
        });
      });

      it('should render the failure and keep the fields', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'A currency with that code already exists.',
        );
        expect(screen.getByLabelText<HTMLInputElement>('Code').value).toBe(
          CurrencyFixtures.any.code,
        );
        expect(
          screen.getByLabelText<HTMLSelectElement>('Decimal digits').value,
        ).toBe('3');
      });
    });

    describe('when submitted, and createCurrency() resolves a success', () => {
      beforeAll(async () => {
        (createCurrency as Mock<typeof createCurrency>).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: CurrencyFixtures.any.name,
        });

        await createAnyCurrency();
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the creation and clear the fields', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Created “${CurrencyFixtures.any.name}”.`,
        );
        expect(screen.getByLabelText<HTMLInputElement>('Code').value).toBe('');
        expect(
          screen.getByLabelText<HTMLSelectElement>('Decimal digits').value,
        ).toBe('2');
      });
    });
  });

  describe('having a currency', () => {
    describe('when submitted, and updateCurrency() resolves a success', () => {
      beforeAll(async () => {
        (updateCurrency as Mock<typeof updateCurrency>).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: CurrencyFixtures.any.name,
        });

        render(<CurrencyForm currency={CurrencyFixtures.any} />);

        await userEvent.click(
          screen.getByRole('button', { name: 'Save currency' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should not offer to change the code', () => {
        expect(screen.queryByLabelText('Code')).toBeNull();
      });

      it('should call updateCurrency() with the current fields', () => {
        expect(
          readSubmittedFields(updateCurrency as Mock<typeof updateCurrency>),
        ).toStrictEqual({
          code: CurrencyFixtures.any.code,
          decimalDigits: String(CurrencyFixtures.any.decimalDigits),
          name: CurrencyFixtures.any.name,
          nativeSymbol: CurrencyFixtures.any.nativeSymbol,
          symbol: CurrencyFixtures.any.symbol,
        });
      });

      it('should confirm the update', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Saved “${CurrencyFixtures.any.name}”.`,
        );
      });
    });
  });
});
