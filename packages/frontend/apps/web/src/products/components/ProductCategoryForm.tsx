import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';

import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { TextAreaField } from '../../common/components/TextAreaField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { createProductCategory } from '../actions/createProductCategory.ts';
import { updateProductCategory } from '../actions/updateProductCategory.ts';
import {
  MAXIMUM_PRODUCT_CATEGORY_DESCRIPTION_LENGTH,
  MAXIMUM_PRODUCT_CATEGORY_NAME_LENGTH,
  MAXIMUM_PRODUCT_HANDLE_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { ProductCategoryTaxClassField } from './ProductCategoryTaxClassField.tsx';
import { ProductForm } from './ProductForm.tsx';

interface ProductCategoryFormProps {
  parentChoices: readonly SelectChoice[];
  productCategory?: ProductCategory;
  storeId: string;
  taxClasses: readonly TaxClass[];
}

const NO_PARENT_CHOICE: SelectChoice = {
  label: 'None, a top category',
  value: '',
};

export function ProductCategoryForm({
  parentChoices,
  productCategory,
  storeId,
  taxClasses,
}: ProductCategoryFormProps): React.JSX.Element {
  const isCreation: boolean = productCategory === undefined;

  return (
    <ProductForm
      action={isCreation ? createProductCategory : updateProductCategory}
      hiddenFields={{
        ...(productCategory === undefined
          ? {}
          : { productCategoryId: productCategory.id }),
        storeId,
      }}
      invalidRequestMessage="Use a name of 1 to 128 characters, a handle of lowercase letters and digits in words joined by hyphens, and a whole number as the rank."
      isCreation={isCreation}
      submitLabel={isCreation ? 'Create category' : 'Save category'}
    >
      <TextField
        autoComplete="off"
        defaultValue={productCategory?.name ?? ''}
        hint="1 to 128 characters, such as Sweaters."
        label="Category name"
        maxLength={MAXIMUM_PRODUCT_CATEGORY_NAME_LENGTH}
        name="name"
        type="text"
      />
      <TextField
        autoComplete="off"
        defaultValue={productCategory?.handle ?? ''}
        hint={
          isCreation
            ? 'Optional, such as wool-sweaters. Built from the name when it is empty.'
            : 'Lowercase letters and digits, in words joined by hyphens. Unique in the store.'
        }
        isRequired={!isCreation}
        label="Handle"
        maxLength={MAXIMUM_PRODUCT_HANDLE_LENGTH}
        name="handle"
        type="text"
      />
      <TextAreaField
        defaultValue={productCategory?.description ?? ''}
        hint="Optional. Up to 2000 characters."
        label="Description"
        maxLength={MAXIMUM_PRODUCT_CATEGORY_DESCRIPTION_LENGTH}
        name="description"
      />
      <SelectField
        choices={[NO_PARENT_CHOICE, ...parentChoices]}
        defaultValue={productCategory?.parentCategoryId ?? ''}
        isRequired={false}
        label="Parent category"
        name="parentCategoryId"
      />
      <ProductCategoryTaxClassField
        productCategory={productCategory}
        storeId={storeId}
        taxClasses={taxClasses}
      />
      <TextField
        autoComplete="off"
        defaultValue={String(productCategory?.rank ?? 0)}
        hint="Categories with a lower rank come first."
        label="Rank"
        min={0}
        name="rank"
        step={1}
        type="number"
      />
      <CheckboxField
        isCheckedByDefault={productCategory?.isActive ?? false}
        label="Active"
        name="isActive"
      />
      <CheckboxField
        isCheckedByDefault={productCategory?.isInternal ?? false}
        label="Internal, only administrators see it"
        name="isInternal"
      />
    </ProductForm>
  );
}
