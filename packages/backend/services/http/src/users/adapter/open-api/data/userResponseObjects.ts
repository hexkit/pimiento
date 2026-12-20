import { type OpenApi3Dot1ResponseObject } from '@inversifyjs/open-api-types/v3Dot1';

const USER_CONTENT: OpenApi3Dot1ResponseObject['content'] = {
  'application/json': {
    schema: {
      $ref: '#/components/schemas/User',
    },
  },
};

export const authenticationResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/Authentication',
      },
    },
  },
  description:
    'The signed-in user and an access token that expires 7 days later. No session or cookie is issued.',
};

export const currentUserResponseObject: OpenApi3Dot1ResponseObject = {
  content: USER_CONTENT,
  description: 'The user the access token belongs to, as stored now.',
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

export const signedOutResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The access token is revoked. Other tokens of the same user stay valid.',
};

export const passwordResetResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The password is replaced, the email is verified, and every access token of the user stops authenticating. No user, session, cookie, or token is returned.',
};

export const createdMemberResponseObject: OpenApi3Dot1ResponseObject = {
  content: USER_CONTENT,
  description: 'The created user. Its only role is member.',
};

export const userDeletedResponseObject: OpenApi3Dot1ResponseObject = {
  description:
    'The user is deleted, and every access token of the user stops authenticating. No body is returned.',
};

export const userPageResponseObject: OpenApi3Dot1ResponseObject = {
  content: {
    'application/json': {
      schema: {
        $ref: '#/components/schemas/UserPage',
      },
    },
  },
  description:
    'One page of users ordered by email, with the page and the page size it was read with. A page past the last user has no items.',
};
