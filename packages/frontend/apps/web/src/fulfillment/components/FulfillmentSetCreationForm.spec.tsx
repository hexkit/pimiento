import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createFulfillmentSet.ts'), () => ({
  createFulfillmentSet: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createFulfillmentSet } from '../actions/createFulfillmentSet.ts';
import { FulfillmentSetCreationForm } from './FulfillmentSetCreationForm.tsx';

const NAME_LABEL: string = 'Fulfillment set name';

async function submitName(name: string): Promise<void> {
  render(<FulfillmentSetCreationForm storeId={StoreFixtures.any.id} />);

  await userEvent.type(screen.getByLabelText(NAME_LABEL), name);
  await userEvent.click(
    screen.getByRole('button', { name: 'Create fulfillment set' }),
  );
}

describe(FulfillmentSetCreationForm, () => {
  describe('when submitted, and createFulfillmentSet() resolves a failure', () => {
    beforeAll(async () => {
      (
        createFulfillmentSet as Mock<typeof createFulfillmentSet>
      ).mockResolvedValueOnce({
        createdName: undefined,
        failureCode: 'invalid-request',
        name: 'Home delivery',
      });

      await submitName('Home delivery');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call createFulfillmentSet() with the store id and the name', () => {
      const formData: FormData | undefined = (
        createFulfillmentSet as Mock<typeof createFulfillmentSet>
      ).mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(StoreFixtures.any.id);
      expect(formData?.get('name')).toBe('Home delivery');
    });

    it('should render the failure and keep the name', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Use a name of 1 to 128 characters.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        'Home delivery',
      );
    });
  });

  describe('when submitted, and createFulfillmentSet() resolves a success', () => {
    beforeAll(async () => {
      (
        createFulfillmentSet as Mock<typeof createFulfillmentSet>
      ).mockResolvedValueOnce({
        createdName: 'Home delivery',
        failureCode: undefined,
        name: '',
      });

      await submitName('Home delivery');
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should confirm the creation and clear the name', () => {
      expect(screen.getByRole('status').textContent).toBe(
        'Created “Home delivery”.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        '',
      );
    });
  });
});
