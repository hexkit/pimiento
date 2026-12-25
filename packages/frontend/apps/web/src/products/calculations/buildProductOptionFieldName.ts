type ProductOptionField = 'optionId' | 'title' | 'valueIds' | 'values';

export function buildProductOptionFieldName(
  optionKey: number | string,
  field: ProductOptionField,
): string {
  return `options.${String(optionKey)}.${field}`;
}
