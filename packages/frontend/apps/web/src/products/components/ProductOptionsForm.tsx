import { type Product, type ProductOption } from '@pimiento/backend-http';

import { updateProductOptions } from '../actions/updateProductOptions.ts';
import { ProductForm } from './ProductForm.tsx';
import { ProductOptionSelectionFields } from './ProductOptionSelectionFields.tsx';

interface ProductOptionsFormProps {
  product: Product;
  productOptions: readonly ProductOption[];
  sharedOptions: readonly ProductOption[];
}

export function ProductOptionsForm({
  product,
  productOptions,
  sharedOptions,
}: ProductOptionsFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={updateProductOptions}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Choose at least one value of each option, and give a new option a title and different values of 1 to 128 characters."
      isCreation={false}
      submitLabel="Save options"
    >
      <ProductOptionSelectionFields
        productOptions={productOptions}
        selections={product.options}
        sharedOptions={sharedOptions}
      />
    </ProductForm>
  );
}
