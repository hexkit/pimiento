import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deleteStore.ts'), () => ({
  deleteStore: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { deleteStore } from '../actions/deleteStore.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreDeletionForm } from './StoreDeletionForm.tsx';

function renderStoreDeletionForm(): void {
  render(
    <StoreDeletionForm
      storeId={StoreFixtures.any.id}
      storeName={StoreFixtures.any.name}
    />,
  );
}

describe(StoreDeletionForm, () => {
  describe('when called', () => {
    beforeAll(() => {
      renderStoreDeletionForm();
    });

    afterAll(() => {
      cleanup();
    });

    it('should ask for a first click before deleting', () => {
      expect(
        screen.getByRole('button', { name: 'Delete store' }),
      ).toBeDefined();
      expect(
        screen.queryByRole('button', { name: 'Yes, delete it' }),
      ).toBeNull();
    });
  });

  describe('when "Delete store" and then "Cancel" are clicked', () => {
    beforeAll(async () => {
      renderStoreDeletionForm();

      await userEvent.click(
        screen.getByRole('button', { name: 'Delete store' }),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should not call deleteStore()', () => {
      expect(deleteStore).not.toHaveBeenCalled();
    });

    it('should go back to the first button', () => {
      expect(
        screen.getByRole('button', { name: 'Delete store' }),
      ).toBeDefined();
    });
  });

  describe('when confirmed, and deleteStore() resolves a failure', () => {
    beforeAll(async () => {
      (deleteStore as Mock<typeof deleteStore>).mockResolvedValueOnce({
        failureCode: 'service-unavailable',
      });

      renderStoreDeletionForm();

      await userEvent.click(
        screen.getByRole('button', { name: 'Delete store' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Yes, delete it' }),
      );
      await screen.findByText(
        'We are having trouble right now. Please try again in a few minutes.',
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call deleteStore() with the store id', () => {
      expect(
        (deleteStore as Mock<typeof deleteStore>).mock.calls[0]?.[1].get(
          'storeId',
        ),
      ).toBe(StoreFixtures.any.id);
    });

    it('should name the store in the confirmation', () => {
      expect(
        screen.getByText(
          `Delete “${StoreFixtures.any.name}” and remove all its managers? This cannot be undone.`,
        ),
      ).toBeDefined();
    });
  });
});
