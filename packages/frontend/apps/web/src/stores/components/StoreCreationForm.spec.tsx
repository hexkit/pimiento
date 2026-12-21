import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createStore.ts'), () => ({
  createStore: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { createStore } from '../actions/createStore.ts';
import { StoreCreationForm } from './StoreCreationForm.tsx';

describe(StoreCreationForm, () => {
  describe('when submitted, and createStore() resolves a failure', () => {
    beforeAll(async () => {
      (createStore as Mock<typeof createStore>).mockResolvedValueOnce({
        failureCode: 'store-name-already-used',
        name: 'Pimiento Market',
      });

      render(<StoreCreationForm />);

      await userEvent.type(
        screen.getByLabelText('Store name'),
        'Pimiento Market',
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Create store' }),
      );
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call createStore() with the name', () => {
      expect(createStore).toHaveBeenCalledTimes(1);
      expect(
        (createStore as Mock<typeof createStore>).mock.calls[0]?.[1].get(
          'name',
        ),
      ).toBe('Pimiento Market');
    });

    it('should render the failure and keep the name', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'A store with that name already exists.',
      );
      expect(screen.getByLabelText<HTMLInputElement>('Store name').value).toBe(
        'Pimiento Market',
      );
    });
  });
});
