import { STATUS_CODES } from 'node:http';

import { type Problem, type ProblemCode } from '@pimiento/backend-http';
import { type Context } from 'hono';
import { type ContentfulStatusCode } from 'hono/utils/http-status';

const PROBLEM_CONTENT_TYPE: string = 'application/problem+json';
const PROBLEM_TYPE: Problem['type'] = 'about:blank';

const PROBLEM_STATUS_BY_CODE: Readonly<
  Record<ProblemCode, ContentfulStatusCode>
> = {
  'authentication-failed': 401,
  'authentication-required': 401,
  'cannot-delete-current-user': 409,
  'currency-code-already-used': 409,
  'currency-in-use': 409,
  'currency-not-found': 404,
  'currency-symbol-already-used': 409,
  'email-already-used': 409,
  'email-not-verified': 403,
  forbidden: 403,
  'fulfillment-set-not-found': 404,
  'geo-zone-not-found': 404,
  'internal-error': 500,
  'invalid-id-token': 401,
  'invalid-password-reset-token': 422,
  'invalid-request': 400,
  'invalid-store': 422,
  'invalid-user': 422,
  'invalid-verification-token': 422,
  'method-not-allowed': 405,
  'not-found': 404,
  'oauth-identity-already-used': 409,
  'payload-too-large': 413,
  'price-region-country-already-used': 409,
  'price-region-not-found': 404,
  'service-unavailable': 503,
  'service-zone-not-found': 404,
  'shipping-option-not-found': 404,
  'shipping-profile-not-found': 404,
  'store-name-already-used': 409,
  'store-not-found': 404,
  'too-many-attempts': 429,
  'unsupported-media-type': 415,
  'user-not-found': 404,
};

export function buildProblemResponse(
  context: Context,
  code: ProblemCode,
  headers: Readonly<Record<string, string>> = {},
): Response {
  const status: ContentfulStatusCode = PROBLEM_STATUS_BY_CODE[code];
  const problem: Problem = {
    code,
    status,
    title: STATUS_CODES[status] ?? '',
    type: PROBLEM_TYPE,
  };

  return context.body(JSON.stringify(problem), status, {
    ...headers,
    'content-type': PROBLEM_CONTENT_TYPE,
  });
}
