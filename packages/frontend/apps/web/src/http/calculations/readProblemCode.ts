import { type ProblemCode } from '@pimiento/backend-http';

const IS_PROBLEM_CODE: Readonly<Record<ProblemCode, true>> = {
  'authentication-failed': true,
  'authentication-required': true,
  'cannot-delete-current-user': true,
  'currency-code-already-used': true,
  'currency-in-use': true,
  'currency-not-found': true,
  'currency-symbol-already-used': true,
  'email-already-used': true,
  'email-not-verified': true,
  forbidden: true,
  'fulfillment-set-not-found': true,
  'geo-zone-not-found': true,
  'internal-error': true,
  'invalid-id-token': true,
  'invalid-password-reset-token': true,
  'invalid-request': true,
  'invalid-store': true,
  'invalid-user': true,
  'invalid-verification-token': true,
  'method-not-allowed': true,
  'not-found': true,
  'oauth-identity-already-used': true,
  'payload-too-large': true,
  'price-region-country-already-used': true,
  'price-region-not-found': true,
  'service-unavailable': true,
  'service-zone-not-found': true,
  'shipping-option-not-found': true,
  'shipping-profile-not-found': true,
  'store-name-already-used': true,
  'store-not-found': true,
  'too-many-attempts': true,
  'unsupported-media-type': true,
  'user-not-found': true,
};

const PROBLEM_CODES: ReadonlySet<string> = new Set<string>(
  Object.keys(IS_PROBLEM_CODE),
);

const FALLBACK_PROBLEM_CODE: ProblemCode = 'internal-error';

export function readProblemCode(body: unknown): ProblemCode {
  if (typeof body !== 'object' || body === null || !('code' in body)) {
    return FALLBACK_PROBLEM_CODE;
  }

  const { code }: { code: unknown } = body;

  return typeof code === 'string' && PROBLEM_CODES.has(code)
    ? (code as ProblemCode)
    : FALLBACK_PROBLEM_CODE;
}
