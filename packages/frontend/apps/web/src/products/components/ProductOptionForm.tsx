import { type ProductOption } from '@pimiento/backend-http';

import { TextField } from '../../common/components/TextField.tsx';
import { createProductOption } from '../actions/createProductOption.ts';
import { updateProductOption } from '../actions/updateProductOption.ts';
import { MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH } from '../models/productAdministrationLimits.ts';
import { ProductForm } from './ProductForm.tsx';
import { ProductOptionValuesField } from './ProductOptionValuesField.tsx';

interface ProductOptionFormProps {
  productOption?: ProductOption;
  storeId: string;
}

export function ProductOptionForm({
  productOption,
  storeId,
}: ProductOptionFormProps): React.JSX.Element {
  const isCreation: boolean = productOption === undefined;

  return (
    <ProductForm
      action={isCreation ? createProductOption : updateProductOption}
      hiddenFields={{
        ...(productOption === undefined
          ? {}
          : { productOptionId: productOption.id }),
        storeId,
      }}
      invalidRequestMessage="Use a title and different values, each of 1 to 128 characters."
      isCreation={isCreation}
      submitLabel={isCreation ? 'Create option' : 'Save option'}
    >
      <TextField
        autoComplete="off"
        defaultValue={productOption?.title ?? ''}
        hint="1 to 128 characters, such as Size."
        label="Option title"
        maxLength={MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH}
        name="title"
        type="text"
      />
      <ProductOptionValuesField
        {...(isCreation ? {} : { idName: 'valueIds' })}
        name="values"
        values={productOption?.values ?? []}
      />
    </ProductForm>
  );
}
