import { type ProblemCode } from '@pimiento/backend-http';

const PROBLEM_CODES: ReadonlySet<string> = new Set<ProblemCode>([
  'authentication-failed',
  'authentication-required',
  'email-already-used',
  'email-not-verified',
  'forbidden',
  'internal-error',
  'invalid-id-token',
  'invalid-password-reset-token',
  'invalid-request',
  'invalid-user',
  'invalid-verification-token',
  'method-not-allowed',
  'not-found',
  'oauth-identity-already-used',
  'payload-too-large',
  'service-unavailable',
  'too-many-attempts',
  'unsupported-media-type',
]);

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
