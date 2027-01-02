import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({ useRouter: vitest.fn() }));
vitest.mock(import('../actions/addToCart.ts'), () => ({
  addToCart: vitest.fn(),
}));

import { type PublishedProductVariant } from '@pimiento/backend-http';
import {
  act,
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useRouter } from 'next/navigation';

import { PublishedProductFixtures } from '../../productDetails/fixtures/PublishedProductFixtures.ts';
import { addToCart } from '../actions/addToCart.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type AddToCartAnswer } from '../models/AddToCartAnswer.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { AddToCartForm } from './AddToCartForm.tsx';

const CHOICE_FIXTURE: CartItemChoice = CartFixtures.anyChoice;

interface FormFixture {
  countryCode?: string;
  isOnSale?: boolean;
  productVariant?: PublishedProductVariant | undefined;
}

const QUESTION_FIXTURE: CartAdditionOutcome = {
  question: { cartCountryCode: 'US', isShippingAddressRemoved: true },
  status: 'question',
};

const UNANSWERED_QUESTION_MESSAGE: string =
  '“Linen shirt M Red” was not added to your cart. Your cart in this store is for United States of America, and you chose at the prices of Portugal. Add it again if you want to change the country of the cart.';

function buildForm(fixture: FormFixture = {}): React.JSX.Element {
  return (
    <AddToCartForm
      countryCode={CHOICE_FIXTURE.countryCode}
      isOnSale
      productId={CHOICE_FIXTURE.productId}
      productVariant={PublishedProductFixtures.redMediumVariant}
      storeId={CHOICE_FIXTURE.storeId}
      {...fixture}
    />
  );
}

function renderForm(outcome: CartAdditionOutcome): RenderResult {
  (addToCart as Mock<typeof addToCart>).mockResolvedValue(outcome);

  return render(buildForm());
}

/** What the page shows next is shown before the answer arrives. */
async function submitAndChangeBeforeAnswer(
  outcome: CartAdditionOutcome,
  nextFixture: FormFixture,
): Promise<void> {
  let answer: ((answer: AddToCartAnswer) => void) | undefined;

  (addToCart as Mock<typeof addToCart>).mockReturnValue(
    new Promise<AddToCartAnswer>(
      (resolve: (answer: AddToCartAnswer) => void) => {
        answer = resolve;
      },
    ),
  );

  const { rerender }: RenderResult = render(buildForm());

  await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
  rerender(buildForm(nextFixture));

  await act(async () => {
    answer?.(outcome);
  });
}

function readMessage(): string | null {
  return (
    screen.queryByRole('status')?.textContent ??
    screen.queryByRole('alert')?.textContent ??
    null
  );
}

async function submitTwoUnits(messageRole: 'alert' | 'status'): Promise<void> {
  const quantityField: HTMLElement = screen.getByLabelText('Quantity');

  await userEvent.clear(quantityField);
  await userEvent.type(quantityField, '2');
  await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
  await screen.findByRole(messageRole);
}

function readSentFields(callIndex: number): unknown {
  return Object.fromEntries(
    (addToCart as Mock<typeof addToCart>).mock.calls[callIndex]?.[0] ?? [],
  );
}

