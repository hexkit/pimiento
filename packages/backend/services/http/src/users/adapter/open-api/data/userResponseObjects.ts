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

export const emailVerificationRequestAcceptedResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The request was accepted. The answer is the same whether or not the email belongs to a user, and whether or not it is verified. Only an unverified user receives a new mail, and its link replaces the earlier one.',
  };

export const emailVerifiedResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The email is verified. No user, session, cookie, or token is returned.',
};

export const passwordResetRequestAcceptedResponseObject: OpenApi3Dot1ResponseObject =
  {
    description:
      'The request was accepted. The answer is the same whether or not the email belongs to a user. A stored user receives a reset mail, and its link replaces the earlier one.',
  };

export const passwordResetResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The password is replaced and the email is verified. No user, session, cookie, or token is returned.',
};

export const createdMemberResponseObject: OpenApi3Dot1ResponseObject = {
  content: USER_CONTENT,
  description: 'The created user. Its only role is member.',
};
