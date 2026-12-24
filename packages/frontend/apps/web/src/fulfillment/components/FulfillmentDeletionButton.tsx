'use client';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';

interface FulfillmentDeletionButtonProps {
  action: (
    previousState: FulfillmentChangeState,
    formData: FormData,
  ) => Promise<FulfillmentChangeState>;
  fields: Readonly<Record<string, string>>;
  itemName: string;
  prompt: string;
}

export function FulfillmentDeletionButton(
  props: FulfillmentDeletionButtonProps,
): React.JSX.Element {
  return (
    <DeletionButton
      {...props}
      describeFailure={describeFulfillmentAdministrationFailure}
    />
  );
}