describe(AddToCartForm, () => {
  let pushMock: Mock<(path: string) => void>;

  beforeAll(() => {
    pushMock = vitest.fn();
    (useRouter as Mock).mockReturnValue({ push: pushMock });
  });

  describe('having no chosen variant', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        render(buildForm({ productVariant: undefined }));

        await submitTwoUnits('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should ask for the choice and add nothing', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'Choose a variant first.',
        );
        expect(addToCart).not.toHaveBeenCalled();
      });
    });

    describe('when submitted, and then a variant is chosen', () => {
      beforeAll(async () => {
        const { rerender }: RenderResult = render(
          buildForm({ productVariant: undefined }),
        );

        await submitTwoUnits('alert');
        rerender(buildForm());
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should not ask for the choice any more, and keep the quantity', () => {
        expect(readMessage()).toBeNull();
        expect(screen.getByLabelText<HTMLInputElement>('Quantity').value).toBe(
          '2',
        );
      });
    });
  });

  describe('when submitted, and addToCart() resolves that it was added', () => {
    beforeAll(async () => {
      renderForm({ status: 'added' });

      await submitTwoUnits('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should send the choice without an agreement', () => {
      expect(readSentFields(0)).toStrictEqual({
        ...CHOICE_FIXTURE,
        agreement: 'none',
        quantity: '2',
      });
    });

    it('should say so, with a link to the cart', () => {
      expect(screen.getByRole('status').textContent).toBe(
        '“Linen shirt M Red” is in your cart. See your cart',
      );
      expect(
        screen
          .getByRole('link', { name: 'See your cart' })
          .getAttribute('href'),
      ).toBe('/cart');
    });
  });

  describe.each<[string, CartAdditionOutcome, FormFixture, string]>([
    [
      'another variant is chosen before addToCart() resolves that it was added',
      { status: 'added' },
      { productVariant: PublishedProductFixtures.blueLargeVariant },
      '“Linen shirt M Red” is in your cart. See your cart',
    ],
    [
      'another variant is chosen before addToCart() resolves that it was refused',
      { failureCode: 'product-variant-not-priced', status: 'failed' },
      { productVariant: PublishedProductFixtures.blueLargeVariant },
      '“Linen shirt M Red” was not added to your cart. That product has no price in the currency of your cart. See your cart',
    ],
    [
      'another variant is chosen before addToCart() resolves a question',
      QUESTION_FIXTURE,
      { productVariant: PublishedProductFixtures.blueLargeVariant },
      UNANSWERED_QUESTION_MESSAGE,
    ],
    [
      'another country is chosen before addToCart() resolves a question',
      QUESTION_FIXTURE,
      { countryCode: 'ES' },
      UNANSWERED_QUESTION_MESSAGE,
    ],
  ])(
    'when submitted, and %s',
    (
      _: string,
      outcomeFixture: CartAdditionOutcome,
      nextFixture: FormFixture,
      expectedMessage: string,
    ) => {
      beforeAll(async () => {
        await submitAndChangeBeforeAnswer(outcomeFixture, nextFixture);
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say what became of the submitted one', () => {
        expect(readMessage()).toBe(expectedMessage);
      });

      it('should offer to add what the page shows now', () => {
        expect(
          screen.getByRole('button', { name: 'Add to cart' }),
        ).toBeDefined();
      });
    },
  );

  describe.each<[string, CartAdditionOutcome, string]>([
    [
      'that it was added',
      { status: 'added' },
      '“Linen shirt M Red” is in your cart. See your cart',
    ],
    ['a question', QUESTION_FIXTURE, UNANSWERED_QUESTION_MESSAGE],
  ])(
    'when submitted, and a variant that is not on sale is chosen before addToCart() resolves %s',
    (
      _: string,
      outcomeFixture: CartAdditionOutcome,
      expectedMessage: string,
    ) => {
      beforeAll(async () => {
        await submitAndChangeBeforeAnswer(outcomeFixture, {
          isOnSale: false,
          productVariant: PublishedProductFixtures.blueLargeVariant,
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say what became of the submitted one', () => {
        expect(readMessage()).toBe(expectedMessage);
      });

      it('should not offer to add the new one', () => {
        expect(screen.queryByRole('button')).toBeNull();
      });
    },
  );

  describe('having a variant that is not on sale', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(buildForm({ isOnSale: false }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render nothing', () => {
        expect(screen.queryByRole('button')).toBeNull();
        expect(readMessage()).toBeNull();
      });
    });
  });

  describe('when submitted, and addToCart() resolves that the addition is in doubt', () => {
    beforeAll(async () => {
      renderForm({ failureCode: 'addition-in-doubt', status: 'failed' });

      await submitTwoUnits('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask the shopper to look at the cart', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We could not tell whether “Linen shirt M Red” was added. Look at your cart before you try again. See your cart',
      );
    });
  });

  describe('when submitted, and the connection is lost before the answer', () => {
    beforeAll(async () => {
      (addToCart as Mock<typeof addToCart>).mockRejectedValue(
        new TypeError('Failed to fetch'),
      );
      render(buildForm());

      await submitTwoUnits('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should ask the shopper to look at the cart', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'We could not tell whether “Linen shirt M Red” was added. Look at your cart before you try again. See your cart',
      );
    });
  });

  describe('when submitted, and nobody is signed in', () => {
    beforeAll(async () => {
      (addToCart as Mock<typeof addToCart>).mockResolvedValue({
        status: 'signed-out',
      });
      render(buildForm());

      await userEvent.click(
        screen.getByRole('button', { name: 'Add to cart' }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should open the sign-in page, and say nothing', () => {
      expect(pushMock).toHaveBeenCalledExactlyOnceWith('/login');
      expect(screen.queryByRole('status')).toBeNull();
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('having a cart for another country', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        renderForm(QUESTION_FIXTURE);

        await submitTwoUnits('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say what the change does', () => {
        expect(screen.getByRole('status').textContent).toContain(
          'Its shipping address will be removed.',
        );
      });
    });

    describe('when submitted, and the shopper agrees', () => {
      beforeAll(async () => {
        renderForm(QUESTION_FIXTURE);

        await submitTwoUnits('status');
        await userEvent.click(
          screen.getByRole('button', { name: 'Change the country and add' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should send the same choice with the agreement', () => {
        expect(readSentFields(1)).toStrictEqual({
          ...CHOICE_FIXTURE,
          agreement: 'country-and-address',
          quantity: '2',
        });
      });
    });

    describe('when submitted, and the shopper chooses another variant and then the same one again', () => {
      beforeAll(async () => {
        const { rerender }: RenderResult = renderForm(QUESTION_FIXTURE);

        await submitTwoUnits('status');
        rerender(
          buildForm({
            productVariant: PublishedProductFixtures.blueLargeVariant,
          }),
        );
        rerender(buildForm());
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should ask again', () => {
        expect(
          screen.getByRole('button', { name: 'Change the country and add' }),
        ).toBeDefined();
      });
    });

    describe('when submitted, and the shopper does not agree', () => {
      beforeAll(async () => {
        renderForm(QUESTION_FIXTURE);

        await submitTwoUnits('status');
        await userEvent.click(
          screen.getByRole('button', {
            name: 'Keep the country and add nothing',
          }),
        );
        await screen.findByRole('button', { name: 'Add to cart' });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should send nothing more, and ask nothing', () => {
        expect(addToCart).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('status')).toBeNull();
        expect(
          screen.getByRole('button', { name: 'Add to cart' }),
        ).toBeDefined();
      });
    });
  });
});
