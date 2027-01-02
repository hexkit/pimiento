import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  useRouter: vitest.fn().mockReturnValue({ push: vitest.fn() }),
}));
vitest.mock(import('../actions/acceptPendingCartItem.ts'), () => ({
  acceptPendingCartItem: vitest.fn(),
}));
vitest.mock(import('../actions/dismissPendingCartItems.ts'), () => ({
  dismissPendingCartItems: vitest.fn(),
}));

import { type PublishedProductVariant } from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { PublishedProductFixtures } from '../../productDetails/fixtures/PublishedProductFixtures.ts';
import { acceptPendingCartItem } from '../actions/acceptPendingCartItem.ts';
import { dismissPendingCartItems } from '../actions/dismissPendingCartItems.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { PendingCartItemNotice } from './PendingCartItemNotice.tsx';

const QUESTION_FIXTURE: CartCountryQuestion = {
  cartCountryCode: 'US',
  isShippingAddressRemoved: true,
};

function renderNotice(
  question: CartCountryQuestion | undefined,
  variants: PublishedProductVariant[] = PublishedProductFixtures.anyVariants,
): void {
  render(
    <PendingCartItemNotice
      chosenVariantId={undefined}
      failureCodes={[]}
      review={{ item: CartFixtures.anyPendingItem, question }}
      variants={variants}
    />,
  );
}

function readSentFields(action: unknown): unknown {
  return Object.fromEntries((action as Mock).mock.calls[0]?.[0] as FormData);
}

describe(PendingCartItemNotice, () => {
  describe('having no failure and no item', () => {
    describe('when called', () => {
      let renderResult: RenderResult;

      beforeAll(() => {
        renderResult = render(
          <PendingCartItemNotice
            chosenVariantId={undefined}
            failureCodes={[]}
            review={undefined}
            variants={[]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render nothing', () => {
        expect(renderResult.container.childElementCount).toBe(0);
      });
    });
  });

  describe.each<[string, string | undefined, string]>([
    [
      'a variant of the product',
      PublishedProductFixtures.redMediumVariant.id,
      '“Linen shirt M Red” was not added to your cart. The store no longer sells it. See your cart',
    ],
    [
      'a variant that the product does not have',
      'unknown',
      'The variant you chose was not added to your cart. The store no longer sells it. See your cart',
    ],
    [
      'no variant',
      undefined,
      'The variant you chose was not added to your cart. The store no longer sells it. See your cart',
    ],
  ])(
    'having two failures and %s',
    (
      _: string,
      chosenVariantIdFixture: string | undefined,
      expectedText: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          const failureCodesFixture: CartAdditionFailureCode[] = [
            'item-no-longer-waiting',
            'product-variant-not-found',
          ];

          render(
            <PendingCartItemNotice
              chosenVariantId={chosenVariantIdFixture}
              failureCodes={failureCodesFixture}
              review={undefined}
              variants={PublishedProductFixtures.anyVariants}
            />,
          );
        });

        afterAll(() => {
          cleanup();
        });

        it('should say both, and name the variant that was not added', () => {
          expect(
            screen
              .getAllByRole('alert')
              .map(({ textContent }: HTMLElement): string => textContent),
          ).toStrictEqual([
            'An item you chose no longer waits to be added. Check whether it is in your cart. See your cart',
            expectedText,
          ]);
          expect(screen.queryByRole('button')).toBeNull();
        });
      });
    },
  );

  describe('having an item and a question about the country', () => {
    describe('when the shopper agrees', () => {
      beforeAll(async () => {
        renderNotice(QUESTION_FIXTURE);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change the country and add' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the variant, the quantity and what the change does', () => {
        expect(
          screen.getByText(
            'You chose 2 × Linen shirt M Red. It is not in your cart yet.',
          ),
        ).toBeDefined();
        expect(
          screen.getByText(/Its shipping address will be removed\.$/),
        ).toBeDefined();
      });

      it('should send the item with the agreement', () => {
        expect(readSentFields(acceptPendingCartItem)).toStrictEqual({
          agreement: 'country-and-address',
          id: CartFixtures.anyPendingItem.id,
        });
      });
    });

    describe('when the shopper does not agree', () => {
      beforeAll(async () => {
        renderNotice(QUESTION_FIXTURE);

        await userEvent.click(
          screen.getByRole('button', {
            name: 'Keep the country and add nothing',
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should dismiss the item', () => {
        expect(acceptPendingCartItem).not.toHaveBeenCalled();
        expect(readSentFields(dismissPendingCartItems)).toStrictEqual({
          id: CartFixtures.anyPendingItem.id,
        });
      });
    });
  });

  describe('having an item and no question', () => {
    describe('when the shopper adds it', () => {
      beforeAll(async () => {
        renderNotice(undefined, []);

        await userEvent.click(
          screen.getByRole('button', { name: 'Add to cart' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should tell that a variant that is gone is no longer sold', () => {
        expect(
          screen.getByText(
            'You chose 2 × a variant that is no longer sold. It is not in your cart yet.',
          ),
        ).toBeDefined();
      });

      it('should send the item without an agreement', () => {
        expect(readSentFields(acceptPendingCartItem)).toStrictEqual({
          agreement: 'none',
          id: CartFixtures.anyPendingItem.id,
        });
      });

      it('should offer not to add it', () => {
        expect(
          screen.getByRole('button', { name: 'Do not add it' }),
        ).toBeDefined();
      });
    });
  });
});
