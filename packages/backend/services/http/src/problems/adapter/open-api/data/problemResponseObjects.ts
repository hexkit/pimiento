import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

const PROBLEM_CONTENT: OpenApi3Dot1ResponseObject['content'] = {
  'application/problem+json': {
    schema: {
      $ref: '#/components/schemas/Problem',
    },
  },
};

export const authenticationRequiredResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `authentication-required`: the `authorization: Bearer` access token is missing, malformed, unknown, expired, revoked, or ended by a password change.',
    headers: {
      'www-authenticate': {
        description: 'Always `Bearer`.',
        schema: {
          type: 'string',
        },
      },
    },
  };

export const badRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON, does not match the schema, or the URL has a query string.',
};

export const userSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: a query parameter is unknown or repeated, `emailLike` has fewer than 3 characters once trimmed, `ids` has an empty entry or more than 50 entries, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
};

export const storeSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: a query parameter is unknown or repeated, `nameLike` has fewer than 3 characters once trimmed, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
};

export const fulfillmentSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `nameLike` has fewer than 3 characters once trimmed, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const geoZoneSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const geoZoneAdditionBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: the body is not JSON or does not match the schema, it has more than 50 geo zones, a country code is not an assigned ISO 3166-1 alpha-2 code, a province code is not an ISO 3166-2 subdivision of its country, or the URL has a query string.',
  };

export const noBodyBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the request has a body, or the URL has a query string.',
};

export const conflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `email-already-used` or `oauth-identity-already-used`: the email or the OpenID identity belongs to another user.',
};

export const currentUserDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      "Code `cannot-delete-current-user`: the identifier is the signed-in admin's own, in any letter case. Nothing is deleted.",
  };

export const contentTooLargeResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description: 'Code `payload-too-large`: the body is larger than 16384 bytes.',
};

export const forbiddenResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `email-not-verified`: the credentials match a user whose email is not verified yet.',
};

