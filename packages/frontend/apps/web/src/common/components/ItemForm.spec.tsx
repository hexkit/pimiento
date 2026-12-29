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

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { type ItemFormState } from '../models/ItemFormState.ts';
import { ItemForm } from './ItemForm.tsx';

type ActionMock = Mock<
  (previousState: ItemFormState, formData: FormData) => Promise<ItemFormState>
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
    <ItemForm
      action={actionMock}
      describeFailure={(code: HttpApiFailureCode): string => `Failed: ${code}`}
      hiddenFields={{ storeId: 'store-id' }}
      isCreation={isCreation}
      renderFields={(
        failureCode: HttpApiFailureCode | undefined,
      ): React.JSX.Element => (
        <>
          <input aria-label="Title" name="title" />
          <p>{`Fields: ${String(failureCode)}`}</p>
        </>
      )}
      submitLabel="Submit"
    />,
  );

  await userEvent.type(screen.getByLabelText('Title'), 'Books');
  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
}

describe(ItemForm, () => {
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

    it('should submit the hidden fields and the fields', () => {
      expect(readSubmittedFields(actionMock)).toStrictEqual({
        storeId: 'store-id',
        title: 'Books',
      });
    });

    it('should describe the failure and give its code to the fields', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Failed: invalid-request',
      );
      expect(screen.getByText('Fields: invalid-request')).toBeDefined();
    });

    it('should keep the input', () => {
      expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe(
        'Books',
      );
    });
  });

  describe.each<[string, boolean, string]>([
    ['a creation', true, 'Created “Books”.'],
    ['an update', false, 'Saved “Books”.'],
  ])('having %s', (_: string, isCreationFixture: boolean, expected: string) => {
    describe('when submitted, and the action resolves a success', () => {
      beforeAll(async () => {
        await submitForm(
          vitest.fn().mockResolvedValueOnce({
            failureCode: undefined,
            savedCount: 1,
            savedName: 'Books',
          }),
          isCreationFixture,
        );
        await screen.findByText(expected);
      });

      afterAll(() => {
        cleanup();
      });

      it('should reset the fields', () => {
        expect(screen.getByLabelText<HTMLInputElement>('Title').value).toBe('');
      });
    });
  });
});
