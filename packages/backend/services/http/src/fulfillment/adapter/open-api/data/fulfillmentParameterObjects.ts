import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_IDS: number = 50;
const MAXIMUM_NAME_LIKE_LENGTH: number = 128;
const MINIMUM_NAME_LIKE_LENGTH: number = 3;

export const fulfillmentSetIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The fulfillment set identifier. One that the store has no fulfillment set with, or that is not a UUID, answers 404 `fulfillment-set-not-found`.',
  in: 'path',
  name: 'fulfillmentSetId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const serviceZoneIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The service zone identifier. One that the fulfillment set has no service zone with, or that is not a UUID, answers 404 `service-zone-not-found`.',
  in: 'path',
  name: 'serviceZoneId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const geoZoneIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The geo zone identifier. One that the service zone has no geo zone with, or that is not a UUID, answers 404 `geo-zone-not-found`.',
  in: 'path',
  name: 'geoZoneId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const fulfillmentSetNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only fulfillment sets whose name contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every fulfillment set of the store.',
    in: 'query',
    name: 'nameLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_NAME_LIKE_LENGTH,
      minLength: MINIMUM_NAME_LIKE_LENGTH,
      type: 'string',
    },
  };

export const serviceZoneNameLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only service zones whose name contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every service zone of the fulfillment set.',
  in: 'query',
  name: 'nameLike',
  required: false,
  schema: {
    maxLength: MAXIMUM_NAME_LIKE_LENGTH,
    minLength: MINIMUM_NAME_LIKE_LENGTH,
    type: 'string',
  },
};

export const fulfillmentSetIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only fulfillment sets with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no fulfillment set.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const serviceZoneIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only service zones with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no service zone.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const shippingProfileIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The shipping profile identifier. One that the store has no shipping profile with, or that is not a UUID, answers 404 `shipping-profile-not-found`.',
  in: 'path',
  name: 'shippingProfileId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const shippingProfileNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only shipping profiles whose name contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every shipping profile of the store.',
    in: 'query',
    name: 'nameLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_NAME_LIKE_LENGTH,
      minLength: MINIMUM_NAME_LIKE_LENGTH,
      type: 'string',
    },
  };

export const shippingProfileIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only shipping profiles with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no shipping profile.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const shippingOptionIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The shipping option identifier. One that the shipping profile has no shipping option with, or that is not a UUID, answers 404 `shipping-option-not-found`.',
  in: 'path',
  name: 'shippingOptionId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const shippingOptionIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only shipping options with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no shipping option.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const stockLocationIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The stock location identifier. One that the store has no stock location with, or that is not a UUID, answers 404 `stock-location-not-found`.',
  in: 'path',
  name: 'stockLocationId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const stockLocationNameLikeParameterObject: OpenApi3Dot1ParameterObject =
  {
    description:
      'Only stock locations whose name contains this text, ignoring case. At least 3 characters once trimmed. Leave it out to list every stock location of the store.',
    in: 'query',
    name: 'nameLike',
    required: false,
    schema: {
      maxLength: MAXIMUM_NAME_LIKE_LENGTH,
      minLength: MINIMUM_NAME_LIKE_LENGTH,
      type: 'string',
    },
  };

export const stockLocationIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only stock locations with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no stock location.`,
  explode: true,
  in: 'query',
  name: 'ids',
  required: false,
  schema: buildOneOrManyQuerySchema(
    {
      minLength: 1,
      type: 'string',
    },
    MAXIMUM_IDS,
  ),
  style: 'form',
};

export const fulfillmentSetStockLocationIdsParameterObject: OpenApi3Dot1ParameterObject =
  {
    description: `Only fulfillment sets with one of these stock locations, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?stockLocationIds=a&stockLocationIds=b\`. An identifier that is not a UUID matches no fulfillment set.`,
    explode: true,
    in: 'query',
    name: 'stockLocationIds',
    required: false,
    schema: buildOneOrManyQuerySchema(
      {
        minLength: 1,
        type: 'string',
      },
      MAXIMUM_IDS,
    ),
    style: 'form',
  };