export const storeConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-name-already-used`: another store has exactly this name.',
};

export const storeResourceCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted.',
  };

export const storeResourceSearchNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store and gets an empty page.',
  };

export const fulfillmentSetNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `fulfillment-set-not-found`: the store has no fulfillment set with this identifier, or an identifier is not a UUID.',
  };

export const serviceZoneNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it. Code `fulfillment-set-not-found`: the store has no fulfillment set with this identifier, or an identifier is not a UUID. Code `service-zone-not-found`: the fulfillment set has no service zone with this identifier, or the identifier is not a UUID.',
};

export const geoZoneNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it. Code `fulfillment-set-not-found`: the store has no fulfillment set with this identifier, or an identifier is not a UUID. Code `service-zone-not-found`: the fulfillment set has no service zone with this identifier, or the identifier is not a UUID. Code `geo-zone-not-found`: the service zone has no geo zone with this identifier, or the identifier is not a UUID.',
};

export const shippingProfileNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `shipping-profile-not-found`: the store has no shipping profile with this identifier, or an identifier is not a UUID.',
  };

export const stockLocationNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `stock-location-not-found`: the store has no stock location with this identifier, or an identifier is not a UUID.',
};

export const stockLocationInUseConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `stock-location-in-use`: a fulfillment set names the stock location. Nothing is deleted. List the fulfillment sets with `stockLocationIds` to find them.',
  };

export const fulfillmentSetCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `stock-location-not-found`: the store has no stock location with the identifier in the body.',
  };

export const fulfillmentSetUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `fulfillment-set-not-found`: the store has no fulfillment set with this identifier, or an identifier is not a UUID. Code `stock-location-not-found`: the store has no stock location with the identifier in the body.',
  };

export const shippingOptionCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `shipping-profile-not-found`: the store has no shipping profile with this identifier, or an identifier is not a UUID. Code `service-zone-not-found`: the store has no service zone with the identifier in the body. Code `currency-not-found`: no currency has the code of a price.',
  };

export const shippingOptionNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `shipping-option-not-found`: the shipping profile of the store has no shipping option with this identifier, or an identifier is not a UUID.',
  };

export const shippingOptionUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `shipping-option-not-found`: the shipping profile of the store has no shipping option with this identifier, or an identifier is not a UUID. Code `service-zone-not-found`: the store has no service zone with the identifier in the body. Code `currency-not-found`: no currency has the code of a price.',
  };

export const shippingOptionSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const shippingOptionServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the fulfillment service, the fulfillment database, the price service, or the price database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const currencySearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown, or `codes` has an empty entry or more than 50 entries.',
  };

export const currencyNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description: 'Code `currency-not-found`: no currency has this code.',
};

export const currencyCreationConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `currency-code-already-used` or `currency-symbol-already-used`: another currency has the code or the symbol.',
  };

export const currencyUpdateConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `currency-symbol-already-used`: another currency has the symbol.',
  };

export const currencyDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `currency-in-use`: a price or a price region has the currency. Nothing is deleted.',
  };

export const currencyServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the price service, or the price database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const priceRegionBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON or does not match the schema, a country code is repeated or is not an assigned ISO 3166-1 alpha-2 code, or the URL has a query string.',
};

export const priceRegionCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `currency-not-found`: no currency has the code in the body.',
  };

export const priceRegionConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `price-region-country-already-used`: another price region of the store has one of the countries. Nothing changes.',
};

export const priceRegionNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `price-region-not-found`: the store has no price region with this identifier, or the identifier is not a UUID.',
};

export const priceRegionUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `price-region-not-found`: the store has no price region with this identifier, or the identifier is not a UUID. Code `currency-not-found`: no currency has the code in the body.',
  };

export const priceRegionSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const storeCountryListBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `countryCodes` has an entry that is not two upper case letters or more than 50 entries, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const storeCountryListServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the price service, the price database, or the store service is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const priceRegionServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the price service, or the price database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const productBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON or does not match the schema, `originCountry` is not an assigned ISO 3166-1 alpha-2 code, a product option is repeated, or the URL has a query string.',
};

export const productVariantBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: the body is not JSON or does not match the schema, `originCountry` is not an assigned ISO 3166-1 alpha-2 code, a price is not valid, or the URL has a query string.',
  };

export const productOptionBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: the body is not JSON or does not match the schema, a value is repeated, or the URL has a query string.',
  };

export const publishedProductSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: the body is not JSON or does not match the schema, `page` times `pageSize` is above 10000, or the URL has a query string.',
  };

export const publishedProductListBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 5.',
  };

export const publishedProductListServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the store service, the product service, or the product database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const publishedProductNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-not-found`: the store has no published product with this identifier, no store has the other one, or an identifier is not a UUID.',
  };

export const publishedProductVariantListServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the product service, the product database, or the price service is unavailable, or the product service did not answer within 5 seconds. Retry later.',
  };

export const productSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `titleLike` has fewer than 3 characters once trimmed, `ids` has more than 50 identifiers, `statuses` has an unknown status, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productVariantSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productOptionSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `titleLike` has fewer than 3 characters once trimmed, `ids` has more than 50 identifiers, `isExclusive` is neither `true` nor `false`, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productCategorySearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `nameLike` has fewer than 3 characters once trimmed, `name` is empty, `ids`, `parentCategoryIds`, or `productIds` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productTagSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `valueLike` has fewer than 3 characters once trimmed, `value` is empty, `ids` or `productIds` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productValueSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `valueLike` has fewer than 3 characters once trimmed, `ids` has more than 50 identifiers, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const productCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `product-category-not-found`: the store has no product category with an identifier in the body. Code `product-option-not-found`: the store has no product option, or the option no value, with an identifier in the body. Code `product-tag-not-found`: the store has no product tag with an identifier in the body. Code `product-type-not-found`: the store has no product type with the identifier in the body. Code `shipping-profile-not-found`: the store has no shipping profile with the identifier in the body.',
  };

export const productNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-not-found`: the store has no product with this identifier, or an identifier is not a UUID.',
};

export const productUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-not-found`: the store has no product with this identifier, or an identifier is not a UUID. Code `product-category-not-found`: the store has no product category with an identifier in the body. Code `product-option-not-found`: the store has no product option, or the option no value, with an identifier in the body. Code `product-tag-not-found`: the store has no product tag with an identifier in the body. Code `product-type-not-found`: the store has no product type with the identifier in the body. Code `shipping-profile-not-found`: the store has no shipping profile with the identifier in the body.',
};

