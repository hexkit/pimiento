'use client';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { deleteCartItem } from '../actions/deleteCartItem.ts';

interface CartItemDeletionButtonProps {
  cartId: string;
  cartItemId: string;
  itemName: string;
}

export function CartItemDeletionButton({
  cartId,
  cartItemId,
  itemName,
}: CartItemDeletionButtonProps): React.JSX.Element {
  return (
    <DeletionButton
      action={deleteCartItem}
      describeFailure={describeHttpApiFailure}
      fields={{ cartId, cartItemId }}
      itemName={itemName}
      prompt={`Take “${itemName}” out of the cart?`}
    />
  );
}
