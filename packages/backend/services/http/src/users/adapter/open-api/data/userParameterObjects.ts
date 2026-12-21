import { type OpenApi3Dot1ParameterObject } from '@inversifyjs/open-api-types/v3Dot1';

import { buildOneOrManyQuerySchema } from '../../../../http/adapter/open-api/calculations/buildOneOrManyQuerySchema.js';

const MAXIMUM_EMAIL_LIKE_LENGTH: number = 254;
const MAXIMUM_IDS: number = 50;
const MINIMUM_EMAIL_LIKE_LENGTH: number = 3;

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

export const idsParameterObject: OpenApi3Dot1ParameterObject = {
  description: `Only users with one of these identifiers, in any letter case, at most ${String(MAXIMUM_IDS)}. Repeat the parameter for each identifier: \`?ids=a&ids=b\`. An identifier that is not a UUID matches no user.`,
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
