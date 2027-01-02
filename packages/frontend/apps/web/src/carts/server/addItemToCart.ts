import 'server-only';

import { type Cart } from '@pimiento/backend-http';

import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { findCartCountryQuestion } from '../calculations/findCartCountryQuestion.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type CartCountryQuestion } from '../models/CartCountryQuestion.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import {
  addCartItem,
  changeCartCountry,
  createCart,
  findOpenCart,
} from './cartHttpApi.ts';

interface CartAddition {
  agreement: CartCountryAgreement;
  choice: CartItemChoice;
  /** Runs before the first change. Nothing changes unless it answers true. */
  claim: () => Promise<HttpApiResult<boolean>>;
}

const CODES_THAT_MAY_HAVE_ADDED: readonly HttpApiFailureCode[] = [
  'internal-error',
  'service-unavailable',
  'unreachable',
];

/** Adds the item to the open cart of the shopper in the store, which it creates when there is none. */
export async function addItemToCart(
  accessToken: string,
  { agreement, choice, claim }: CartAddition,
): Promise<HttpApiResult<CartAdditionOutcome>> {
  const openCartResult: HttpApiResult<Cart | undefined> = await findOpenCart(
    accessToken,
    choice.storeId,
  );

  if (!openCartResult.isSuccess) {
    return openCartResult;
  }

  const openCart: Cart | undefined = openCartResult.value;
  const question: CartCountryQuestion | undefined =
    openCart === undefined
      ? undefined
      : findCartCountryQuestion(openCart, choice.countryCode, agreement);

  if (question !== undefined) {
    return answer({ question, status: 'question' });
  }

  const claimResult: HttpApiResult<boolean> = await claim();

  if (!claimResult.isSuccess) {
    return claimResult;
  }

  if (!claimResult.value) {
    return answer({ status: 'already-claimed' });
  }

  const cartResult: HttpApiResult<Cart> =
    openCart === undefined
      ? await createCartOrFindOpenOne(accessToken, choice)
      : { isSuccess: true, value: openCart };

  return cartResult.isSuccess
    ? addClaimedItem(accessToken, agreement, choice, cartResult.value)
    : cartResult;
}

async function addClaimedItem(
  accessToken: string,
  agreement: CartCountryAgreement,
  choice: CartItemChoice,
  cart: Cart,
): Promise<HttpApiResult<CartAdditionOutcome>> {
  const question: CartCountryQuestion | undefined = findCartCountryQuestion(
    cart,
    choice.countryCode,
    agreement,
  );

  if (question !== undefined) {
    return answer({ question, status: 'question' });
  }

  if (cart.countryCode !== choice.countryCode) {
    const changeResult: HttpApiResult<undefined> = await changeCartCountry(
      accessToken,
      cart.id,
      choice.countryCode,
      cart.shippingAddress !== null,
    );

    if (!changeResult.isSuccess) {
      return changeResult.code === 'cart-country-mismatch'
        ? askAboutChangedCart(accessToken, choice)
        : changeResult;
    }
  }

  const additionResult: HttpApiResult<undefined> = await addCartItem(
    accessToken,
    cart.id,
    choice,
  );

  if (additionResult.isSuccess) {
    return answer({ status: 'added' });
  }

  if (additionResult.code === 'cart-country-changed') {
    return askAboutChangedCart(accessToken, choice);
  }

  return CODES_THAT_MAY_HAVE_ADDED.includes(additionResult.code)
    ? answer({ failureCode: 'addition-in-doubt', status: 'failed' })
    : additionResult;
}

function answer(
  outcome: CartAdditionOutcome,
): HttpApiResult<CartAdditionOutcome> {
  return { isSuccess: true, value: outcome };
}

async function askAboutChangedCart(
  accessToken: string,
  { countryCode, storeId }: CartItemChoice,
): Promise<HttpApiResult<CartAdditionOutcome>> {
  const result: HttpApiResult<Cart | undefined> = await findOpenCart(
    accessToken,
    storeId,
  );
  const question: CartCountryQuestion | undefined =
    result.isSuccess && result.value !== undefined
      ? findCartCountryQuestion(result.value, countryCode, 'none')
      : undefined;

  return question === undefined
    ? { code: 'cart-country-changed', isSuccess: false }
    : answer({ question, status: 'question' });
}

async function createCartOrFindOpenOne(
  accessToken: string,
  { countryCode, storeId }: CartItemChoice,
): Promise<HttpApiResult<Cart>> {
  const creationResult: HttpApiResult<Cart> = await createCart(
    accessToken,
    storeId,
    countryCode,
  );

  if (creationResult.isSuccess || creationResult.code !== 'cart-already-open') {
    return creationResult;
  }

  const openCartResult: HttpApiResult<Cart | undefined> = await findOpenCart(
    accessToken,
    storeId,
  );

  if (!openCartResult.isSuccess) {
    return openCartResult;
  }

  return openCartResult.value === undefined
    ? { code: 'cart-changed', isSuccess: false }
    : { isSuccess: true, value: openCartResult.value };
}
