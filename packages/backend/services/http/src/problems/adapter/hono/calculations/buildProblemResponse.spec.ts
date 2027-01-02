import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Problem, type ProblemCode } from '@pimiento/backend-http';
import { type Context, Hono } from 'hono';

import { buildProblemResponse } from './buildProblemResponse.js';

const PROBLEM_PATH: string = '/problem';
const PROBLEM_CONTENT_TYPE: string = 'application/problem+json';

interface ProblemResponse {
  body: unknown;
  contentType: string | null;
  status: number;
}

async function requestProblem(
  code: ProblemCode,
  headers?: Readonly<Record<string, string>>,
): Promise<Response> {
  const app: Hono = new Hono();

  app.get(PROBLEM_PATH, (context: Context): Response =>
    buildProblemResponse(context, code, headers),
  );

  return app.request(PROBLEM_PATH);
}

async function readProblemResponse(
  response: Response,
): Promise<ProblemResponse> {
  return {
    body: await response.json(),
    contentType: response.headers.get('content-type'),
    status: response.status,
  };
}

describe(buildProblemResponse, () => {
  describe.each<[ProblemCode, number, string]>([
    ['invalid-request', 400, 'Bad Request'],
    ['authentication-failed', 401, 'Unauthorized'],
    ['invalid-id-token', 401, 'Unauthorized'],
    ['authentication-required', 401, 'Unauthorized'],
    ['email-not-verified', 403, 'Forbidden'],
    ['forbidden', 403, 'Forbidden'],
    ['not-found', 404, 'Not Found'],
    ['store-not-found', 404, 'Not Found'],
    ['fulfillment-set-not-found', 404, 'Not Found'],
    ['service-zone-not-found', 404, 'Not Found'],
    ['geo-zone-not-found', 404, 'Not Found'],
    ['shipping-profile-not-found', 404, 'Not Found'],
    ['shipping-option-not-found', 404, 'Not Found'],
    ['stock-location-in-use', 409, 'Conflict'],
    ['stock-location-not-found', 404, 'Not Found'],
    ['currency-not-found', 404, 'Not Found'],
    ['price-region-not-found', 404, 'Not Found'],
    ['product-category-not-found', 404, 'Not Found'],
    ['product-image-not-found', 404, 'Not Found'],
    ['product-not-found', 404, 'Not Found'],
    ['product-option-not-found', 404, 'Not Found'],
    ['product-tag-not-found', 404, 'Not Found'],
    ['product-type-not-found', 404, 'Not Found'],
    ['product-variant-not-found', 404, 'Not Found'],
    ['user-not-found', 404, 'Not Found'],
    ['cart-item-not-found', 404, 'Not Found'],
    ['cart-not-found', 404, 'Not Found'],
    ['cart-shipping-method-not-found', 404, 'Not Found'],
    ['method-not-allowed', 405, 'Method Not Allowed'],
    ['email-already-used', 409, 'Conflict'],
    ['oauth-identity-already-used', 409, 'Conflict'],
    ['store-name-already-used', 409, 'Conflict'],
    ['currency-code-already-used', 409, 'Conflict'],
    ['currency-symbol-already-used', 409, 'Conflict'],
    ['currency-in-use', 409, 'Conflict'],
    ['price-region-country-already-used', 409, 'Conflict'],
    ['invalid-product-category-parent', 409, 'Conflict'],
    ['product-category-handle-already-used', 409, 'Conflict'],
    ['product-category-has-children', 409, 'Conflict'],
    ['product-handle-already-used', 409, 'Conflict'],
    ['product-option-in-use', 409, 'Conflict'],
    ['product-tag-value-already-used', 409, 'Conflict'],
    ['product-type-value-already-used', 409, 'Conflict'],
    ['product-variant-code-already-used', 409, 'Conflict'],
    ['product-variant-options-already-used', 409, 'Conflict'],
    ['cannot-delete-current-user', 409, 'Conflict'],
    ['cart-already-completed', 409, 'Conflict'],
    ['cart-already-open', 409, 'Conflict'],
    ['cart-changed', 409, 'Conflict'],
    ['cart-country-changed', 409, 'Conflict'],
    ['cart-country-mismatch', 409, 'Conflict'],
    ['cart-limit-reached', 409, 'Conflict'],
    ['country-not-served', 409, 'Conflict'],
    ['product-variant-not-priced', 409, 'Conflict'],
    ['product-variant-not-shippable', 409, 'Conflict'],
    ['shipping-option-not-available', 409, 'Conflict'],
    ['payload-too-large', 413, 'Payload Too Large'],
    ['unsupported-media-type', 415, 'Unsupported Media Type'],
    ['invalid-product-variant-options', 422, 'Unprocessable Entity'],
    ['invalid-user', 422, 'Unprocessable Entity'],
    ['invalid-store', 422, 'Unprocessable Entity'],
    ['invalid-verification-token', 422, 'Unprocessable Entity'],
    ['invalid-password-reset-token', 422, 'Unprocessable Entity'],
    ['too-many-attempts', 429, 'Too Many Requests'],
    ['internal-error', 500, 'Internal Server Error'],
    ['service-unavailable', 503, 'Service Unavailable'],
  ])(
    'having code %s and no headers',
    (codeFixture: ProblemCode, status: number, title: string) => {
      describe('when called', () => {
        let result: ProblemResponse;

        beforeAll(async () => {
          result = await readProblemResponse(await requestProblem(codeFixture));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return a problem response', () => {
          const expected: ProblemResponse = {
            body: {
              code: codeFixture,
              status,
              title,
              type: 'about:blank',
            } satisfies Problem,
            contentType: PROBLEM_CONTENT_TYPE,
            status,
          };

          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having code too-many-attempts and headers', () => {
    let headersFixture: Readonly<Record<string, string>>;

    beforeAll(() => {
      headersFixture = {
        'content-type': 'text/plain',
        'retry-after': '91',
      };
    });

    describe('when called', () => {
      let response: Response;

      beforeAll(async () => {
        response = await requestProblem('too-many-attempts', headersFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return a response with the extra headers', () => {
        expect(response.headers.get('retry-after')).toBe('91');
      });

      it('should return a response with the problem content type', () => {
        expect(response.headers.get('content-type')).toBe(PROBLEM_CONTENT_TYPE);
      });

      it('should return a response with status 429', () => {
        expect(response.status).toBe(429);
      });
    });
  });
});