export const productVariantCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-not-found`: the store has no product with this identifier, or an identifier is not a UUID. Code `product-image-not-found`: the product has no image with an identifier in the body. Code `currency-not-found`: no currency has the code of a price.',
  };

export const productVariantNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-variant-not-found`: the product of the store has no product variant with this identifier, or an identifier is not a UUID.',
  };

export const productVariantUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-variant-not-found`: the product of the store has no product variant with this identifier, or an identifier is not a UUID. Code `product-image-not-found`: the product has no image with an identifier in the body. Code `currency-not-found`: no currency has the code of a price.',
  };

export const productOptionNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-option-not-found`: the store has no product option with this identifier, or an identifier is not a UUID.',
};

export const productOptionUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-option-not-found`: the store has no product option with this identifier, an identifier is not a UUID, or the option has no value with an identifier in the body.',
  };

export const productCategoryCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `product-category-not-found`: the store has no product category with the parent identifier in the body. Code `tax-class-not-found`: the store has no tax class with the identifier in the body.',
  };

export const productCategoryNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-category-not-found`: the store has no product category with this identifier, or an identifier is not a UUID.',
  };

export const productCategoryUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-category-not-found`: the store has no product category with this identifier or with the parent identifier in the body, or an identifier is not a UUID. Code `tax-class-not-found`: the store has no tax class with the identifier in the body.',
  };

export const productTagNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-tag-not-found`: the store has no product tag with this identifier, or an identifier is not a UUID.',
};

export const productTypeNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `product-type-not-found`: the store has no product type with this identifier, or an identifier is not a UUID.',
};

export const productCreationConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-handle-already-used`: another product of the store has the handle.',
  };

export const productUpdateConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `product-handle-already-used`: another product of the store has the handle. Code `product-option-in-use`: a variant of the product uses an option value the product would no longer have. Nothing changes.',
};

export const productVariantConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-variant-code-already-used`: another variant of the store has the SKU, the barcode, the EAN, or the UPC. Code `product-variant-options-already-used`: another variant of the product has the same option values. Nothing changes.',
  };

export const productOptionUpdateConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-option-in-use`: a product offers a value that would be deleted. Nothing changes.',
  };

export const productOptionDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-option-in-use`: a product uses the option. Nothing is deleted.',
  };

export const productCategoryCreationConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-category-handle-already-used`: another product category of the store has the handle.',
  };

export const productCategoryUpdateConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-category-handle-already-used`: another product category of the store has the handle. Code `invalid-product-category-parent`: the parent is the category itself or one of its descendants. Nothing changes.',
  };

export const productCategoryDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `product-category-has-children`: another product category has this one as its parent. Nothing is deleted.',
  };

export const productTagConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `product-tag-value-already-used`: another product tag of the store has the value.',
};

export const productTypeConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `product-type-value-already-used`: another product type of the store has the value.',
};

export const unprocessableProductVariantResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-product-variant-options`: the variant does not have exactly one value of each option of the product, among the values the product offers.',
  };

export const publishedProductSearchServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the product service, the product search index or the store service is unavailable, or one of them did not answer within 5 seconds. Retry later.',
  };

export const productServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the product service, the product database, the fulfillment service when the body names a shipping profile, or the price service when variants are deleted is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const productVariantServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the product service, the product database, the price service, or the price database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const productCategoryChangeServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the product service, the product database, or the tax service when the body names a tax class is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const productClassificationServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the product service, or the product database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const taxNameSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `nameLike` has fewer than 3 characters once trimmed, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const taxClassNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-class-not-found`: the store has no tax class with this identifier, or an identifier is not a UUID.',
};

export const taxClassNameConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `tax-class-name-already-used`: another tax class of the store has the name.',
};

export const taxClassDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `tax-class-in-use`: a tax rule names the tax class. Nothing is deleted.',
  };

export const taxZoneBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON or does not match the schema, no area is included, a country code is not an assigned ISO 3166-1 alpha-2 code, a province code is not an ISO 3166-2 subdivision of its country, the ends of a postal code range are out of order or have different lengths, or the URL has a query string.',
};

export const taxRequirementBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: the body is not JSON or does not match the schema, a name is blank, or the URL has a query string.',
  };

export const taxBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON or does not match the schema, a relation or its conditions are not valid, a tax with the scope `order` has or is named by a relation, or the URL has a query string.',
};

