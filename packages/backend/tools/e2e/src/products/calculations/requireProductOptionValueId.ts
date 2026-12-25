import { type ProductOptionValue } from '@pimiento/backend-http';

export function requireProductOptionValueId(
  values: readonly ProductOptionValue[],
  value: string,
): string {
  const productOptionValue: ProductOptionValue | undefined = values.find(
    (candidate: ProductOptionValue): boolean => candidate.value === value,
  );

  if (productOptionValue === undefined) {
    throw new Error(`The product option has no value "${value}"`);
  }

  return productOptionValue.id;
}
