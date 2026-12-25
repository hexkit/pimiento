'use client';

import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { describeProductFormFailure } from '../calculations/describeProductFormFailure.ts';
import { initialProductFormState } from '../data/initialProductFormState.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';

interface ProductFormProps {
  action: (
    previousState: ProductFormState,
    formData: FormData,
  ) => Promise<ProductFormState>;
  children: React.ReactNode;
  hiddenFields: Readonly<Record<string, string>>;
  invalidRequestMessage: string;
  isCreation: boolean;
  submitLabel: string;
}

export function ProductForm({
  action,
  children,
  hiddenFields,
  invalidRequestMessage,
  isCreation,
  submitLabel,
}: ProductFormProps): React.JSX.Element {
  const [state, submit, isPending] = useActionState(
    action,
    initialProductFormState,
  );

  return (
    <ActionForm onAction={submit}>
      {Object.entries(hiddenFields).map(
        ([name, value]: [string, string]): React.JSX.Element => (
          <input key={name} name={name} type="hidden" value={value} />
        ),
      )}
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>
            {describeProductFormFailure(
              state.failureCode,
              invalidRequestMessage,
            )}
          </p>
        </Alert>
      )}
      {state.savedName === undefined ? null : (
        <Alert tone="success">
          <p className="wrap-anywhere">
            {`${isCreation ? 'Created' : 'Saved'} “${state.savedName}”.`}
          </p>
        </Alert>
      )}
      <div className="space-y-4" key={state.savedCount}>
        {children}
      </div>
      <SubmitButton
        isPending={isPending}
        pendingLabel={isCreation ? 'Creating…' : 'Saving…'}
      >
        {submitLabel}
      </SubmitButton>
    </ActionForm>
  );
}
