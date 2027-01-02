import { type CartItem, type CartItemIssue } from '@pimiento/backend-http';
import Link from 'next/link';

import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { buildProductDetailsHref } from '../../productDetails/calculations/buildProductDetailsHref.ts';
import { ProductThumbnail } from '../../productSearch/components/ProductThumbnail.tsx';
import { canReadProductOfItem } from '../calculations/canReadProductOfItem.ts';
import { describeCartItemIssue } from '../calculations/describeCartItemIssue.ts';
import { CartItemDeletionButton } from './CartItemDeletionButton.tsx';
import { CartItemQuantityForm } from './CartItemQuantityForm.tsx';

interface CartItemRowProps {
  cartId: string;
  item: CartItem;
  storeId: string;
}

export function CartItemRow({
  cartId,
  item,
  storeId,
}: CartItemRowProps): React.JSX.Element {
  const issues: string[] = item.issues.flatMap(
    (issue: CartItemIssue): string | string[] =>
      describeCartItemIssue(issue) ?? [],
  );

  return (
    <li className="flex flex-wrap gap-4 py-5">
      <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-purple-100">
        <ProductThumbnail
          iconClassName="size-8"
          sizes="5rem"
          url={item.thumbnail}
        />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="space-y-1">
          <p className="font-semibold wrap-anywhere">
            {canReadProductOfItem(item) ? (
              <Link
                className="hover:text-pepper-600"
                href={`${buildProductDetailsHref(storeId, item.productId)}?variant=${encodeURIComponent(item.productVariantId)}`}
              >
                {item.productTitle}
              </Link>
            ) : (
              item.productTitle
            )}
          </p>
          {item.variantTitle === item.productTitle ? null : (
            <p className="text-sm wrap-anywhere text-stone-600">
              {item.variantTitle}
            </p>
          )}
          {item.unitPrice === null ? null : (
            <p className="text-sm text-stone-600">
              {`${formatMoney(item.unitPrice)} each`}
            </p>
          )}
          {issues.map((issue: string): React.JSX.Element => (
            <p className="text-sm font-semibold text-pepper-700" key={issue}>
              {issue}
            </p>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <CartItemQuantityForm
            cartId={cartId}
            cartItemId={item.id}
            itemName={item.variantTitle}
            quantity={item.quantity}
          />
          <CartItemDeletionButton
            cartId={cartId}
            cartItemId={item.id}
            itemName={item.variantTitle}
          />
        </div>
      </div>
      {item.subtotal === null ? null : (
        <p className="font-semibold">{formatMoney(item.subtotal)}</p>
      )}
    </li>
  );
}
