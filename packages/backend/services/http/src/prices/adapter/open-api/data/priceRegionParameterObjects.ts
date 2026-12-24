import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_IDS: number = 50;

export const priceRegionIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The price region identifier. One that the store has no price region with, or that is not a UUID, answers 404 `price-region-not-found`.',
  in: 'path',
  name: 'priceRegionId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const priceRegionIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only price regions with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no price region.`,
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
