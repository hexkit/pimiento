import { type Cart } from '@pimiento/backend-http';

import { AmountRow } from './AmountRow.tsx';

interface SubtotalRowsProps {
  cart: Cart;
}

/** What the cart comes to before the taxes. */
export function SubtotalRows({ cart }: SubtotalRowsProps): React.JSX.Element {
  return (
    <>
      <AmountRow amount={cart.itemsSubtotal} label="Sum of the items" />
      {cart.shippingMethods.length === 0 ? null : (
        <AmountRow amount={cart.shippingSubtotal} label="Delivery" />
      )}
    </>
  );
}
