'use client';

import { useActionState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { initialItemFormState } from '../../common/data/initialItemFormState.ts';
import { describeProductFormFailure } from '../calculations/describeProductFormFailure.ts';
import { productRelationNouns } from '../data/productRelationNouns.ts';
import { type ProductFormState } from '../models/ProductFormState.ts';
import {
  type ProductRelation,
  type ProductRelationKind,
} from '../models/ProductRelation.ts';

interface ProductRelationButtonProps {
  action: (
    previousState: ProductFormState,
    formData: FormData,
  ) => Promise<ProductFormState>;
  kind: ProductRelationKind;
  label: 'Add' | 'Remove';
  productId: string;
  relation: ProductRelation;
  storeId: string;
}

export function ProductRelationButton({
  action,
  kind,
  label,
  productId,
  relation,
  storeId,
}: ProductRelationButtonProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    action,
    initialItemFormState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input name="kind" type="hidden" value={kind} />
      <input name="productId" type="hidden" value={productId} />
      <input name="relationId" type="hidden" value={relation.id} />
      <input name="storeId" type="hidden" value={storeId} />
      <button
        aria-label={`${label} ${relation.label}`}
        className={buildButtonClassName('secondary')}
        disabled={isPending}
        type="submit"
      >
        {label}
      </button>
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>
            {describeProductFormFailure(
              state.failureCode,
              `A product can have up to 50 ${productRelationNouns[kind].plural}.`,
            )}
          </p>
        </Alert>
      )}
    </form>
  );
}
