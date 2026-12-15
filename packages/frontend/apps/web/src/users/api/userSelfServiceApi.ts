import {
  type EmailVerification,
  type EmailVerificationRequest,
  type PasswordCredentials,
  type PasswordReset,
  type PasswordResetRequest,
  type User,
} from '@pimiento/backend-http';

import { postToHttpApi } from '../../http/api/postToHttpApi.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';

export async function requestEmailVerification(
  httpApiUrl: string,
  request: EmailVerificationRequest,
): Promise<HttpApiResult<undefined>> {
  return postToHttpApi(httpApiUrl, '/v1/email-verification-requests', request);
}

export async function requestPasswordReset(
  httpApiUrl: string,
  request: PasswordResetRequest,
): Promise<HttpApiResult<undefined>> {
  return postToHttpApi(httpApiUrl, '/v1/password-reset-requests', request);
}

export async function resetPassword(
  httpApiUrl: string,
  reset: PasswordReset,
): Promise<HttpApiResult<undefined>> {
  return postToHttpApi(httpApiUrl, '/v1/password-resets', reset);
}

export async function signUpWithPassword(
  httpApiUrl: string,
  credentials: PasswordCredentials,
): Promise<HttpApiResult<User>> {
  return postToHttpApi<User>(httpApiUrl, '/v1/users/password', credentials);
}

export async function verifyEmail(
  httpApiUrl: string,
  verification: EmailVerification,
): Promise<HttpApiResult<undefined>> {
  return postToHttpApi(httpApiUrl, '/v1/email-verifications', verification);
}
