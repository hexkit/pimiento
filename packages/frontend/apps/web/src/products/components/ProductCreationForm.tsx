import { SelectField } from '../../common/components/SelectField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createProduct } from '../actions/createProduct.ts';
import { productStatusChoices } from '../data/productStatusChoices.ts';
import {
  MAXIMUM_PRODUCT_HANDLE_LENGTH,
  MAXIMUM_PRODUCT_TITLE_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { ProductForm } from './ProductForm.tsx';

interface ProductCreationFormProps {
  storeId: string;
}

export function ProductCreationForm({
  storeId,
}: ProductCreationFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={createProduct}
      hiddenFields={{ storeId }}
      invalidRequestMessage="Use a title of 1 to 255 characters, and a handle of lowercase letters and digits in words joined by hyphens."
      isCreation
      submitLabel="Create product"
    >
      <TextField
        autoComplete="off"
        hint="1 to 255 characters, such as Wool sweater."
        label="Title"
        maxLength={MAXIMUM_PRODUCT_TITLE_LENGTH}
        name="title"
        type="text"
      />
      <TextField
        autoComplete="off"
        hint="Optional, such as wool-sweater. Built from the title when it is empty."
        isRequired={false}
        label="Handle"
        maxLength={MAXIMUM_PRODUCT_HANDLE_LENGTH}
        name="handle"
        type="text"
      />
      <SelectField
        choices={productStatusChoices}
        label="Status"
        name="status"
      />
    </ProductForm>
  );
}
