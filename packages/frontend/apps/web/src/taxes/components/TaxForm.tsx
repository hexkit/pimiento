'use client';

import { ItemForm } from '../../common/components/ItemForm.tsx';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeTaxFormFailure } from '../calculations/describeTaxFormFailure.ts';
import { type TaxFormState } from '../models/TaxFormState.ts';

interface TaxFormProps {
  action: (
    previousState: TaxFormState,
    formData: FormData,
  ) => Promise<TaxFormState>;
  hiddenFields: Readonly<Record<string, string>>;
  invalidRequestMessage: string;
  isCreation: boolean;
  renderFields: (
    failureCode: HttpApiFailureCode | undefined,
  ) => React.ReactNode;
  submitLabel: string;
}

export function TaxForm({
  invalidRequestMessage,
  ...itemFormProps
}: TaxFormProps): React.JSX.Element {
  return (
    <ItemForm
      {...itemFormProps}
      describeFailure={(code: HttpApiFailureCode): string =>
        describeTaxFormFailure(code, invalidRequestMessage)
      }
    />
  );
}
