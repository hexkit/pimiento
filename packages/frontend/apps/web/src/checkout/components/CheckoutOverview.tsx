import { type Cart } from '@pimiento/backend-http';
import Link from 'next/link';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { buildDeliveryGroups } from '../calculations/buildDeliveryGroups.ts';
import { isDeliveryChosen } from '../calculations/isDeliveryChosen.ts';
import { listCheckoutIssues } from '../calculations/listCheckoutIssues.ts';
import { listShippingMethodIssues } from '../calculations/listShippingMethodIssues.ts';
import {
  type AddressCheckout,
  type Checkout,
  type DeliveryCheckout,
} from '../models/Checkout.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { AddressesSummary } from './AddressesSummary.tsx';
import { AddressForm } from './AddressForm.tsx';
import { CheckoutIssueList } from './CheckoutIssueList.tsx';
import { CheckoutReview } from './CheckoutReview.tsx';
import { DeliveryForm } from './DeliveryForm.tsx';
import { ShippingMethodList } from './ShippingMethodList.tsx';
import { SubtotalRows } from './SubtotalRows.tsx';

interface CheckoutOverviewProps {
  checkout: Checkout;
}

const LINK_CLASS_NAME: string =
  'inline-block text-sm font-semibold text-purple-700 hover:text-purple-900';

export function CheckoutOverview({
  checkout,
}: CheckoutOverviewProps): React.JSX.Element {
  return checkout.openSection === 'items' ? (
    <ItemsToChange cart={checkout.cart} />
  ) : (
    <div className="space-y-6">
      <Panel heading="1. Address">
        {checkout.openSection === 'address' ? (
          <OpenAddress checkout={checkout} />
        ) : (
          <AddressSummary cart={checkout.cart} />
        )}
      </Panel>
      <Panel heading="2. Delivery">
        {checkout.openSection === 'delivery' ? (
          <OpenDelivery checkout={checkout} />
        ) : (
          <DeliverySummary cart={checkout.cart} />
        )}
      </Panel>
      <Panel heading="3. Review">
        {checkout.openSection === 'review' ? (
          <CheckoutReview cart={checkout.cart} />
        ) : (
          <ReviewSummary cart={checkout.cart} />
        )}
      </Panel>
    </div>
  );
}

interface CartProps {
  cart: Cart;
}

/** No address and no delivery helps while an item cannot be bought. */
function ItemsToChange({ cart }: CartProps): React.JSX.Element {
  return (
    <Panel heading="Change your cart first">
      <CheckoutIssueList
        issues={listCheckoutIssues(cart).filter(
          ({ place }: CheckoutIssue): boolean => place === 'cart',
        )}
      />
      <Link className={buildButtonClassName('primary')} href={CART_PATH}>
        Go to your cart
      </Link>
    </Panel>
  );
}

interface OpenAddressProps {
  checkout: AddressCheckout;
}

function OpenAddress({
  checkout: { canChangeCountry, cart, suggestedAddress },
}: OpenAddressProps): React.JSX.Element {
  const isIncomplete: boolean = cart.issues.includes('address-incomplete');

  return (
    <>
      <AddressForm
        billingAddress={cart.billingAddress}
        canChangeCountry={canChangeCountry}
        cartId={cart.id}
        countryCode={cart.countryCode}
        issues={isIncomplete ? listCheckoutIssues(cart) : []}
        shippingAddress={cart.shippingAddress}
        suggestedAddress={suggestedAddress}
      />
      {cart.shippingAddress === null || isIncomplete ? null : (
        <Link className={LINK_CLASS_NAME} href={buildCheckoutHref(cart.id)}>
          Keep the address as it was
        </Link>
      )}
    </>
  );
}

function AddressSummary({ cart }: CartProps): React.JSX.Element | null {
  return cart.shippingAddress === null ? null : (
    <>
      <AddressesSummary
        billingAddress={cart.billingAddress}
        shippingAddress={cart.shippingAddress}
      />
      <Link
        className={LINK_CLASS_NAME}
        href={buildCheckoutHref(cart.id, 'address')}
      >
        Change the address
      </Link>
    </>
  );
}

interface OpenDeliveryProps {
  checkout: DeliveryCheckout;
}

function OpenDelivery({
  checkout: { cart, shippingOptionsResult },
}: OpenDeliveryProps): React.JSX.Element {
  const isChosen: boolean = isDeliveryChosen(cart);

  return (
    <>
      <CheckoutIssueList issues={listShippingMethodIssues(cart)} />
      {shippingOptionsResult.isSuccess ? (
        <DeliveryForm
          cartId={cart.id}
          groups={buildDeliveryGroups(cart, shippingOptionsResult.value)}
          hasPostalCode={cart.shippingAddress?.postalCode !== null}
        />
      ) : (
        <>
          <Alert tone="error">
            <p>{`We cannot show how this can be sent. ${describeHttpApiFailure(shippingOptionsResult.code)}`}</p>
          </Alert>
          <Link
            className={buildButtonClassName('primary')}
            href={buildCheckoutHref(cart.id, isChosen ? 'delivery' : undefined)}
          >
            Try again
          </Link>
        </>
      )}
      {isChosen ? (
        <Link className={LINK_CLASS_NAME} href={buildCheckoutHref(cart.id)}>
          Keep the delivery as it was
        </Link>
      ) : null}
    </>
  );
}

function DeliverySummary({ cart }: CartProps): React.JSX.Element {
  return cart.shippingAddress !== null && isDeliveryChosen(cart) ? (
    <>
      <ShippingMethodList shippingMethods={cart.shippingMethods} />
      <Link
        className={LINK_CLASS_NAME}
        href={buildCheckoutHref(cart.id, 'delivery')}
      >
        Change the delivery
      </Link>
    </>
  ) : (
    <p className="text-sm text-stone-600">
      You choose it once the address is saved.
    </p>
  );
}

function ReviewSummary({ cart }: CartProps): React.JSX.Element {
  return (
    <>
      <dl className="space-y-1">
        <SubtotalRows cart={cart} />
      </dl>
      <p className="text-sm text-stone-600">
        You see the taxes and the total here once the steps before are done.
      </p>
    </>
  );
}
