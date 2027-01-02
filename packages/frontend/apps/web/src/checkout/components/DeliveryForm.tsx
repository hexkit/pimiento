'use client';

import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { chooseDelivery } from '../actions/chooseDelivery.ts';
import { describeCheckoutFailure } from '../calculations/describeCheckoutFailure.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';
import { DeliveryGroupField } from './DeliveryGroupField.tsx';

interface DeliveryFormProps {
  cartId: string;
  groups: readonly DeliveryGroup[];
  hasPostalCode: boolean;
}

export function DeliveryForm({
  cartId,
  groups,
  hasPostalCode,
}: DeliveryFormProps): React.JSX.Element {
  const [{ failureCode }, submit, isPending] = useActionState(
    chooseDelivery,
    initialCheckoutFormState,
  );
  const hasSeveralGroups: boolean = groups.length > 1;
  const canEveryGroupBeSent: boolean = groups.every(
    ({ options }: DeliveryGroup): boolean => options.length > 0,
  );

  return (
    <ActionForm onAction={submit}>
      <input name="cartId" type="hidden" value={cartId} />
      {hasSeveralGroups ? (
        <p className="text-sm text-stone-700">
          These items are sent apart, so each group has its own delivery.
        </p>
      ) : null}
      {groups.map((group: DeliveryGroup, index: number): React.JSX.Element => (
        <DeliveryGroupField
          cartId={cartId}
          group={group}
          hasPostalCode={hasPostalCode}
          key={`${group.shippingProfileId} ${group.storedOptionId ?? ''}`}
          title={
            hasSeveralGroups
              ? `Delivery ${(index + 1).toString()} of ${groups.length.toString()}`
              : undefined
          }
        />
      ))}
      {failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeCheckoutFailure(failureCode)}</p>
        </Alert>
      )}
      {canEveryGroupBeSent ? (
        <SubmitButton isPending={isPending} pendingLabel="Saving…">
          Use this delivery
        </SubmitButton>
      ) : null}
    </ActionForm>
  );
}
