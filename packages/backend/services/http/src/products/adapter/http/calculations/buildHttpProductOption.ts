import {
  type ProductOption as HttpProductOption,
  type ProductOptionValue as HttpProductOptionValue,
} from '@pimiento/backend-http';
import {
  type ProductOption,
  type ProductOptionValue,
} from '@pimiento/backend-product-grpc';

export function buildHttpProductOption(
  productOption: ProductOption | undefined,
): HttpProductOption {
  if (productOption === undefined) {
    throw new Error(
      'The product option service answered without a product option',
    );
  }

  return {
    id: productOption.id,
    isExclusive: productOption.isExclusive,
    storeId: productOption.storeId,
    title: productOption.title,
    values: productOption.values.map(
      (optionValue: ProductOptionValue): HttpProductOptionValue => ({
        id: optionValue.id,
        value: optionValue.value,
      }),
    ),
  };
}
