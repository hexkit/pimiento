import {
  type CartIssue,
  type CartItem,
  type StoreCountry,
} from '@pimiento/backend-http';

import { Alert } from '../../common/components/Alert.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { findCountryName } from '../../fulfillment/calculations/findCountryName.ts';
import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { describeCartIssue } from '../calculations/describeCartIssue.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { CartCountryForm } from './CartCountryForm.tsx';
import { CartItemRow } from './CartItemRow.tsx';

interface CartSectionProps {
  openCart: OpenCart;
}

export function CartSection({
  openCart: { cart, storeCountries, storeName },
}: CartSectionProps): React.JSX.Element {
  const issues: string[] = cart.issues.flatMap(
    (issue: CartIssue): string | string[] =>
      describeCartIssue(issue, cart.countryCode) ?? [],
  );

  return (
    <Panel
      description={`Delivery to ${findCountryName(cart.countryCode)}`}
      heading={storeName}
    >
      <CartCountryChange
        cartId={cart.id}
        countryCode={cart.countryCode}
        hasShippingAddress={cart.shippingAddress !== null}
        key={cart.countryCode}
        storeCountries={storeCountries}
      />
      {issues.map((issue: string): React.JSX.Element => (
        <Alert key={issue} tone="info">
          <p>{issue}</p>
        </Alert>
      ))}
      {cart.items.length === 0 ? null : (
        <>
          <ul className="divide-y divide-stone-200">
            {cart.items.map((item: CartItem): React.JSX.Element => (
              <CartItemRow
                cartId={cart.id}
                item={item}
                key={item.id}
                storeId={cart.store.id}
              />
            ))}
          </ul>
          <p className="flex justify-between gap-4 border-t border-stone-200 pt-4 text-lg font-bold">
            {cart.itemsSubtotal === null ? (
              <span className="text-base font-medium text-stone-600">
                There is no sum while the price of an item is unknown.
              </span>
            ) : (
              <>
                <span>Sum of the items</span>{' '}
                <span>{formatMoney(cart.itemsSubtotal)}</span>
              </>
            )}
          </p>
        </>
      )}
    </Panel>
  );
}

interface CartCountryChangeProps {
  cartId: string;
  countryCode: string;
  hasShippingAddress: boolean;
  storeCountries: readonly StoreCountry[] | undefined;
}

function CartCountryChange({
  cartId,
  countryCode,
  hasShippingAddress,
  storeCountries,
}: CartCountryChangeProps): React.JSX.Element | null {
  if (storeCountries === undefined) {
    return (
      <p className="text-sm text-stone-600">
        We cannot show the other countries of this store right now.
      </p>
    );
  }

  const otherCountries: StoreCountry[] = storeCountries.filter(
    (storeCountry: StoreCountry): boolean =>
      storeCountry.countryCode !== countryCode,
  );

  return otherCountries.length === 0 ? null : (
    <details>
      <summary className="cursor-pointer text-sm font-semibold text-purple-700 hover:text-purple-900">
        Change the delivery country
      </summary>
      <div className="mt-3 max-w-md rounded-2xl bg-stone-50 p-4">
        <CartCountryForm
          cartId={cartId}
          countries={otherCountries}
          hasShippingAddress={hasShippingAddress}
        />
      </div>
    </details>
  );
}
