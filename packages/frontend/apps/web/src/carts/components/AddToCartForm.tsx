'use client';

import { type PublishedProductVariant } from '@pimiento/backend-http';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useActionState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { LOGIN_PATH } from '../../sessions/data/loginPath.ts';
import { addToCart } from '../actions/addToCart.ts';
import { buildCartCountryAgreement } from '../calculations/buildCartCountryAgreement.ts';
import { describeCartAdditionFailure } from '../calculations/describeCartAdditionFailure.ts';
import { describeCartCountryQuestion } from '../calculations/describeCartCountryQuestion.ts';
import { describeUnansweredCartCountryQuestion } from '../calculations/describeUnansweredCartCountryQuestion.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type AddToCartAnswer } from '../models/AddToCartAnswer.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import {
  MAXIMUM_ITEM_QUANTITY,
  MINIMUM_ITEM_QUANTITY,
} from '../models/cartLimits.ts';

interface AddToCartFormProps {
  countryCode: string;
  /** Without a price in the country there is only what became of an earlier item. */
  isOnSale: boolean;
  productId: string;
  productVariant: PublishedProductVariant | undefined;
  storeId: string;
}

interface CartAddition {
  countryCode: string;
  outcome: CartAdditionOutcome;
  productVariant: PublishedProductVariant;
}

type AddToCartState = CartAddition | 'variant-missing' | undefined;

/** The shopper can choose another variant before the answer, so a result names the one it is about. */
export function AddToCartForm({
  countryCode,
  isOnSale,
  productId,
  productVariant,
  storeId,
}: AddToCartFormProps): React.JSX.Element {
  const router: ReturnType<typeof useRouter> = useRouter();
  const [state, submit, isPending] = useActionState(add, undefined);
  const question: CartCountryQuestion | undefined = findOpenQuestion();
  const message: React.JSX.Element = (
    <AddToCartMessage
      isQuestionOpen={question !== undefined}
      isVariantChosen={productVariant !== undefined}
      state={state}
    />
  );

  async function add(
    _previousState: AddToCartState,
    formData: FormData | undefined,
  ): Promise<AddToCartState> {
    if (formData === undefined) {
      return undefined;
    }

    if (productVariant === undefined) {
      return 'variant-missing';
    }

    const answer: AddToCartAnswer = await addToCartOrDoubt(formData);

    if (answer.status === 'signed-out') {
      router.push(LOGIN_PATH);

      return undefined;
    }

    return { countryCode, outcome: answer, productVariant };
  }

  /** The form sends what it shows now, so it can only ask about that. */
  function findOpenQuestion(): CartCountryQuestion | undefined {
    return typeof state === 'object' &&
      state.outcome.status === 'question' &&
      state.countryCode === countryCode &&
      state.productVariant.id === productVariant?.id &&
      isOnSale
      ? state.outcome.question
      : undefined;
  }

  if (!isOnSale) {
    return message;
  }

  return (
    <ActionForm onAction={submit}>
      <input name="storeId" type="hidden" value={storeId} />
      <input name="productId" type="hidden" value={productId} />
      <input
        name="productVariantId"
        type="hidden"
        value={productVariant?.id ?? ''}
      />
      <input name="countryCode" type="hidden" value={countryCode} />
      <input
        name="agreement"
        type="hidden"
        value={buildCartCountryAgreement(question)}
      />
      <div className="max-w-32">
        <TextField
          autoComplete="off"
          defaultValue={MINIMUM_ITEM_QUANTITY.toString()}
          label="Quantity"
          max={MAXIMUM_ITEM_QUANTITY}
          min={MINIMUM_ITEM_QUANTITY}
          name="quantity"
          step={1}
          type="number"
        />
      </div>
      {message}
      <SubmitButton isPending={isPending} pendingLabel="Adding…">
        <ShoppingCart aria-hidden className="size-4" />
        {question === undefined ? 'Add to cart' : 'Change the country and add'}
      </SubmitButton>
      {question === undefined ? null : (
        <button
          className={`${buildButtonClassName('secondary')} w-full`}
          disabled={isPending}
          onClick={() => {
            startTransition(() => {
              submit(undefined);
            });
          }}
          type="button"
        >
          Keep the country and add nothing
        </button>
      )}
    </ActionForm>
  );
}

/** The item may be in the cart when the connection is lost before the answer. */
async function addToCartOrDoubt(formData: FormData): Promise<AddToCartAnswer> {
  try {
    return await addToCart(formData);
  } catch (_error: unknown) {
    return { failureCode: 'addition-in-doubt', status: 'failed' };
  }
}

interface AddToCartMessageProps {
  isQuestionOpen: boolean;
  isVariantChosen: boolean;
  state: AddToCartState;
}

function AddToCartMessage({
  isQuestionOpen,
  isVariantChosen,
  state,
}: AddToCartMessageProps): React.JSX.Element | null {
  if (state === undefined) {
    return null;
  }

  if (state === 'variant-missing') {
    return isVariantChosen ? null : (
      <Alert tone="error">
        <p>Choose a variant first.</p>
      </Alert>
    );
  }

  return (
    <CartAdditionMessage addition={state} isQuestionOpen={isQuestionOpen} />
  );
}

interface CartAdditionMessageProps {
  addition: CartAddition;
  isQuestionOpen: boolean;
}

function CartAdditionMessage({
  addition: { countryCode, outcome, productVariant },
  isQuestionOpen,
}: CartAdditionMessageProps): React.JSX.Element {
  const itemName: string = `“${productVariant.title}”`;

  switch (outcome.status) {
    case 'added':
    case 'already-claimed':
      return (
        <Alert tone="success">
          <p className="wrap-anywhere">
            {`${itemName} is in your cart.`} <CartLink />
          </p>
        </Alert>
      );
    case 'failed':
      return (
        <Alert tone="error">
          <p className="wrap-anywhere">
            {describeCartAdditionFailure(outcome.failureCode, itemName)}{' '}
            <CartLink />
          </p>
        </Alert>
      );
    case 'question':
      return isQuestionOpen ? (
        <Alert tone="info">
          <p>{describeCartCountryQuestion(outcome.question, countryCode)}</p>
        </Alert>
      ) : (
        <Alert tone="error">
          <p className="wrap-anywhere">
            {describeUnansweredCartCountryQuestion(
              outcome.question,
              countryCode,
              itemName,
            )}
          </p>
        </Alert>
      );
  }
}

function CartLink(): React.JSX.Element {
  return (
    <Link className="font-semibold underline" href={CART_PATH}>
      See your cart
    </Link>
  );
}
