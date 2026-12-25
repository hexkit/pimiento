import { type Product } from '@pimiento/backend-http';

import { SelectField } from '../../common/components/SelectField.tsx';
import { TextAreaField } from '../../common/components/TextAreaField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { updateProductDetails } from '../actions/updateProductDetails.ts';
import { productStatusChoices } from '../data/productStatusChoices.ts';
import {
  MAXIMUM_PRODUCT_DESCRIPTION_LENGTH,
  MAXIMUM_PRODUCT_HANDLE_LENGTH,
  MAXIMUM_PRODUCT_TITLE_LENGTH,
  MAXIMUM_URL_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { ProductForm } from './ProductForm.tsx';

interface ProductDetailsFormProps {
  product: Product;
}

export function ProductDetailsForm({
  product,
}: ProductDetailsFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={updateProductDetails}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Use a title of 1 to 255 characters, a handle of lowercase letters and digits in words joined by hyphens, and a thumbnail that starts with http:// or https://."
      isCreation={false}
      submitLabel="Save details"
    >
      <TextField
        autoComplete="off"
        defaultValue={product.title}
        label="Title"
        maxLength={MAXIMUM_PRODUCT_TITLE_LENGTH}
        name="title"
        type="text"
      />
      <TextField
        autoComplete="off"
        defaultValue={product.subtitle ?? ''}
        isRequired={false}
        label="Subtitle"
        maxLength={MAXIMUM_PRODUCT_TITLE_LENGTH}
        name="subtitle"
        type="text"
      />
      <TextField
        autoComplete="off"
        defaultValue={product.handle}
        hint="Lowercase letters and digits, in words joined by hyphens. Unique in the store."
        label="Handle"
        maxLength={MAXIMUM_PRODUCT_HANDLE_LENGTH}
        name="handle"
        type="text"
      />
      <TextAreaField
        defaultValue={product.description ?? ''}
        hint="Optional. Up to 10000 characters."
        label="Description"
        maxLength={MAXIMUM_PRODUCT_DESCRIPTION_LENGTH}
        name="description"
      />
      <SelectField
        choices={productStatusChoices}
        defaultValue={product.status}
        label="Status"
        name="status"
      />
      <TextField
        autoComplete="off"
        defaultValue={product.thumbnail ?? ''}
        hint="Optional. The address of an image, such as https://example.com/sweater.png."
        isRequired={false}
        label="Thumbnail URL"
        maxLength={MAXIMUM_URL_LENGTH}
        name="thumbnail"
        type="url"
      />
    </ProductForm>
  );
}
