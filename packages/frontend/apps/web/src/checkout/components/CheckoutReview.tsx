import { type Cart, type CartItem, type CartTax } from '@pimiento/backend-http';
import Link from 'next/link';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { describeCartTax } from '../calculations/describeCartTax.ts';
import { describeItemToSend } from '../calculations/describeItemToSend.ts';
import { listCheckoutIssues } from '../calculations/listCheckoutIssues.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { type CheckoutPlace } from '../models/CheckoutPlace.ts';
import { AmountRow } from './AmountRow.tsx';
import { CheckoutIssueList } from './CheckoutIssueList.tsx';
import { SubtotalRows } from './SubtotalRows.tsx';

interface CheckoutReviewProps {
  cart: Cart;
}

const PLACE_LINK_TEXTS: Readonly<Record<CheckoutPlace, string>> = {
  address: 'Change the address',
  cart: 'Change your cart',
  delivery: 'Change the delivery',
};

/** It changes the total, so it comes before it. */
function isOnTopOfThePrices({ effect, isIncluded }: CartTax): boolean {
  return effect === 'withhold' || !isIncluded;
}

/** The other sections show the addresses and the delivery. */
export function CheckoutReview({
  cart,
}: CheckoutReviewProps): React.JSX.Element {
  const issues: CheckoutIssue[] = listCheckoutIssues(cart);
  const places: ReadonlySet<CheckoutPlace> = new Set(
    issues.flatMap(
      ({ place }: CheckoutIssue): CheckoutPlace | CheckoutPlace[] =>
        place ?? [],
    ),
  );
  const taxes: CartTax[] = cart.taxes ?? [];

  return (
    <>
      <ul className="divide-y divide-stone-200 text-sm">
        {cart.items.map((item: CartItem): React.JSX.Element => (
          <li className="flex justify-between gap-4 py-3" key={item.id}>
            <span className="min-w-0 wrap-anywhere">
              {describeItemToSend(item)}
            </span>{' '}
            {item.subtotal === null ? null : (
              <span>{formatMoney(item.subtotal)}</span>
            )}
          </li>
        ))}
      </ul>
      <dl className="space-y-1 border-t border-stone-200 pt-4">
        <SubtotalRows cart={cart} />
        <TaxRows taxes={taxes.filter(isOnTopOfThePrices)} />
        <AmountRow amount={cart.total} isStrong label="Total" />
        <TaxRows
          taxes={taxes.filter(
            (tax: CartTax): boolean => !isOnTopOfThePrices(tax),
          )}
        />
      </dl>
      <CheckoutIssueList issues={issues} />
      {[...places].map((place: CheckoutPlace): React.JSX.Element => (
        <Link
          className="block font-semibold text-purple-700 hover:text-purple-900"
          href={
            place === 'cart' ? CART_PATH : buildCheckoutHref(cart.id, place)
          }
          key={place}
        >
          {PLACE_LINK_TEXTS[place]}
        </Link>
      ))}
    </>
  );
}

interface TaxRowsProps {
  taxes: readonly CartTax[];
}

function TaxRows({ taxes }: TaxRowsProps): React.JSX.Element {
  return (
    <>
      {taxes.map((tax: CartTax): React.JSX.Element => (
        <AmountRow
          amount={tax.amount}
          isSubtracted={tax.effect === 'withhold'}
          key={`${tax.taxId} ${describeCartTax(tax)}`}
          label={describeCartTax(tax)}
        />
      ))}
    </>
  );
}
