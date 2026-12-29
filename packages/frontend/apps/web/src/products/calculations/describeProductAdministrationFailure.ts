import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';

const PRODUCT_ADMINISTRATION_MESSAGES: Readonly<
  Partial<Record<HttpApiFailureCode, string>>
> = {
  'currency-not-found': 'One of those currencies no longer exists.',
  forbidden: 'Only admins and managers of this store can manage its products.',
  'invalid-product-variant-options':
    'Choose exactly one value of each option of the product. Reload the page if its options changed.',
  'product-category-handle-already-used':
    'Another category of this store already has that handle.',
  'product-category-has-children':
    'That category has subcategories. Move them under another category or delete them first.',
  'product-category-not-found': 'That category no longer exists.',
  'product-handle-already-used':
    'Another product of this store already has that handle.',
  'product-image-not-found': 'The product no longer has one of those images.',
  'product-not-found': 'That product no longer exists.',
  'product-option-in-use':
    'A product or a variant still uses that option, or a value you are removing. Change those products and variants first.',
  'product-option-not-found':
    'One of those options or values no longer exists. Reload the page and try again.',
  'product-tag-not-found': 'That tag no longer exists.',
  'product-tag-value-already-used': 'This store already has that tag.',
  'product-type-not-found': 'That type no longer exists.',
  'product-type-value-already-used': 'This store already has that type.',
  'product-variant-code-already-used':
    'Another variant of this store already has that SKU, barcode, EAN or UPC.',
  'product-variant-not-found': 'That variant no longer exists.',
  'product-variant-options-already-used':
    'Another variant already has that combination of option values. A product without options can have only one variant.',
  'shipping-profile-not-found': 'That shipping profile no longer exists.',
  'store-not-found': 'That store no longer exists.',
  'tax-class-not-found':
    'That tax class no longer exists. Choose another tax class.',
};

export function describeProductAdministrationFailure(
  code: HttpApiFailureCode,
): string {
  return PRODUCT_ADMINISTRATION_MESSAGES[code] ?? describeHttpApiFailure(code);
}
