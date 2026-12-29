'use client';

import { useActionState } from 'react';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { initialItemFormState } from '../data/initialItemFormState.ts';
import { type ItemFormState } from '../models/ItemFormState.ts';
import { ActionForm } from './ActionForm.tsx';
import { Alert } from './Alert.tsx';
import { SubmitButton } from './SubmitButton.tsx';

interface ItemFormProps {
  action: (
    previousState: ItemFormState,
    formData: FormData,
  ) => Promise<ItemFormState>;
  describeFailure: (code: HttpApiFailureCode) => string;
  hiddenFields: Readonly<Record<string, string>>;
  isCreation: boolean;
  renderFields: (
    failureCode: HttpApiFailureCode | undefined,
  ) => React.ReactNode;
  submitLabel: string;
}

export function ItemForm({
  action,
  describeFailure,
  hiddenFields,
  isCreation,
  renderFields,
  submitLabel,
}: ItemFormProps): React.JSX.Element {
  const [state, submit, isPending] = useActionState(
    action,
    initialItemFormState,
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
          <p>{describeFailure(state.failureCode)}</p>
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
        {renderFields(state.failureCode)}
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
