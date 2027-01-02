import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/chooseDelivery.ts'), () => ({
  chooseDelivery: vitest.fn(),
}));

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { chooseDelivery } from '../actions/chooseDelivery.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';
import { DeliveryForm } from './DeliveryForm.tsx';

const CHAIR_PROFILE_ID: string =
  CheckoutFixtures.chairShippingOption.shippingProfileId;
const SENT_APART_TEXT: string =
  'These items are sent apart, so each group has its own delivery.';
const SHIRT_PROFILE_ID: string =
  CheckoutFixtures.standardShippingOption.shippingProfileId;

function buildForm(
  groups: readonly DeliveryGroup[],
  hasPostalCode: boolean = true,
): React.JSX.Element {
  return (
    <DeliveryForm
      cartId={CartFixtures.any.id}
      groups={groups}
      hasPostalCode={hasPostalCode}
    />
  );
}

async function submit(): Promise<void> {
  await userEvent.click(
    screen.getByRole('button', { name: 'Use this delivery' }),
  );
}

function readSentFields(): unknown {
  const formData: FormData | undefined = (
    chooseDelivery as Mock<typeof chooseDelivery>
  ).mock.calls[0]?.[1];

  return [...(formData ?? [])];
}

function readCheckedOptions(): string[] {
  return screen
    .queryAllByRole<HTMLInputElement>('radio', { checked: true })
    .map(
      (radio: HTMLInputElement): string =>
        radio.closest('label')?.textContent ?? '',
    );
}

describe(DeliveryForm, () => {
  beforeAll(() => {
    (chooseDelivery as Mock<typeof chooseDelivery>).mockResolvedValue(
      initialCheckoutFormState,
    );
  });

  describe('having one group with several options', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(buildForm([CheckoutFixtures.group]));
      });

      afterAll(() => {
        cleanup();
      });

      it('should show its items and its options, and choose none', () => {
        expect(screen.queryByText(SENT_APART_TEXT)).toBeNull();
        expect(
          screen.getByText('2 × Linen shirt, Linen shirt M Red'),
        ).toBeDefined();
        expect(
          screen.getByRole('radio', { name: 'Express €9.99' }),
        ).toBeDefined();
        expect(
          screen.getByRole('radio', { name: 'Standard €4.99' }),
        ).toBeDefined();
        expect(readCheckedOptions()).toStrictEqual([]);
      });
    });

    describe('when submitted with a choice', () => {
      beforeAll(async () => {
        render(buildForm([CheckoutFixtures.group]));

        await userEvent.click(screen.getByRole('radio', { name: /Express/ }));
        await submit();
      });

      afterAll(() => {
        cleanup();
        (chooseDelivery as Mock).mockClear();
      });

      it('should send it', () => {
        expect(readSentFields()).toStrictEqual([
          ['cartId', CartFixtures.any.id],
          ['shippingProfileId', SHIRT_PROFILE_ID],
          [
            `shippingOptionId.${SHIRT_PROFILE_ID}`,
            CheckoutFixtures.expressShippingOption.id,
          ],
        ]);
      });
    });

    describe('when submitted without a choice', () => {
      beforeAll(async () => {
        render(buildForm([CheckoutFixtures.group]));

        await submit();
      });

      afterAll(() => {
        cleanup();
      });

      it('should send nothing', () => {
        expect(chooseDelivery).not.toHaveBeenCalled();
      });
    });
  });

  describe('having two groups, one with a stored option and one with a single option', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        render(
          buildForm([
            {
              ...CheckoutFixtures.group,
              storedOptionId: CheckoutFixtures.standardShippingOption.id,
            },
            CheckoutFixtures.groupWithOneOption,
          ]),
        );

        await submit();
      });

      afterAll(() => {
        cleanup();
        (chooseDelivery as Mock).mockClear();
      });

      it('should say that they are sent apart', () => {
        expect(screen.getByText(SENT_APART_TEXT)).toBeDefined();
        expect(
          screen.getByRole('group', { name: 'Delivery 1 of 2' }).textContent,
        ).toContain('2 × Linen shirt, Linen shirt M Red');
        expect(
          screen.getByRole('group', { name: 'Delivery 2 of 2' }).textContent,
        ).toContain('1 × Oak chair');
      });

      it('should have both chosen, and say which one is stored', () => {
        expect(readCheckedOptions()).toStrictEqual([
          'Standard Saved €4.99',
          'Van €29.00',
        ]);
      });

      it('should send both', () => {
        expect(readSentFields()).toStrictEqual([
          ['cartId', CartFixtures.any.id],
          ['shippingProfileId', SHIRT_PROFILE_ID],
          [
            `shippingOptionId.${SHIRT_PROFILE_ID}`,
            CheckoutFixtures.standardShippingOption.id,
          ],
          ['shippingProfileId', CHAIR_PROFILE_ID],
          [
            `shippingOptionId.${CHAIR_PROFILE_ID}`,
            CheckoutFixtures.chairShippingOption.id,
          ],
        ]);
      });
    });
  });

  describe('when submitted, and the first choice is stored but the second one is refused', () => {
    beforeAll(async () => {
      (chooseDelivery as Mock<typeof chooseDelivery>).mockResolvedValueOnce({
        failureCode: 'shipping-option-not-available',
      });

      const { rerender }: RenderResult = render(
        buildForm([
          CheckoutFixtures.group,
          CheckoutFixtures.groupWithOneOption,
        ]),
      );

      await userEvent.click(screen.getByRole('radio', { name: /Express/ }));
      await submit();
      await screen.findByRole('alert');
      rerender(
        buildForm([
          {
            ...CheckoutFixtures.group,
            storedOptionId: CheckoutFixtures.expressShippingOption.id,
          },
          CheckoutFixtures.groupWithOneOption,
        ]),
      );
    });

    afterAll(() => {
      cleanup();
      (chooseDelivery as Mock).mockClear();
    });

    it('should say why, and show what was stored', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'That shipping option is not available for your cart.',
      );
      expect(readCheckedOptions()).toStrictEqual([
        'Express Saved €9.99',
        'Van €29.00',
      ]);
    });
  });

  describe.each<[string, boolean, string]>([
    [
      'an address with a postal code',
      true,
      'The store does not send this to your address.Change the addressChange your cart',
    ],
    [
      'an address without a postal code',
      false,
      'The store does not send this to your address.Your address has no postal code. With one, there may be more ways to send it.Change the addressChange your cart',
    ],
  ])(
    'having a group that nothing can send, and %s',
    (_: string, hasPostalCodeFixture: boolean, expectedText: string) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            buildForm(
              [
                CheckoutFixtures.group,
                { ...CheckoutFixtures.groupWithOneOption, options: [] },
              ],
              hasPostalCodeFixture,
            ),
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should say so, and link to the address and to the cart', () => {
          expect(screen.getByRole('alert').textContent).toBe(expectedText);
          expect(
            screen
              .getByRole('link', { name: 'Change the address' })
              .getAttribute('href'),
          ).toBe(`/cart/${CartFixtures.any.id}/checkout?step=address`);
          expect(
            screen
              .getByRole('link', { name: 'Change your cart' })
              .getAttribute('href'),
          ).toBe('/cart');
        });

        it('should have nothing to submit', () => {
          expect(screen.queryByRole('button')).toBeNull();
        });
      });
    },
  );
});