export const taxRuleBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: the body is not JSON or does not match the schema, the formula does not suit the scope of the tax, the brackets are not in ascending order from zero, the validity ends before it starts, a condition is not valid, or the URL has a query string.',
};

export const taxRuleSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has more than 50 values, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const taxZoneNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-zone-not-found`: the store has no tax zone with this identifier, or an identifier is not a UUID.',
};

export const taxRequirementNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-requirement-not-found`: the store has no tax requirement with this identifier, or an identifier is not a UUID.',
  };

export const taxNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-not-found`: the store has no tax with this identifier, or an identifier is not a UUID.',
};

export const taxCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `tax-zone-not-found`: the store has no tax zone with an identifier in the body. Code `tax-not-found`: the store has no tax with an identifier in the body.',
};

export const taxUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-not-found`: the store has no tax with this identifier or with one in the body, or an identifier is not a UUID. Code `tax-zone-not-found`: the store has no tax zone with an identifier in the body.',
};

export const taxRuleNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-rule-not-found`: the tax has no tax rule with this identifier, the store has no such tax, or an identifier is not a UUID.',
};

export const taxRuleCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `store-not-found`: no store has this identifier, the identifier is not a UUID, or the store was deleted. Code `tax-not-found`: the store has no tax with this identifier, or an identifier is not a UUID. Code `tax-class-not-found`, `tax-requirement-not-found`, or `tax-zone-not-found`: the store has none with an identifier in the body.',
  };

export const taxRuleUpdateNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID; only a manager of the store gets it, because an admin is not checked against the store. Code `tax-rule-not-found`: the tax has no tax rule with this identifier, the store has no such tax, or an identifier is not a UUID. Code `tax-class-not-found`, `tax-requirement-not-found`, or `tax-zone-not-found`: the store has none with an identifier in the body.',
};

export const taxZoneDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `tax-zone-in-use`: a tax or a condition names the tax zone. Nothing is deleted.',
  };

export const taxRequirementDeletionConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `tax-requirement-in-use`: a tax rule names the tax requirement. Nothing is deleted.',
  };

export const taxDeletionConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `tax-in-use`: a relation of another tax names the tax. Nothing is deleted.',
};

export const taxRelationCycleConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `tax-relation-cycle`: the relations would make the tax depend on itself.',
  };

export const taxRuleRankConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `tax-rule-rank-already-used`: another tax rule of the tax has the rank.',
};

export const taxZoneContentTooLargeResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `payload-too-large`: the body is larger than 131072 bytes.',
  };

export const taxContentTooLargeResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description: 'Code `payload-too-large`: the body is larger than 65536 bytes.',
};

export const taxServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the tax service, or the tax database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
};

export const storeNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID.',
};

export const userNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `user-not-found`: no user has this identifier, or the identifier is not a UUID.',
};

export const storeManagerNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has this identifier, or the identifier is not a UUID. Code `user-not-found`: no user has this identifier, or the identifier is not a UUID.',
};

export const internalServerErrorResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description: 'Code `internal-error`: an unexpected failure.',
};

export const roleForbiddenResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `forbidden`: the signed-in user does not have the role the operation needs.',
};

export const anyStoreManagementForbiddenResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `forbidden`: the signed-in user is neither an admin nor a manager of any store.',
  };

export const storeManagementForbiddenResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `forbidden`: the signed-in user is neither an admin nor a manager of the store.',
  };

export const serviceUnavailableResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `service-unavailable`: the auth service or its shared record of nonces, attempt counts, signing key refreshes, or access tokens is unavailable, or the auth service did not answer in time. Retry later.',
};

export const storeServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, or the store database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const fulfillmentServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the fulfillment service, the fulfillment database, or, when shipping options are deleted, the price service is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const storeManagerServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the store database, or the user directory the store service checks users with is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
  };

export const tooManyRequestsResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description: 'Code `too-many-attempts`: an attempt limit was reached.',
  headers: {
    'retry-after': {
      description: 'Whole seconds until the attempt window ends.',
      schema: {
        type: 'integer',
      },
    },
  },
};

export const unauthorizedResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `authentication-failed` or `invalid-id-token`: the credentials or the ID token were refused.',
};

export const unprocessableContentResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-user`: the email, the password, or the ID token email breaks a user rule.',
};

