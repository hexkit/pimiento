import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createShippingOption.ts'), () => ({
  createShippingOption: vitest.fn(),
}));
vitest.mock(import('../actions/updateShippingOption.ts'), () => ({
  updateShippingOption: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { createShippingOption } from '../actions/createShippingOption.ts';
import { updateShippingOption } from '../actions/updateShippingOption.ts';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { ShippingOptionForm } from './ShippingOptionForm.tsx';

const NAME_LABEL: string = 'Shipping option name';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): Record<string, FormDataEntryValue> {
  return Object.fromEntries(actionMock.mock.calls[0]?.[1] ?? []);
}

async function createAnyShippingOption(): Promise<void> {
  render(
    <ShippingOptionForm
      currencies={[CurrencyFixtures.any]}
      serviceZoneChoices={[ShippingOptionFixtures.anyServiceZoneChoice]}
      shippingProfile={ShippingProfileFixtures.any}
    />,
  );

  await userEvent.type(screen.getByLabelText(NAME_LABEL), 'Express');
  await userEvent.type(screen.getByLabelText('Amount in usd'), '10.50');
  await userEvent.click(
    screen.getByRole('button', { name: 'Create shipping option' }),
  );
}

describe(ShippingOptionForm, () => {
  describe('having no shipping option', () => {
    describe('when submitted, and createShippingOption() resolves a failure', () => {
      beforeAll(async () => {
        (
          createShippingOption as Mock<typeof createShippingOption>
        ).mockResolvedValueOnce({
          failureCode: 'currency-not-found',
          savedCount: 0,
          savedName: undefined,
        });

        await createAnyShippingOption();
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call createShippingOption() with the fields', () => {
        expect(
          readSubmittedFields(
            createShippingOption as Mock<typeof createShippingOption>,
          ),
        ).toStrictEqual({
          name: 'Express',
          priceAmount: '10.50',
          priceCurrencyCode: 'usd',
          serviceZoneId: ShippingOptionFixtures.anyServiceZoneChoice.id,
          shippingProfileId: ShippingProfileFixtures.any.id,
          storeId: ShippingProfileFixtures.any.storeId,
        });
      });

      it('should render the failure and keep the fields', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'One of those currencies no longer exists.',
        );
        expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
          'Express',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Amount in usd').value,
        ).toBe('10.50');
      });
    });

    describe('when submitted, and createShippingOption() resolves a success', () => {
      beforeAll(async () => {
        (
          createShippingOption as Mock<typeof createShippingOption>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Express',
        });

        await createAnyShippingOption();
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the creation and clear the fields', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'Created “Express”.',
        );
        expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
          '',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Amount in usd').value,
        ).toBe('');
      });
    });
  });

  describe('having a shipping option', () => {
    describe('when submitted, and updateShippingOption() resolves a success', () => {
      beforeAll(async () => {
        (
          updateShippingOption as Mock<typeof updateShippingOption>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: ShippingOptionFixtures.any.name,
        });

        render(
          <ShippingOptionForm
            currencies={[CurrencyFixtures.any]}
            serviceZoneChoices={[
              {
                ...ShippingOptionFixtures.anyServiceZoneChoice,
                id: 'another-id',
              },
              ShippingOptionFixtures.anyServiceZoneChoice,
            ]}
            shippingOption={ShippingOptionFixtures.any}
            shippingProfile={ShippingProfileFixtures.any}
          />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Save shipping option' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call updateShippingOption() with the current fields', () => {
        expect(
          readSubmittedFields(
            updateShippingOption as Mock<typeof updateShippingOption>,
          ),
        ).toStrictEqual({
          name: ShippingOptionFixtures.any.name,
          priceAmount: '10.50',
          priceCurrencyCode: 'usd',
          serviceZoneId: ShippingOptionFixtures.any.serviceZoneId,
          shippingOptionId: ShippingOptionFixtures.any.id,
          shippingProfileId: ShippingProfileFixtures.any.id,
          storeId: ShippingProfileFixtures.any.storeId,
        });
      });

      it('should confirm the update', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Saved “${ShippingOptionFixtures.any.name}”.`,
        );
      });
    });
  });

  describe('having no currencies', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ShippingOptionForm
            currencies={[]}
            serviceZoneChoices={[ShippingOptionFixtures.anyServiceZoneChoice]}
            shippingOption={ShippingOptionFixtures.any}
            shippingProfile={ShippingProfileFixtures.any}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should not offer to change the prices', () => {
        expect(screen.queryByLabelText('Currency')).toBeNull();
      });
    });
  });
});
