import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/renameShippingProfile.ts'), () => ({
  renameShippingProfile: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { renameShippingProfile } from '../actions/renameShippingProfile.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { ShippingProfileRenameForm } from './ShippingProfileRenameForm.tsx';

const NAME_LABEL: string = 'Shipping profile name';

async function submitName(name: string): Promise<void> {
  render(
    <ShippingProfileRenameForm shippingProfile={ShippingProfileFixtures.any} />,
  );

  await userEvent.clear(screen.getByLabelText(NAME_LABEL));
  await userEvent.type(screen.getByLabelText(NAME_LABEL), name);
  await userEvent.click(
    screen.getByRole('button', { name: 'Rename shipping profile' }),
  );
}

describe(ShippingProfileRenameForm, () => {
  describe('when submitted, and renameShippingProfile() resolves a failure', () => {
    beforeAll(async () => {
      (
        renameShippingProfile as Mock<typeof renameShippingProfile>
      ).mockResolvedValueOnce({
        failureCode: 'invalid-request',
        name: 'Oversized',
        renamedName: undefined,
      });

      await submitName('Oversized');
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call renameShippingProfile() with the identifiers and the name', () => {
      const formData: FormData | undefined = (
        renameShippingProfile as Mock<typeof renameShippingProfile>
      ).mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(
        ShippingProfileFixtures.any.storeId,
      );
      expect(formData?.get('shippingProfileId')).toBe(
        ShippingProfileFixtures.any.id,
      );
      expect(formData?.get('name')).toBe('Oversized');
    });

    it('should render the failure and keep the name', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Use a name of 1 to 128 characters.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        'Oversized',
      );
    });
  });

  describe('when submitted, and renameShippingProfile() resolves a success', () => {
    beforeAll(async () => {
      (
        renameShippingProfile as Mock<typeof renameShippingProfile>
      ).mockResolvedValueOnce({
        failureCode: undefined,
        name: 'Oversized',
        renamedName: 'Oversized',
      });

      await submitName('Oversized');
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should confirm the rename and keep the new name', () => {
      expect(screen.getByRole('status').textContent).toBe(
        'Renamed to “Oversized”.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        'Oversized',
      );
    });
  });
});
