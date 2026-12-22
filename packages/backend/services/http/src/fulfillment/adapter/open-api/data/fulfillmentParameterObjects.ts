import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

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
      'Only fulfillment sets whose name contains this text, ignoring case. At least 3 characters once trimmed.',
    in: 'query',
    name: 'nameLike',
    required: true,
    schema: {
      maxLength: MAXIMUM_NAME_LIKE_LENGTH,
      minLength: MINIMUM_NAME_LIKE_LENGTH,
      type: 'string',
    },
  };

export const serviceZoneNameLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only service zones whose name contains this text, ignoring case. At least 3 characters once trimmed.',
  in: 'query',
  name: 'nameLike',
  required: true,
  schema: {
    maxLength: MAXIMUM_NAME_LIKE_LENGTH,
    minLength: MINIMUM_NAME_LIKE_LENGTH,
    type: 'string',
  },
};
