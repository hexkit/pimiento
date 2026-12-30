import {
  type Product,
  type ProductType,
  type ShippingProfile,
} from '@pimiento/backend-http';

import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { updateProductOrganization } from '../actions/updateProductOrganization.ts';
import { buildProductTermChoices } from '../calculations/buildProductTermChoices.ts';
import { ProductForm } from './ProductForm.tsx';

interface ProductOrganizationFormProps {
  product: Product;
  shippingProfiles: readonly ShippingProfile[];
  types: readonly ProductType[];
}

const NONE_CHOICE: SelectChoice = { label: 'None', value: '' };

export function ProductOrganizationForm({
  product,
  shippingProfiles,
  types,
}: ProductOrganizationFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={updateProductOrganization}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Choose a type and a shipping profile of the list."
      isCreation={false}
      submitLabel="Save organization"
    >
      <SelectField
        choices={[NONE_CHOICE, ...buildProductTermChoices(types)]}
        defaultValue={product.typeId ?? ''}
        isRequired={false}
        label="Type"
        name="typeId"
      />
      <SelectField
        choices={[
          NONE_CHOICE,
          ...shippingProfiles.map(
            ({ id, name }: ShippingProfile): SelectChoice => ({
              label: name,
              value: id,
            }),
          ),
        ]}
        defaultValue={product.shippingProfileId ?? ''}
        hint="How this product ships."
        isRequired={false}
        label="Shipping profile"
        name="shippingProfileId"
      />
    </ProductForm>
  );
}
