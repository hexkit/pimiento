import { STATUS_CODES } from 'node:http';

import { type Problem, type ProblemCode } from '@pimiento/backend-http';
import { type Context } from 'hono';
import { type ContentfulStatusCode } from 'hono/utils/http-status';

const PROBLEM_CONTENT_TYPE: string = 'application/problem+json';
const PROBLEM_TYPE: Problem['type'] = 'about:blank';

const PROBLEM_STATUS_BY_CODE: Readonly<
  Record<ProblemCode, ContentfulStatusCode>
> = {
  'authentication-failed': 401,
  'authentication-required': 401,
  'cannot-delete-current-user': 409,
  'cart-already-completed': 409,
  'cart-already-open': 409,
  'cart-changed': 409,
  'cart-country-changed': 409,
  'cart-country-mismatch': 409,
  'cart-item-not-found': 404,
  'cart-limit-reached': 409,
  'cart-not-found': 404,
  'cart-shipping-method-not-found': 404,
  'country-not-served': 409,
  'currency-code-already-used': 409,
  'currency-in-use': 409,
  'currency-not-found': 404,
  'currency-symbol-already-used': 409,
  'email-already-used': 409,
  'email-not-verified': 403,
  forbidden: 403,
  'fulfillment-set-not-found': 404,
  'geo-zone-not-found': 404,
  'internal-error': 500,
  'invalid-id-token': 401,
  'invalid-password-reset-token': 422,
  'invalid-product-category-parent': 409,
  'invalid-product-variant-options': 422,
  'invalid-request': 400,
  'invalid-store': 422,
  'invalid-user': 422,
  'invalid-verification-token': 422,
  'method-not-allowed': 405,
  'not-found': 404,
  'oauth-identity-already-used': 409,
  'payload-too-large': 413,
  'price-region-country-already-used': 409,
  'price-region-not-found': 404,
  'product-category-handle-already-used': 409,
  'product-category-has-children': 409,
  'product-category-not-found': 404,
  'product-handle-already-used': 409,
  'product-image-not-found': 404,
  'product-not-found': 404,
  'product-option-in-use': 409,
  'product-option-not-found': 404,
  'product-tag-not-found': 404,
  'product-tag-value-already-used': 409,
  'product-type-not-found': 404,
  'product-type-value-already-used': 409,
  'product-variant-code-already-used': 409,
  'product-variant-not-found': 404,
  'product-variant-not-priced': 409,
  'product-variant-not-shippable': 409,
  'product-variant-options-already-used': 409,
  'service-unavailable': 503,
  'service-zone-not-found': 404,
  'shipping-option-not-available': 409,
  'shipping-option-not-found': 404,
  'shipping-profile-not-found': 404,
  'stock-location-in-use': 409,
  'stock-location-not-found': 404,
  'store-name-already-used': 409,
  'store-not-found': 404,
  'tax-class-in-use': 409,
  'tax-class-name-already-used': 409,
  'tax-class-not-found': 404,
  'tax-in-use': 409,
  'tax-not-found': 404,
  'tax-relation-cycle': 409,
  'tax-requirement-in-use': 409,
  'tax-requirement-not-found': 404,
  'tax-rule-not-found': 404,
  'tax-rule-rank-already-used': 409,
  'tax-zone-in-use': 409,
  'tax-zone-not-found': 404,
  'too-many-attempts': 429,
  'unsupported-media-type': 415,
  'user-not-found': 404,
};

export function buildProblemResponse(
  context: Context,
  code: ProblemCode,
  headers: Readonly<Record<string, string>> = {},
): Response {
  const status: ContentfulStatusCode = PROBLEM_STATUS_BY_CODE[code];
  const problem: Problem = {
    code,
    status,
    title: STATUS_CODES[status] ?? '',
    type: PROBLEM_TYPE,
  };

  return context.body(JSON.stringify(problem), status, {
    ...headers,
    'content-type': PROBLEM_CONTENT_TYPE,
  });
}
