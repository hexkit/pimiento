import {
  type Cart,
  type CartItem,
  type CartMoney,
} from '@pimiento/backend-http';
import Link from 'next/link';

import { CART_PATH } from '../../carts/data/cartPath.ts';
import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { buildCheckoutHref } from '../calculations/buildCheckoutHref.ts';
import { describeItemToSend } from '../calculations/describeItemToSend.ts';
import { listCheckoutIssues } from '../calculations/listCheckoutIssues.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { CheckoutIssueList } from './CheckoutIssueList.tsx';

interface CheckoutReviewProps {
  cart: Cart;
}

const PLACE_LINK_TEXTS: Readonly<Record<CheckoutIssue['place'], string>> = {
  address: 'Change the address',
  cart: 'Change your cart',
  delivery: 'Change the delivery',
};

/** The other sections show the addresses and the delivery. */
export function CheckoutReview({
  cart,
}: CheckoutReviewProps): React.JSX.Element {
  const issues: CheckoutIssue[] = listCheckoutIssues(cart);
  const places: ReadonlySet<CheckoutIssue['place']> = new Set(
    issues.map(({ place }: CheckoutIssue): CheckoutIssue['place'] => place),
  );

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
        <AmountRow amount={cart.itemsSubtotal} label="Sum of the items" />
        <AmountRow amount={cart.shippingSubtotal} label="Delivery" />
        <AmountRow amount={cart.total} isStrong label="Sum" />
      </dl>
      <CheckoutIssueList issues={issues} />
      {[...places].map((place: CheckoutIssue['place']): React.JSX.Element => (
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

interface AmountRowProps {
  /** `null` while it is unknown, and then an issue says why. */
  amount: CartMoney | null;
  isStrong?: boolean;
  label: string;
}

function AmountRow({
  amount,
  isStrong = false,
  label,
}: AmountRowProps): React.JSX.Element | null {
  return amount === null ? null : (
    <div
      className={`flex justify-between gap-4 ${isStrong ? 'text-lg font-bold' : 'text-sm'}`}
    >
      <dt>{label}</dt> <dd>{formatMoney(amount)}</dd>
    </div>
  );
}
