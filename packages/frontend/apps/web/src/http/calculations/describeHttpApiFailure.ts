import { type HttpApiFailureCode } from '../models/HttpApiResult.ts';

const GENERIC_FAILURE_MESSAGE: string =
  'Something went wrong on our side. Please try again in a moment.';

const FAILURE_MESSAGES: Readonly<Record<HttpApiFailureCode, string>> = {
  'authentication-failed': 'That email and password do not match.',
  'authentication-required': 'Your session has ended. Please sign in again.',
  'cannot-delete-current-user': GENERIC_FAILURE_MESSAGE,
  'cart-already-completed': 'That cart is already completed.',
  'cart-already-open': 'You already have an open cart in that store.',
  'cart-changed':
    'Your cart changed in the meantime. Please check it and try again.',
  'cart-country-changed':
    'The country of your cart changed in the meantime. Please check it and try again.',
  'cart-country-mismatch':
    'The shipping address must be in the country of the cart.',
  'cart-item-not-found': 'We could not find that item in your cart.',
  'cart-limit-reached':
    'A cart holds at most 100 products, and 999 units of each.',
  'cart-not-found': 'We could not find that cart.',
  'cart-shipping-method-not-found':
    'We could not find that shipping method in your cart.',
  'country-not-served': 'The store does not sell in that country.',
  'currency-code-already-used': 'A currency with that code already exists.',
  'currency-in-use':
    'Some prices or price regions use that currency, so it cannot be deleted.',
  'currency-not-found': 'We could not find that currency.',
  'currency-symbol-already-used': 'A currency with that symbol already exists.',
  'email-already-used': 'An account with that email already exists.',
  'email-not-verified':
    'Please confirm your email first. We can send you a new link.',
  forbidden: GENERIC_FAILURE_MESSAGE,
  'fulfillment-set-not-found': 'We could not find that fulfillment set.',
  'geo-zone-not-found': 'We could not find that geo zone.',
  'internal-error': GENERIC_FAILURE_MESSAGE,
  'invalid-id-token': 'We could not verify that sign-in. Please try again.',
  'invalid-password-reset-token':
    'This reset link is invalid or has expired. Request a new one below.',
  'invalid-product-category-parent':
    'A category cannot be under itself or under one of its own subcategories.',
  'invalid-product-variant-options':
    'Choose exactly one value of each option of the product.',
  'invalid-request': 'Please check the form and try again.',
  'invalid-store':
    'Use a store name of 1 to 128 characters, with no spaces at the start or end.',
  'invalid-user':
    'Use a valid email address and a password of 8 to 128 characters.',
  'invalid-verification-token':
    'This confirmation link is invalid or has expired. Request a new one below.',
  'method-not-allowed': GENERIC_FAILURE_MESSAGE,
  'not-found': GENERIC_FAILURE_MESSAGE,
  'oauth-identity-already-used':
    'That account is already linked to another Pimiento account.',
  'payload-too-large': 'Please check the form and try again.',
  'price-region-country-already-used':
    'Another price region already has one of those countries.',
  'price-region-not-found': 'We could not find that price region.',
  'product-category-handle-already-used':
    'Another category already has that handle.',
  'product-category-has-children':
    'That category has subcategories. Move or delete them first.',
  'product-category-not-found': 'We could not find that category.',
  'product-handle-already-used': 'Another product already has that handle.',
  'product-image-not-found': 'We could not find that product image.',
  'product-not-found': 'We could not find that product.',
  'product-option-in-use':
    'A product or variant still uses that option or one of its values.',
  'product-option-not-found': 'We could not find that option.',
  'product-tag-not-found': 'We could not find that tag.',
  'product-tag-value-already-used': 'A tag with that name already exists.',
  'product-type-not-found': 'We could not find that type.',
  'product-type-value-already-used': 'A type with that name already exists.',
  'product-variant-code-already-used':
    'Another variant already has that SKU, barcode, EAN or UPC.',
  'product-variant-not-found': 'We could not find that variant.',
  'product-variant-not-priced':
    'That product has no price in the currency of your cart.',
  'product-variant-not-shippable': 'That product cannot be shipped yet.',
  'product-variant-options-already-used':
    'Another variant already has that combination of option values.',
  'service-unavailable':
    'We are having trouble right now. Please try again in a few minutes.',
  'service-zone-not-found': 'We could not find that service zone.',
  'shipping-option-not-available':
    'That shipping option is not available for your cart.',
  'shipping-option-not-found': 'We could not find that shipping option.',
  'shipping-profile-not-found': 'We could not find that shipping profile.',
  'stock-location-in-use': 'Fulfillment sets still use that stock location.',
  'stock-location-not-found': 'We could not find that stock location.',
  'store-name-already-used': 'A store with that name already exists.',
  'store-not-found': 'We could not find that store.',
  'tax-class-in-use':
    'A tax rule uses that tax class, so it cannot be deleted.',
  'tax-class-name-already-used': 'A tax class with that name already exists.',
  'tax-class-not-found': 'We could not find that tax class.',
  'tax-in-use': 'A relation of another tax still uses that tax.',
  'tax-not-found': 'We could not find that tax.',
  'tax-relation-cycle': 'A tax cannot depend on itself through its relations.',
  'tax-requirement-in-use': 'A tax rule still uses that tax requirement.',
  'tax-requirement-not-found': 'We could not find that tax requirement.',
  'tax-rule-not-found': 'We could not find that tax rule.',
  'tax-rule-rank-already-used':
    'Another tax rule of the tax already has that rank.',
  'tax-zone-in-use': 'A tax or a condition still uses that tax zone.',
  'tax-zone-not-found': 'We could not find that tax zone.',
  'too-many-attempts':
    'Too many attempts. Please wait a few minutes and try again.',
  unreachable:
    'We could not reach Pimiento. Check your connection and try again.',
  'unsupported-media-type': GENERIC_FAILURE_MESSAGE,
  'user-not-found': 'We could not find that user.',
};

export function describeHttpApiFailure(code: HttpApiFailureCode): string {
  return FAILURE_MESSAGES[code];
}
