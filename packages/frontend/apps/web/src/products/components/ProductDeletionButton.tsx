'use client';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { type DeletionState } from '../../common/models/DeletionState.ts';
import { describeProductAdministrationFailure } from '../calculations/describeProductAdministrationFailure.ts';

interface ProductDeletionButtonProps {
  action: (
    previousState: DeletionState,
    formData: FormData,
  ) => Promise<DeletionState>;
  fields: Readonly<Record<string, string>>;
  itemName: string;
  prompt: string;
}

export function ProductDeletionButton(
  props: ProductDeletionButtonProps,
): React.JSX.Element {
  return (
    <DeletionButton
      {...props}
      describeFailure={describeProductAdministrationFailure}
    />
  );
}
