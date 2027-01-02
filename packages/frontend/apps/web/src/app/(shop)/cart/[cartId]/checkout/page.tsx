import { type Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { CART_PATH } from '../../../../../carts/data/cartPath.ts';
import { buildCheckoutHref } from '../../../../../checkout/calculations/buildCheckoutHref.ts';
import { readCheckoutStep } from '../../../../../checkout/calculations/readCheckoutStep.ts';
import { CheckoutOverview } from '../../../../../checkout/components/CheckoutOverview.tsx';
import { type Checkout } from '../../../../../checkout/models/Checkout.ts';
import { type CheckoutStep } from '../../../../../checkout/models/CheckoutStep.ts';
import { getCheckout } from '../../../../../checkout/server/getCheckout.ts';
import { buildButtonClassName } from '../../../../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../../../../common/components/Alert.tsx';
import { describeHttpApiFailure } from '../../../../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiResult } from '../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../sessions/server/runWithSessionToken.ts';

export const metadata: Metadata = {
  title: 'Checkout',
};

export default async function CheckoutPage({
  params,
  searchParams,
}: PageProps<'/cart/[cartId]/checkout'>): Promise<React.JSX.Element> {
  const { cartId } = await params;
  const { step: stepOfAddress } = await searchParams;
  const step: CheckoutStep | undefined = readCheckoutStep(stepOfAddress);
  const checkoutHref: string = buildCheckoutHref(cartId, step);
  const result: HttpApiResult<Checkout> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<Checkout>> =>
      getCheckout(accessToken, cartId, step),
    checkoutHref,
  );

  if (!result.isSuccess && result.code === 'cart-not-found') {
    notFound();
  }

  if (result.isSuccess && result.value.cart.items.length === 0) {
    redirect(CART_PATH);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Checkout
        </h1>
        {result.isSuccess ? (
          <p className="wrap-anywhere text-stone-600">
            {`Your cart in ${result.value.storeName}`}
          </p>
        ) : null}
      </div>
      {result.isSuccess ? (
        <CheckoutOverview checkout={result.value} />
      ) : (
        <>
          <Alert tone="error">
            <p>{`We cannot show your cart. ${describeHttpApiFailure(result.code)}`}</p>
          </Alert>
          <Link className={buildButtonClassName('primary')} href={checkoutHref}>
            Try again
          </Link>
        </>
      )}
    </div>
  );
}
