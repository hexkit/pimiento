import {
  type Product,
  type ProductCategory,
  type ProductTag,
  type ProductType,
  type ShippingProfile,
  type TaxClass,
} from '@pimiento/backend-http';

import { CheckboxGroupField } from '../../common/components/CheckboxGroupField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { updateProductOrganization } from '../actions/updateProductOrganization.ts';
import { buildProductCategoryBranches } from '../calculations/buildProductCategoryBranches.ts';
import { buildProductCategoryChoices } from '../calculations/buildProductCategoryChoices.ts';
import { buildProductTermChoices } from '../calculations/buildProductTermChoices.ts';
import { ProductForm } from './ProductForm.tsx';
import { ProductTaxClass } from './ProductTaxClass.tsx';

interface ProductOrganizationFormProps {
  categories: readonly ProductCategory[];
  product: Product;
  shippingProfiles: readonly ShippingProfile[];
  tags: readonly ProductTag[];
  taxClass: TaxClass | undefined;
  types: readonly ProductType[];
}

const NONE_CHOICE: SelectChoice = { label: 'None', value: '' };

export function ProductOrganizationForm({
  categories,
  product,
  shippingProfiles,
  tags,
  taxClass,
  types,
}: ProductOrganizationFormProps): React.JSX.Element {
  const categoryChoices: readonly SelectChoice[] = buildProductCategoryChoices(
    buildProductCategoryBranches(categories),
  );

  return (
    <ProductForm
      action={updateProductOrganization}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Choose up to 50 categories and up to 50 tags."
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
      <CheckboxGroupField
        choices={categoryChoices}
        defaultValues={product.categoryIds}
        emptyText="This store has no categories yet."
        label="Categories"
        name="categoryIds"
      />
      <ProductTaxClass
        categoryChoices={categoryChoices}
        effectiveTaxClass={product.effectiveTaxClass}
        taxClass={taxClass}
      />
      <CheckboxGroupField
        choices={buildProductTermChoices(tags)}
        defaultValues={product.tagIds}
        emptyText="This store has no tags yet."
        label="Tags"
        name="tagIds"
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
