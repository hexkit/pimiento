'use client';

import { ItemForm } from '../../common/components/ItemForm.tsx';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeProductFormFailure } from '../calculations/describeProductFormFailure.ts';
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
  return (
    <ItemForm
      action={action}
      describeFailure={(code: HttpApiFailureCode): string =>
        describeProductFormFailure(code, invalidRequestMessage)
      }
      hiddenFields={hiddenFields}
      isCreation={isCreation}
      renderFields={(): React.ReactNode => children}
      submitLabel={submitLabel}
    />
  );
}
