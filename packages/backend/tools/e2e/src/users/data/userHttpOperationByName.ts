import { type HttpOperation } from '../../http/models/HttpOperation.js';
import {
  currentUserOperation,
  emailVerificationOperation,
  passwordResetOperation,
  passwordResetRequestOperation,
  searchUsersOperation,
  signInWithPasswordOperation,
  signOutOperation,
  signUpWithPasswordOperation,
} from './userHttpOperations.js';

export const userHttpOperationByName: Readonly<Record<string, HttpOperation>> =
  {
    'account read': currentUserOperation,
    'email verification': emailVerificationOperation,
    'password reset': passwordResetOperation,
    'password reset request': passwordResetRequestOperation,
    'sign-in': signInWithPasswordOperation,
    'sign-out': signOutOperation,
    'sign-up': signUpWithPasswordOperation,
    'user search': searchUsersOperation,
  };
