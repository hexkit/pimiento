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
      'Code `service-unavailable`: the auth service, its shared record of access tokens, the store service, the fulfillment service, or the fulfillment database is unavailable, or one of those services did not answer within 5 seconds. Retry later.',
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