export const unprocessableStoreResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-store`: the name is empty, longer than 128 code points, has a control character, or starts or ends with white space.',
};

export const unprocessablePasswordResetResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-password-reset-token`: the token is unknown, used, replaced by a newer one, or more than 1 hour old. Code `invalid-user`: the new password breaks the password rule, and the token stays usable.',
  };

export const unprocessableVerificationTokenResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-verification-token`: the token is unknown, used, replaced by a newer one, or more than 24 hours old.',
  };

export const unsupportedMediaTypeResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `unsupported-media-type`: the body is not `application/json`.',
};

export const cartCreationConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `cart-already-open`: the user has an open cart in the store. Read it with `GET /v1/carts?storeIds=<id>&isCompleted=false`. Code `country-not-served`: no price region of the store has the country.',
};

export const cartCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `store-not-found`: no store has the identifier in the body, or the identifier is not a UUID.',
};

export const cartUpdateConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `cart-already-completed`: the cart is completed, and a completed cart never changes. Code `cart-changed`: the cart changed while the request was handled. Read it again, and then retry. Code `cart-country-mismatch`: the shipping address is not in the country of the cart. Code `country-not-served`: no price region of the store has the country.',
};

export const cartNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `cart-not-found`: the user has no cart with this identifier, or the identifier is not a UUID. A cart of another user answers the same.',
};

export const cartCompletedConflictResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `cart-already-completed`: the cart is completed, and a completed cart never changes.',
};

export const cartItemCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `cart-not-found`: the user has no cart with this identifier, or the identifier is not a UUID. A cart of another user answers the same. Code `product-variant-not-found`: the store has no product variant with the identifier in the body, or does not publish its product.',
  };

export const cartItemCreationConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `cart-already-completed`: the cart is completed, and a completed cart never changes. Code `cart-country-changed`: the cart is not for the country in the body. Code `cart-limit-reached`: the cart would have more than 100 items, or more than 999 units of one. Code `country-not-served`: no price region of the store has the country of the cart, so the cart has no currency. Code `product-variant-not-priced`: the product variant has no price in the currency of the cart. Code `product-variant-not-shippable`: the product has no shipping profile, so nothing can send it.',
  };

export const cartItemNotFoundResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `cart-not-found`: the user has no cart with this identifier, or the identifier is not a UUID. A cart of another user answers the same. Code `cart-item-not-found`: the cart has no item with this identifier, or the identifier is not a UUID.',
};

export const cartShippingMethodCreationNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `cart-not-found`: the user has no cart with this identifier, or the identifier is not a UUID. A cart of another user answers the same. Code `shipping-option-not-found`: the store has no shipping option with the identifier in the body.',
  };

export const cartShippingMethodCreationConflictResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `cart-already-completed`: the cart is completed, and a completed cart never changes. Code `country-not-served`: no price region of the store has the country of the cart, so the cart has no currency. Code `shipping-option-not-available`: the shipping option sends no item of the cart, does not reach its shipping address, or has no price in its currency.',
  };

export const cartShippingMethodNotFoundResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `cart-not-found`: the user has no cart with this identifier, or the identifier is not a UUID. A cart of another user answers the same. Code `cart-shipping-method-not-found`: the cart has no shipping method with this identifier, or the identifier is not a UUID.',
  };

export const cartSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject = {
  content: PROBLEM_CONTENT,
  description:
    'Code `invalid-request`: a query parameter is unknown or repeated, `ids` or `storeIds` has an empty entry or more than 50 entries, `isCompleted` is not `true` or `false`, `page` is not a natural number, or `pageSize` is not a natural number up to 10.',
};

export const cartShippingOptionSearchBadRequestResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `invalid-request`: a query parameter is unknown or repeated, `ids` has an empty entry or more than 50 entries, `page` is not a natural number, or `pageSize` is not a natural number up to 50.',
  };

export const cartServiceUnavailableResponseObject: OpenApi3Dot1ResponseObject =
  {
    content: PROBLEM_CONTENT,
    description:
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the cart service, the cart database, or a service the cart service asks, which are the store, product, price, and fulfillment services, is unavailable, or did not answer in time. Retry later.',
  };
