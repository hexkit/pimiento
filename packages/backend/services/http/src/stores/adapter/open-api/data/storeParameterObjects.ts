import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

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
