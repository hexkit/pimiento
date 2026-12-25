import { type Product } from '@pimiento/backend-http';

import { updateProductAttributes } from '../actions/updateProductAttributes.ts';
import { ProductAttributeFields } from './ProductAttributeFields.tsx';
import { ProductForm } from './ProductForm.tsx';

interface ProductAttributesFormProps {
  product: Product;
}

export function ProductAttributesForm({
  product,
}: ProductAttributesFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={updateProductAttributes}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Use measures of zero or more, a material of up to 255 characters, and codes of up to 64."
      isCreation={false}
      submitLabel="Save attributes"
    >
      <ProductAttributeFields attributes={product} />
    </ProductForm>
  );
}
