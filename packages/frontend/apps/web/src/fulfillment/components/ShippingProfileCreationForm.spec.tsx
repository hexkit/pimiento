import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createShippingProfile.ts'), () => ({
  createShippingProfile: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createShippingProfile } from '../actions/createShippingProfile.ts';
import { ShippingProfileCreationForm } from './ShippingProfileCreationForm.tsx';

const NAME_LABEL: string = 'Shipping profile name';

async function submitName(name: string): Promise<void> {
  render(<ShippingProfileCreationForm storeId={StoreFixtures.any.id} />);

  await userEvent.type(screen.getByLabelText(NAME_LABEL), name);
  await userEvent.click(
    screen.getByRole('button', { name: 'Create shipping profile' }),
  );
}

describe(ShippingProfileCreationForm, () => {
  describe('when submitted, and createShippingProfile() resolves a failure', () => {
    beforeAll(async () => {
      (
        createShippingProfile as Mock<typeof createShippingProfile>
      ).mockResolvedValueOnce({
        createdName: undefined,
        failureCode: 'invalid-request',
        name: 'Fragile',
      });

      await submitName('Fragile');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call createShippingProfile() with the store id and the name', () => {
      const formData: FormData | undefined = (
        createShippingProfile as Mock<typeof createShippingProfile>
      ).mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(StoreFixtures.any.id);
      expect(formData?.get('name')).toBe('Fragile');
    });

    it('should render the failure and keep the name', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Use a name of 1 to 128 characters.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        'Fragile',
      );
    });
  });

  describe('when submitted, and createShippingProfile() resolves a success', () => {
    beforeAll(async () => {
      (
        createShippingProfile as Mock<typeof createShippingProfile>
      ).mockResolvedValueOnce({
        createdName: 'Fragile',
        failureCode: undefined,
        name: '',
      });

      await submitName('Fragile');
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should confirm the creation and clear the name', () => {
      expect(screen.getByRole('status').textContent).toBe('Created “Fragile”.');
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        '',
      );
    });
  });
});
