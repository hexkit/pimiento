import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
} from '@pimiento/backend-common';

const MAXIMUM_EMAIL_LIKE_LENGTH: number = 254;
const MINIMUM_EMAIL_LIKE_LENGTH: number = 3;
const MINIMUM_NATURAL_NUMBER: number = 1;

export const emailLikeParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'Only users whose email contains this text, ignoring case. At least 3 characters once trimmed.',
  in: 'query',
  name: 'emailLike',
  required: false,
  schema: {
    maxLength: MAXIMUM_EMAIL_LIKE_LENGTH,
    minLength: MINIMUM_EMAIL_LIKE_LENGTH,
    type: 'string',
  },
};

export const pageParameterObject: OpenApi3Dot1ParameterObject = {
  description: 'The page to read, from 1.',
  in: 'query',
  name: 'page',
  required: false,
  schema: {
    default: DEFAULT_PAGE,
    minimum: MINIMUM_NATURAL_NUMBER,
    type: 'integer',
  },
};

export const pageSizeParameterObject: OpenApi3Dot1ParameterObject = {
  description: `The most users a page holds, from 1 through ${String(MAX_PAGE_SIZE)}.`,
  in: 'query',
  name: 'pageSize',
  required: false,
  schema: {
    default: DEFAULT_PAGE_SIZE,
    maximum: MAX_PAGE_SIZE,
    minimum: MINIMUM_NATURAL_NUMBER,
    type: 'integer',
  },
};

export const userIdParameterObject: OpenApi3Dot1ParameterObject = {
  description:
    'The user identifier, in any letter case. One that is not a UUID answers 404 `user-not-found`.',
  in: 'path',
  name: 'userId',
  required: true,
  schema: {
    type: 'string',
  },
};
