import { type ProblemCode } from '@pimiento/backend-http';

const IS_PROBLEM_CODE: Readonly<Record<ProblemCode, true>> = {
  'authentication-failed': true,
  'authentication-required': true,
  'cannot-delete-current-user': true,
  'cart-already-completed': true,
  'cart-already-open': true,
  'cart-changed': true,
  'cart-country-changed': true,
  'cart-country-mismatch': true,
  'cart-item-not-found': true,
  'cart-limit-reached': true,
  'cart-not-found': true,
  'cart-shipping-method-not-found': true,
  'country-not-served': true,
  'currency-code-already-used': true,
  'currency-in-use': true,
  'currency-not-found': true,
  'currency-symbol-already-used': true,
  'email-already-used': true,
  'email-not-verified': true,
  forbidden: true,
  'fulfillment-set-not-found': true,
  'geo-zone-not-found': true,
  'internal-error': true,
  'invalid-id-token': true,
  'invalid-password-reset-token': true,
  'invalid-product-category-parent': true,
  'invalid-product-variant-options': true,
  'invalid-request': true,
  'invalid-store': true,
  'invalid-user': true,
  'invalid-verification-token': true,
  'method-not-allowed': true,
  'not-found': true,
  'oauth-identity-already-used': true,
  'payload-too-large': true,
  'price-region-country-already-used': true,
  'price-region-not-found': true,
  'product-category-handle-already-used': true,
  'product-category-has-children': true,
  'product-category-not-found': true,
  'product-handle-already-used': true,
  'product-image-not-found': true,
  'product-not-found': true,
  'product-option-in-use': true,
  'product-option-not-found': true,
  'product-tag-not-found': true,
  'product-tag-value-already-used': true,
  'product-type-not-found': true,
  'product-type-value-already-used': true,
  'product-variant-code-already-used': true,
  'product-variant-not-found': true,
  'product-variant-not-priced': true,
  'product-variant-not-shippable': true,
  'product-variant-options-already-used': true,
  'service-unavailable': true,
  'service-zone-not-found': true,
  'shipping-option-not-available': true,
  'shipping-option-not-found': true,
  'shipping-profile-not-found': true,
  'stock-location-in-use': true,
  'stock-location-not-found': true,
  'store-name-already-used': true,
  'store-not-found': true,
  'tax-class-in-use': true,
  'tax-class-name-already-used': true,
  'tax-class-not-found': true,
  'tax-in-use': true,
  'tax-not-found': true,
  'tax-relation-cycle': true,
  'tax-requirement-in-use': true,
  'tax-requirement-not-found': true,
  'tax-rule-not-found': true,
  'tax-rule-rank-already-used': true,
  'tax-zone-in-use': true,
  'tax-zone-not-found': true,
  'too-many-attempts': true,
  'unsupported-media-type': true,
  'user-not-found': true,
};

const PROBLEM_CODES: ReadonlySet<string> = new Set<string>(
  Object.keys(IS_PROBLEM_CODE),
);

const FALLBACK_PROBLEM_CODE: ProblemCode = 'internal-error';

export function readProblemCode(body: unknown): ProblemCode {
  if (typeof body !== 'object' || body === null || !('code' in body)) {
    return FALLBACK_PROBLEM_CODE;
  }

  const { code }: { code: unknown } = body;

  return typeof code === 'string' && PROBLEM_CODES.has(code)
    ? (code as ProblemCode)
    : FALLBACK_PROBLEM_CODE;
}
