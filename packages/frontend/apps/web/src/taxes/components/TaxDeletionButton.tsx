'use client';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { type DeletionState } from '../../common/models/DeletionState.ts';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';

interface TaxDeletionButtonProps {
  action: (
    previousState: DeletionState,
    formData: FormData,
  ) => Promise<DeletionState>;
  fields: Readonly<Record<string, string>>;
  itemName: string;
  prompt: string;
}

export function TaxDeletionButton(
  props: TaxDeletionButtonProps,
): React.JSX.Element {
  return (
    <DeletionButton
      {...props}
      describeFailure={describeTaxAdministrationFailure}
    />
  );
}
