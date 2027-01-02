'use client';

import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { updateCartItem } from '../actions/updateCartItem.ts';
import {
  MAXIMUM_ITEM_QUANTITY,
  MINIMUM_ITEM_QUANTITY,
} from '../models/cartLimits.ts';

interface CartItemQuantityFormProps {
  cartId: string;
  cartItemId: string;
  itemName: string;
  quantity: number;
}

export function CartItemQuantityForm({
  cartId,
  cartItemId,
  itemName,
  quantity,
}: CartItemQuantityFormProps): React.JSX.Element {
  const [{ failureCode }, submit, isPending] = useActionState(updateCartItem, {
    failureCode: undefined,
  });

  return (
    <ActionForm onAction={submit}>
      <input name="cartId" type="hidden" value={cartId} />
      <input name="cartItemId" type="hidden" value={cartItemId} />
      <div className="flex items-end gap-2">
        <div className="w-24">
          <TextField
            autoComplete="off"
            defaultValue={quantity.toString()}
            key={quantity}
            label="Quantity"
            max={MAXIMUM_ITEM_QUANTITY}
            min={MINIMUM_ITEM_QUANTITY}
            name="quantity"
            step={1}
            type="number"
          />
        </div>
        <div>
          <SubmitButton
            isPending={isPending}
            pendingLabel="Updating…"
            variant="secondary"
          >
            Update <span className="sr-only">{itemName}</span>
          </SubmitButton>
        </div>
      </div>
      {failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeHttpApiFailure(failureCode)}</p>
        </Alert>
      )}
    </ActionForm>
  );
}
