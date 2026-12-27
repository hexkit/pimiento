import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_IDS: number = 50;
const MAXIMUM_NAME_LIKE_LENGTH: number = 128;
const MINIMUM_NAME_LIKE_LENGTH: number = 3;

export const nameLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only stores whose name contains this text, ignoring case. At least 3 characters once trimmed.',
  in: 'query',
  name: 'nameLike',
  required: false,
  schema: {
    maxLength: MAXIMUM_NAME_LIKE_LENGTH,
    minLength: MINIMUM_NAME_LIKE_LENGTH,
    type: 'string',
  },
};

export const storeIdsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only stores with one of these identifiers, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no store.`,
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

export const storeIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The store identifier. One that is not a UUID answers 404 `store-not-found`.',
  in: 'path',
  name: 'storeId',
  required: true,
  schema: {
    type: 'string',
  },
};

export const managerUserIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The identifier of the user who manages the store. When adding, one that no user has, or that is not a UUID, answers 404 `user-not-found`.',
  in: 'path',
  name: 'userId',
  required: true,
  schema: {
    type: 'string',
  },
};
