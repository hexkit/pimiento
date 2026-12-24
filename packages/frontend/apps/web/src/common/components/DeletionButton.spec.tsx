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

import { FulfillmentSetFixtures } from '../../fulfillment/fixtures/FulfillmentSetFixtures.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { type DeletionState } from '../models/DeletionState.ts';
import { DeletionButton } from './DeletionButton.tsx';

type DeletionAction = (
  previousState: DeletionState,
  formData: FormData,
) => Promise<DeletionState>;

const DELETE_BUTTON_NAME: string = `Delete ${FulfillmentSetFixtures.any.name}`;
const PROMPT_FIXTURE: string = `Delete “${FulfillmentSetFixtures.any.name}”?`;

function renderButton(action: DeletionAction): void {
  render(
    <DeletionButton
      action={action}
      describeFailure={(code: HttpApiFailureCode): string => `Failed: ${code}`}
      fields={{
        fulfillmentSetId: FulfillmentSetFixtures.any.id,
        storeId: FulfillmentSetFixtures.any.storeId,
      }}
      itemName={FulfillmentSetFixtures.any.name}
      prompt={PROMPT_FIXTURE}
    />,
  );
}

describe(DeletionButton, () => {
  let actionMock: Mock<DeletionAction>;

  beforeAll(() => {
    actionMock = vitest.fn<DeletionAction>();
  });

  describe('when called', () => {
    beforeAll(() => {
      renderButton(actionMock);
    });

    afterAll(() => {
      cleanup();
    });

    it('should ask for a first click before deleting', () => {
      expect(
        screen.getByRole('button', { name: DELETE_BUTTON_NAME }),
      ).toBeDefined();
      expect(
        screen.queryByRole('button', { name: 'Yes, delete it' }),
      ).toBeNull();
      expect(screen.queryByText(PROMPT_FIXTURE)).toBeNull();
    });
  });

  describe('when "Delete" is clicked', () => {
    beforeAll(async () => {
      renderButton(actionMock);

      await userEvent.click(
        screen.getByRole('button', { name: DELETE_BUTTON_NAME }),
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should show the prompt and the confirmation buttons', () => {
      expect(screen.getByText(PROMPT_FIXTURE)).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Yes, delete it' }),
      ).toBeDefined();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeDefined();
      expect(
        screen.queryByRole('button', { name: DELETE_BUTTON_NAME }),
      ).toBeNull();
    });

    it('should render a hidden input per field', () => {
      expect(
        [
          ...document.body.querySelectorAll<HTMLInputElement>(
            'input[type="hidden"]',
          ),
        ].map((input: HTMLInputElement): [string, string] => [
          input.name,
          input.value,
        ]),
      ).toStrictEqual([
        ['fulfillmentSetId', FulfillmentSetFixtures.any.id],
        ['storeId', FulfillmentSetFixtures.any.storeId],
      ]);
    });
  });

  describe('when "Delete" and then "Cancel" are clicked', () => {
    beforeAll(async () => {
      renderButton(actionMock);

      await userEvent.click(
        screen.getByRole('button', { name: DELETE_BUTTON_NAME }),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should not call the action', () => {
      expect(actionMock).not.toHaveBeenCalled();
    });

    it('should go back to the first button', () => {
      expect(
        screen.getByRole('button', { name: DELETE_BUTTON_NAME }),
      ).toBeDefined();
      expect(screen.queryByText(PROMPT_FIXTURE)).toBeNull();
    });
  });

  describe('when confirmed, and the action resolves a failure', () => {
    beforeAll(async () => {
      actionMock.mockResolvedValueOnce({
        failureCode: 'fulfillment-set-not-found',
      });

      renderButton(actionMock);

      await userEvent.click(
        screen.getByRole('button', { name: DELETE_BUTTON_NAME }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Yes, delete it' }),
      );
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call the action with the fields', () => {
      const formData: FormData | undefined = actionMock.mock.calls[0]?.[1];

      expect(actionMock).toHaveBeenCalledTimes(1);
      expect(formData?.get('storeId')).toBe(FulfillmentSetFixtures.any.storeId);
      expect(formData?.get('fulfillmentSetId')).toBe(
        FulfillmentSetFixtures.any.id,
      );
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Failed: fulfillment-set-not-found',
      );
    });
  });
});
