import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createTaxClass.ts'), () => ({
  createTaxClass: vitest.fn(),
}));
vitest.mock(import('../actions/updateTaxClass.ts'), () => ({
  updateTaxClass: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createTaxClass } from '../actions/createTaxClass.ts';
import { updateTaxClass } from '../actions/updateTaxClass.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { TaxClassForm } from './TaxClassForm.tsx';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): [string, FormDataEntryValue][] {
  return [...(actionMock.mock.calls[0]?.[1] ?? [])];
}

async function createClothing(): Promise<void> {
  render(<TaxClassForm storeId={StoreFixtures.any.id} />);

  await userEvent.type(screen.getByLabelText('Tax class name'), 'Clothing');
  await userEvent.click(
    screen.getByRole('button', { name: 'Create tax class' }),
  );
}

describe(TaxClassForm, () => {
  describe('having no tax class', () => {
    describe('when submitted, and createTaxClass() resolves a failure', () => {
      beforeAll(async () => {
        (createTaxClass as Mock<typeof createTaxClass>).mockResolvedValueOnce({
          failureCode: 'tax-class-name-already-used',
          savedCount: 0,
          savedName: undefined,
        });

        await createClothing();
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call createTaxClass() with the fields', () => {
        expect(
          readSubmittedFields(createTaxClass as Mock<typeof createTaxClass>),
        ).toStrictEqual([
          ['storeId', StoreFixtures.any.id],
          ['name', 'Clothing'],
        ]);
      });

      it('should render the failure and keep the name', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'This store already has a tax class with that name.',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Tax class name').value,
        ).toBe('Clothing');
      });
    });

    describe('when submitted, and createTaxClass() resolves a success', () => {
      beforeAll(async () => {
        (createTaxClass as Mock<typeof createTaxClass>).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Clothing',
        });

        await createClothing();
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the creation and clear the name', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'Created “Clothing”.',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Tax class name').value,
        ).toBe('');
      });
    });
  });

  describe('having a tax class', () => {
    describe('when submitted, and updateTaxClass() resolves a success', () => {
      beforeAll(async () => {
        (updateTaxClass as Mock<typeof updateTaxClass>).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: TaxClassFixtures.any.name,
        });

        render(
          <TaxClassForm
            storeId={StoreFixtures.any.id}
            taxClass={TaxClassFixtures.any}
          />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Rename tax class' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call updateTaxClass() with the current fields', () => {
        expect(
          readSubmittedFields(updateTaxClass as Mock<typeof updateTaxClass>),
        ).toStrictEqual([
          ['storeId', StoreFixtures.any.id],
          ['taxClassId', TaxClassFixtures.any.id],
          ['name', TaxClassFixtures.any.name],
        ]);
      });

      it('should confirm the update', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Saved “${TaxClassFixtures.any.name}”.`,
        );
      });
    });
  });
});
