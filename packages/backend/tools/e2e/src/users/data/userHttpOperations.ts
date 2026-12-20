import { type HttpOperation } from '../../http/models/HttpOperation.js';

export const currentUserOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/users/me',
};

export const emailVerificationOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/email-verifications',
};

export const passwordResetOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/password-resets',
};

export const passwordResetRequestOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/password-reset-requests',
};

export const searchUsersOperation: HttpOperation = {
  method: 'GET',
  path: '/v1/users',
};

export const signInWithPasswordOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/authentications/password',
};

export const signOutOperation: HttpOperation = {
  method: 'DELETE',
  path: '/v1/authentications/current',
};

export const signUpWithPasswordOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/users/password',
};

export const deleteUserOperation: HttpOperation = {
  method: 'DELETE',
  path: '/v1/users/{userId}',
};
