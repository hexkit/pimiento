import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

const USER_CONTENT: OpenApi3Dot1ResponseObject['content'] = {
  'application/json': {
    schema: {
      $ref: '#/components/schemas/User',
    },
  },
};

export const authenticatedUserResponseObject: OpenApi3Dot1ResponseObject = {
  content: USER_CONTENT,
  description: 'The signed-in user. No session, cookie, or token is issued.',
};

export const createdMemberResponseObject: OpenApi3Dot1ResponseObject = {
  content: USER_CONTENT,
  description: 'The created user. Its only role is member.',
};
