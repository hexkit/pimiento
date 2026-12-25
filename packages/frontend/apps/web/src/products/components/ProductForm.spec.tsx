import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { type ProductFormState } from '../models/ProductFormState.ts';
import { ProductForm } from './ProductForm.tsx';

type ActionMock = Mock<
  (
    previousState: ProductFormState,
    formData: FormData,
  ) => Promise<ProductFormState>
>;

function readSubmittedFields(
  actionMock: ActionMock,
): Record<string, FormDataEntryValue> {
  return Object.fromEntries(actionMock.mock.calls[0]?.[1] ?? []);
}

async function submitForm(
  actionMock: ActionMock,
  isCreation: boolean,
): Promise<void> {
  render(
    <ProductForm
      action={actionMock}
      hiddenFields={{ storeId: 'store-id' }}
      invalidRequestMessage="Use a title."
      isCreation={isCreation}
      submitLabel="Submit"
    >
      <input aria-label="Title" name="title" />
    </ProductForm>,
  );

  await userEvent.type(screen.getByLabelText('Title'), 'Sweater');
  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
}

describe(ProductForm, () => {
  describe('when submitted, and the action resolves a failure', () => {
    let actionMock: ActionMock;

    beforeAll(async () => {
      actionMock = vitest.fn().mockResolvedValueOnce({
        failureCode: 'invalid-request',
        savedCount: 0,
        savedName: undefined,
      });

      await submitForm(actionMock, true);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
    });

    it('should call the action with the hidden and the visible fields', () => {
      expect(readSubmittedFields(actionMock)).toStrictEqual({
        storeId: 'store-id',
        title: 'Sweater',
      });
    });

    it('should render the failure and keep the fields', () => {
      expect(screen.getByRole('alert').textContent).toBe('Use a title.');
      expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe(
        'Sweater',
      );
    });
  });

  describe.each<[string, boolean, string]>([
    ['a creation', true, 'Created “Sweater”.'],
    ['an edition', false, 'Saved “Sweater”.'],
  ])(
    'having %s',
    (_: string, isCreationFixture: boolean, expectedText: string) => {
      describe('when submitted, and the action resolves a success', () => {
        beforeAll(async () => {
          await submitForm(
            vitest.fn().mockResolvedValueOnce({
              failureCode: undefined,
              savedCount: 1,
              savedName: 'Sweater',
            }),
            isCreationFixture,
          );
          await screen.findByRole('status');
        });

        afterAll(() => {
          cleanup();
        });

        it('should confirm it and reset the fields', () => {
          expect(screen.getByRole('status').textContent).toBe(expectedText);
          expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe(
            '',
          );
        });
      });
    },
  );
});
