import {
  type Currency,
  type Product,
  type ProductImage,
  type ProductOption,
  type ProductOptionSelection,
  type ProductOptionValue,
  type ProductVariant,
} from '@pimiento/backend-http';

import { CheckboxGroupField } from '../../common/components/CheckboxGroupField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { PriceFields } from '../../prices/components/PriceFields.tsx';
import { createProductVariant } from '../actions/createProductVariant.ts';
import { updateProductVariant } from '../actions/updateProductVariant.ts';
import {
  MAXIMUM_PRODUCT_TITLE_LENGTH,
  MAXIMUM_PRODUCT_VARIANT_CODE_LENGTH,
  MAXIMUM_URL_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { ProductAttributeFields } from './ProductAttributeFields.tsx';
import { ProductForm } from './ProductForm.tsx';

interface ProductVariantFormProps {
  currencies: readonly Currency[];
  product: Product;
  productOptions: readonly ProductOption[];
  variant?: ProductVariant;
}

interface CodeField {
  label: string;
  name: 'barcode' | 'ean' | 'sku' | 'upc';
}

const CODE_FIELDS: readonly CodeField[] = [
  { label: 'SKU', name: 'sku' },
  { label: 'Barcode', name: 'barcode' },
  { label: 'EAN', name: 'ean' },
  { label: 'UPC', name: 'upc' },
];

const NO_VALUE_CHOICE: SelectChoice = { label: 'Choose a value', value: '' };

function listOfferedValues(
  option: ProductOption,
  product: Product,
): ProductOptionValue[] {
  const offeredValueIds: readonly string[] =
    product.options.find(
      ({ optionId }: ProductOptionSelection): boolean => optionId === option.id,
    )?.valueIds ?? [];

  return option.values.filter(({ id }: ProductOptionValue): boolean =>
    offeredValueIds.includes(id),
  );
}

export function ProductVariantForm({
  currencies,
  product,
  productOptions,
  variant,
}: ProductVariantFormProps): React.JSX.Element {
  const isCreation: boolean = variant === undefined;

  return (
    <ProductForm
      action={isCreation ? createProductVariant : updateProductVariant}
      hiddenFields={{
        productId: product.id,
        ...(variant === undefined ? {} : { productVariantId: variant.id }),
        storeId: product.storeId,
      }}
      invalidRequestMessage="Use a title of 1 to 255 characters, codes of up to 128, a whole number as the rank, measures of zero or more, and amounts such as 10.50 with up to 8 decimals."
      isCreation={isCreation}
      submitLabel={isCreation ? 'Create variant' : 'Save variant'}
    >
      <TextField
        autoComplete="off"
        defaultValue={variant?.title ?? ''}
        hint="1 to 255 characters, such as Small, red."
        label="Variant title"
        maxLength={MAXIMUM_PRODUCT_TITLE_LENGTH}
        name="title"
        type="text"
      />
      {productOptions.map((option: ProductOption): React.JSX.Element => (
        <SelectField
          choices={[
            NO_VALUE_CHOICE,
            ...listOfferedValues(option, product).map(
              ({ id, value }: ProductOptionValue): SelectChoice => ({
                label: value,
                value: id,
              }),
            ),
          ]}
          defaultValue={
            option.values.find(({ id }: ProductOptionValue): boolean =>
              (variant?.optionValueIds ?? []).includes(id),
            )?.id ?? ''
          }
          key={option.id}
          label={option.title}
          name="optionValueIds"
        />
      ))}
      <PriceFields
        currencies={currencies}
        isPriceRequired={false}
        prices={variant?.priceSet.prices ?? []}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {CODE_FIELDS.map(({ label, name }: CodeField): React.JSX.Element => (
          <TextField
            autoComplete="off"
            defaultValue={variant?.[name] ?? ''}
            isRequired={false}
            key={name}
            label={label}
            maxLength={MAXIMUM_PRODUCT_VARIANT_CODE_LENGTH}
            name={name}
            type="text"
          />
        ))}
      </div>
      <TextField
        autoComplete="off"
        defaultValue={String(variant?.rank ?? 0)}
        hint="Variants with a lower rank come first."
        label="Rank"
        min={0}
        name="rank"
        step={1}
        type="number"
      />
      <CheckboxGroupField
        choices={product.images.map(
          ({ id, url }: ProductImage, index: number): SelectChoice => ({
            label: `${String(index + 1)}. ${url}`,
            value: id,
          }),
        )}
        defaultValues={variant?.imageIds ?? []}
        emptyText="This product has no images yet."
        label="Images"
        name="imageIds"
      />
      <TextField
        autoComplete="off"
        defaultValue={variant?.thumbnail ?? ''}
        isRequired={false}
        label="Thumbnail URL"
        maxLength={MAXIMUM_URL_LENGTH}
        name="thumbnail"
        type="url"
      />
      <ProductAttributeFields attributes={variant} />
    </ProductForm>
  );
}
