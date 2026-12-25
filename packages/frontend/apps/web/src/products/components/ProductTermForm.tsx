import { TextField } from '../../common/components/TextField.tsx';
import { createProductTerm } from '../actions/createProductTerm.ts';
import { updateProductTerm } from '../actions/updateProductTerm.ts';
import { MAXIMUM_PRODUCT_TERM_VALUE_LENGTH } from '../models/productAdministrationLimits.ts';
import {
  type ProductTerm,
  type ProductTermKind,
} from '../models/ProductTerm.ts';
import { ProductForm } from './ProductForm.tsx';

interface ProductTermFormProps {
  kind: ProductTermKind;
  productTerm?: ProductTerm;
  storeId: string;
}

const VALUE_LABELS: Readonly<Record<ProductTermKind, string>> = {
  tag: 'Tag name',
  type: 'Type name',
};

export function ProductTermForm({
  kind,
  productTerm,
  storeId,
}: ProductTermFormProps): React.JSX.Element {
  const isCreation: boolean = productTerm === undefined;

  return (
    <ProductForm
      action={isCreation ? createProductTerm : updateProductTerm}
      hiddenFields={{
        kind,
        ...(productTerm === undefined ? {} : { productTermId: productTerm.id }),
        storeId,
      }}
      invalidRequestMessage="Use a name of 1 to 128 characters."
      isCreation={isCreation}
      submitLabel={`${isCreation ? 'Create' : 'Rename'} ${kind}`}
    >
      <TextField
        autoComplete="off"
        defaultValue={productTerm?.value ?? ''}
        hint="1 to 128 characters. Unique in the store."
        label={VALUE_LABELS[kind]}
        maxLength={MAXIMUM_PRODUCT_TERM_VALUE_LENGTH}
        name="value"
        type="text"
      />
    </ProductForm>
  );
}
