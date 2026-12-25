import { beforeAll, describe, expect, it } from 'vitest';

import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';

import { httpOpenApiObject } from './index.js';

const OPEN_API_SCHEMA_ID: string = 'openapi';

function compileComponentSchema(name: string): ValidateFunction {
  const ajv: Ajv2020 = new Ajv2020({ strict: false, validateFormats: false });

  ajv.addSchema(httpOpenApiObject, OPEN_API_SCHEMA_ID);

  return ajv.compile({
    $ref: `${OPEN_API_SCHEMA_ID}#/components/schemas/${name}`,
  });
}

describe('HTTP OpenAPI document', () => {
  describe('PasswordCredentials schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PasswordCredentials');
    });

    describe('having a valid body', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            password: 'correct-horse',
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a roles field', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            password: 'correct-horse',
            roles: ['admin'],
          });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an unknown field', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            password: 'correct-horse',
            rememberMe: true,
          });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a missing password', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ email: 'jsmith@example.com' });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a numeric password', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            password: 12345678,
          });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an array', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(['jsmith@example.com', 'correct-horse']);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('IdTokenCredentials schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('IdTokenCredentials');
    });

    describe('having a nonce of 22 characters', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ idToken: 'a.b.c', nonce: 'a'.repeat(22) });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a nonce of 255 characters', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ idToken: 'a.b.c', nonce: 'a'.repeat(255) });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a nonce of 21 characters', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ idToken: 'a.b.c', nonce: 'a'.repeat(21) });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a nonce of 256 characters', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ idToken: 'a.b.c', nonce: 'a'.repeat(256) });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a nonce with a plus sign', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({ idToken: 'a.b.c', nonce: `${'a'.repeat(31)}+` });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a roles field', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            idToken: 'a.b.c',
            nonce: 'a'.repeat(22),
            roles: ['admin'],
          });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('EmailVerification schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('EmailVerification');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a token of 43 base64url characters',
        { token: `${'a'.repeat(42)}-` },
        true,
      ],
      ['a token of 42 characters', { token: 'a'.repeat(42) }, false],
      ['a token of 44 characters', { token: 'a'.repeat(44) }, false],
      ['a token with "="', { token: `${'a'.repeat(42)}=` }, false],
      [
        'an email field',
        { email: 'jsmith@example.com', token: 'a'.repeat(43) },
        false,
      ],
      ['no token', {}, false],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('EmailVerificationRequest schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('EmailVerificationRequest');
    });

    describe.each<[string, unknown, boolean]>([
      ['an email', { email: 'jsmith@example.com' }, true],
      ['a malformed email', { email: 'not-an-email' }, true],
      [
        'a token field',
        { email: 'jsmith@example.com', token: 'a'.repeat(43) },
        false,
      ],
      ['a numeric email', { email: 1 }, false],
      ['no email', {}, false],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('PasswordReset schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PasswordReset');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a token of 43 base64url characters and a password',
        { password: 'new-secret', token: `${'a'.repeat(42)}_` },
        true,
      ],
      [
        'a token of 42 characters',
        { password: 'new-secret', token: 'a'.repeat(42) },
        false,
      ],
      [
        'a token with "="',
        { password: 'new-secret', token: `${'a'.repeat(42)}=` },
        false,
      ],
      ['no password', { token: 'a'.repeat(43) }, false],
      [
        'a numeric password',
        { password: 12345678, token: 'a'.repeat(43) },
        false,
      ],
      [
        'an email field',
        {
          email: 'jsmith@example.com',
          password: 'new-secret',
          token: 'a'.repeat(43),
        },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('PasswordResetRequest schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PasswordResetRequest');
    });

    describe.each<[string, unknown, boolean]>([
      ['an email', { email: 'jsmith@example.com' }, true],
      ['a malformed email', { email: 'not-an-email' }, true],
      [
        'a password field',
        { email: 'jsmith@example.com', password: 'new-secret' },
        false,
      ],
      ['no email', {}, false],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('User schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('User');
    });

    describe('having no emailVerified', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          });
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having emailVerified', () => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            email: 'jsmith@example.com',
            emailVerified: false,
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });
  });

  describe('UserPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('UserPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of users',
        {
          items: [
            {
              email: 'jsmith@example.com',
              emailVerified: true,
              id: '20000000-0000-4000-8000-000000000001',
              oauthIdentities: [],
              passwordSet: true,
              roles: ['member'],
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no page size', { items: [], page: 1 }, false],
      [
        'an unknown property',
        { items: [], page: 1, pageSize: 10, total: 0 },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('FulfillmentSetPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('FulfillmentSetPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of fulfillment sets',
        {
          items: [
            {
              id: '30000000-0000-4000-8000-000000000001',
              name: 'Pickup',
              storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no page size', { items: [], page: 1 }, false],
      [
        'an unknown property',
        { items: [], page: 1, pageSize: 10, total: 0 },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('PriceRegionPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PriceRegionPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of price regions',
        {
          items: [
            {
              countryCodes: ['ES', 'FR'],
              currencyCode: 'eur',
              id: '80000000-0000-4000-8000-000000000001',
              name: 'Eurozone',
              storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no page size', { items: [], page: 1 }, false],
      [
        'an unknown property',
        { items: [], page: 1, pageSize: 10, total: 0 },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('ShippingProfilePage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('ShippingProfilePage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of shipping profiles',
        {
          items: [
            {
              id: '50000000-0000-4000-8000-000000000001',
              name: 'Fragile',
              storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no page size', { items: [], page: 1 }, false],
      [
        'an unknown property',
        { items: [], page: 1, pageSize: 10, total: 0 },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('ServiceZonePage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('ServiceZonePage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of service zones',
        {
          items: [
            {
              fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Iberia',
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no page size', { items: [], page: 1 }, false],
      [
        'an unknown property',
        { items: [], page: 1, pageSize: 10, total: 0 },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('GeoZonePage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('GeoZonePage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of geo zones',
        {
          items: [
            {
              countryCode: 'ES',
              id: '20000000-0000-4000-8000-000000000001',
              serviceZoneId: '10000000-0000-4000-8000-000000000001',
              type: 'country',
            },
          ],
          page: 1,
          pageSize: 10,
        },
        true,
      ],
      ['an empty page', { items: [], page: 2, pageSize: 50 }, true],
      ['page 0', { items: [], page: 0, pageSize: 10 }, false],
      ['no items', { page: 1, pageSize: 10 }, false],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('Authentication schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('Authentication');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a token, an expiry, and a user',
        {
          accessToken: 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R',
          expiresAt: '2026-12-22T12:00:00.000Z',
          user: {
            email: 'jsmith@example.com',
            emailVerified: true,
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          },
        },
        true,
      ],
      [
        'a token of 42 characters',
        {
          accessToken: 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7',
          expiresAt: '2026-12-22T12:00:00.000Z',
          user: {
            email: 'jsmith@example.com',
            emailVerified: true,
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          },
        },
        false,
      ],
      [
        'no token',
        {
          expiresAt: '2026-12-22T12:00:00.000Z',
          user: {
            email: 'jsmith@example.com',
            emailVerified: true,
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          },
        },
        false,
      ],
      [
        'an unknown field',
        {
          accessToken: 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R',
          expiresAt: '2026-12-22T12:00:00.000Z',
          refreshToken: 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R',
          user: {
            email: 'jsmith@example.com',
            emailVerified: true,
            id: '20000000-0000-4000-8000-000000000001',
            oauthIdentities: [],
            passwordSet: true,
            roles: ['member'],
          },
        },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe.each<[string]>([['StoreCreation'], ['StoreUpdate']])(
    '%s schema',
    (schemaName: string) => {
      let validate: ValidateFunction;

      beforeAll(() => {
        validate = compileComponentSchema(schemaName);
      });

      describe.each<[string, unknown, boolean]>([
        ['a name', { name: 'Acme Outlet North' }, true],
        ['a name the domain refuses', { name: ' Acme' }, true],
        ['no name', {}, false],
        ['a numeric name', { name: 7 }, false],
        ['an unknown field', { id: 'store-id', name: 'Acme' }, false],
      ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
        describe('when validated', () => {
          let result: unknown;

          beforeAll(() => {
            result = validate(bodyFixture);
          });

          it(`should return ${String(expected)}`, () => {
            expect(result).toBe(expected);
          });
        });
      });
    },
  );

  describe('Store schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('Store');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'an id and a name',
        { id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b', name: 'Acme' },
        true,
      ],
      ['no id', { name: 'Acme' }, false],
      ['no name', { id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' }, false],
      [
        'a timestamp',
        {
          createdAt: '2026-12-15T00:00:00.000Z',
          id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
          name: 'Acme',
        },
        false,
      ],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('StoreManagerList schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('StoreManagerList');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'one manager',
        { managers: [{ userId: '1b4e28ba-2fa1-41d2-883f-0016d3cca427' }] },
        true,
      ],
      ['no managers', { managers: [] }, true],
      ['no managers property', {}, false],
      [
        'a manager with a store identifier',
        {
          managers: [
            {
              storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
              userId: '1b4e28ba-2fa1-41d2-883f-0016d3cca427',
            },
          ],
        },
        false,
      ],
      ['a manager without a user identifier', { managers: [{}] }, false],
    ])('having %s', (_: string, bodyFixture: unknown, expected: boolean) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate(bodyFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });

  describe('Problem schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('Problem');
    });

    describe.each<[string]>([
      ['authentication-required'],
      ['forbidden'],
      ['invalid-store'],
      ['store-name-already-used'],
      ['store-not-found'],
      ['user-not-found'],
      ['cannot-delete-current-user'],
      ['shipping-option-not-found'],
      ['currency-not-found'],
      ['currency-code-already-used'],
      ['currency-symbol-already-used'],
      ['currency-in-use'],
      ['price-region-not-found'],
      ['price-region-country-already-used'],
      ['product-not-found'],
      ['product-handle-already-used'],
      ['product-image-not-found'],
      ['product-variant-not-found'],
      ['product-variant-code-already-used'],
      ['product-variant-options-already-used'],
      ['invalid-product-variant-options'],
      ['product-option-not-found'],
      ['product-option-in-use'],
      ['product-category-not-found'],
      ['product-category-handle-already-used'],
      ['product-category-has-children'],
      ['invalid-product-category-parent'],
      ['product-tag-not-found'],
      ['product-tag-value-already-used'],
      ['product-type-not-found'],
      ['product-type-value-already-used'],
    ])('having the code %s', (codeFixture: string) => {
      describe('when validated', () => {
        let result: unknown;

        beforeAll(() => {
          result = validate({
            code: codeFixture,
            status: 401,
            title: 'Unauthorized',
            type: 'about:blank',
          });
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });
  });

  describe('bearerAuth security scheme', () => {
    it('should be an HTTP bearer scheme', () => {
      expect(
        httpOpenApiObject.components?.securitySchemes?.['bearerAuth'],
      ).toMatchObject({
        scheme: 'bearer',
        type: 'http',
      });
    });
  });

  describe('info', () => {
    it('should describe bearer access tokens', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'authorization: Bearer <token>',
      );
    });

    it('should state the store access rules', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'only an admin creates or renames one, or lists, adds, or removes its managers',
      );
    });

    it('should state the currency access rules', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'only an admin creates, updates, or deletes a currency, and an admin or a manager of any store lists them',
      );
    });

    it('should state the price region access rules', () => {
      expect(httpOpenApiObject.info.description).toContain(
        "an admin or a manager of a store creates, updates, and deletes the store's price regions",
      );
    });

    it('should state that an admin cannot delete themselves', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'An admin deletes any user but themselves.',
      );
    });

    it('should state that the API never creates an admin', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'never creates an admin',
      );
    });
  });

  describe.each<[string, string, unknown, boolean]>([
    ['ProductCreation', 'only a title', { title: 'T-shirt' }, true],
    ['ProductCreation', 'no title', {}, false],
    [
      'ProductCreation',
      'every kind of option',
      {
        options: [
          {
            optionId: '6a920dea-cce7-4360-ab93-1dfe2b7477a2',
            valueIds: ['6a920dea-cce7-4360-ab93-1dfe2b7477a2'],
          },
          { title: 'Print', values: ['Cat', 'Dog'] },
        ],
        title: 'T-shirt',
      },
      true,
    ],
    [
      'ProductCreation',
      'an exclusive option without values',
      { options: [{ title: 'Print', values: [] }], title: 'T-shirt' },
      false,
    ],
    [
      'ProductCreation',
      'a handle with spaces',
      { handle: 'a handle', title: 'T-shirt' },
      false,
    ],
    [
      'ProductCreation',
      'an image that is not an HTTP URL',
      { imageUrls: ['javascript:alert(1)'], title: 'T-shirt' },
      false,
    ],
    [
      'ProductCreation',
      'an unknown status',
      { status: 'archived', title: 'T-shirt' },
      false,
    ],
    ['ProductUpdate', 'a cleared subtitle', { subtitle: null }, true],
    ['ProductUpdate', 'a cleared title', { title: null }, false],
    ['ProductUpdate', 'a cleared weight', { weight: null }, true],
    ['ProductUpdate', 'a negative weight', { weight: -1 }, false],
    ['ProductUpdate', 'no field', {}, false],
    [
      'ProductVariantCreation',
      'a title and no prices',
      { priceSet: { prices: [] }, title: 'Small' },
      true,
    ],
    ['ProductVariantCreation', 'no price set', { title: 'Small' }, false],
    ['ProductVariantUpdate', 'a cleared SKU', { sku: null }, true],
    ['ProductVariantUpdate', 'no field', {}, false],
    [
      'ProductOptionCreation',
      'a repeated value',
      { title: 'Size', values: ['S', 'S'] },
      false,
    ],
    [
      'ProductOptionUpdate',
      'a kept value and a new one',
      {
        values: [
          { id: '6a920dea-cce7-4360-ab93-1dfe2b7477a2', value: 'S' },
          { value: 'M' },
        ],
      },
      true,
    ],
    ['ProductOptionUpdate', 'no field', {}, false],
    ['ProductCategoryCreation', 'only a name', { name: 'Clothes' }, true],
    [
      'ProductCategoryUpdate',
      'no parent category',
      { parentCategoryId: null },
      true,
    ],
    ['ProductCategoryUpdate', 'a negative rank', { rank: -1 }, false],
    ['ProductTagCreation', 'an empty value', { value: '' }, false],
    ['ProductTypeUpdate', 'a value', { value: 'Clothing' }, true],
    ['FulfillmentSetCreation', 'a name', { name: 'Shipping' }, true],
    ['FulfillmentSetCreation', 'an empty name', { name: '' }, false],
    [
      'FulfillmentSetCreation',
      'a name of 129 characters',
      { name: 'a'.repeat(129) },
      false,
    ],
    [
      'FulfillmentSetCreation',
      'a store id',
      { name: 'Shipping', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    ['ShippingProfileCreation', 'a name', { name: 'Fragile' }, true],
    ['ShippingProfileCreation', 'an empty name', { name: '' }, false],
    [
      'ShippingProfileCreation',
      'a name of 129 characters',
      { name: 'a'.repeat(129) },
      false,
    ],
    [
      'ShippingProfileCreation',
      'a store id',
      { name: 'Fragile', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    ['ShippingProfileUpdate', 'a name', { name: 'Fragile' }, true],
    ['ShippingProfileUpdate', 'an empty name', { name: '' }, false],
    [
      'ShippingProfileUpdate',
      'a name of 129 characters',
      { name: 'a'.repeat(129) },
      false,
    ],
    [
      'ShippingProfileUpdate',
      'a store id',
      { name: 'Fragile', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'PriceRegionCreation',
      'every field',
      { countryCodes: ['ES', 'FR'], currencyCode: 'eur', name: 'Eurozone' },
      true,
    ],
    [
      'PriceRegionCreation',
      'no country codes',
      { currencyCode: 'eur', name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'empty country codes',
      { countryCodes: [], currencyCode: 'eur', name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'a repeated country code',
      { countryCodes: ['ES', 'ES'], currencyCode: 'eur', name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'a lowercase country code',
      { countryCodes: ['es'], currencyCode: 'eur', name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'no currency code',
      { countryCodes: ['ES', 'FR'], name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'an uppercase currency code',
      { countryCodes: ['ES', 'FR'], currencyCode: 'EUR', name: 'Eurozone' },
      false,
    ],
    [
      'PriceRegionCreation',
      'a store id',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'Eurozone',
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'no name',
      { countryCodes: ['ES', 'FR'], currencyCode: 'eur' },
      false,
    ],
    [
      'PriceRegionCreation',
      'an empty name',
      { countryCodes: ['ES', 'FR'], currencyCode: 'eur', name: '' },
      false,
    ],
    [
      'PriceRegionCreation',
      'a name of 129 characters',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'a'.repeat(129),
      },
      false,
    ],
    [
      'PriceRegionUpdate',
      'only country codes',
      { countryCodes: ['ES', 'FR'] },
      true,
    ],
    [
      'PriceRegionUpdate',
      'only a currency code',
      { currencyCode: 'eur' },
      true,
    ],
    ['PriceRegionUpdate', 'only a name', { name: 'Eurozone' }, true],
    ['PriceRegionUpdate', 'an empty name', { name: '' }, false],
    ['PriceRegionUpdate', 'no fields', {}, false],
    ['PriceRegionUpdate', 'empty country codes', { countryCodes: [] }, false],
    [
      'PriceRegionUpdate',
      'a store id',
      { storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'CurrencyCreation',
      'every field',
      {
        code: 'usd',
        decimalDigits: 2,
        name: 'US Dollar',
        nativeSymbol: '$',
        symbol: '$',
      },
      true,
    ],
    [
      'CurrencyCreation',
      'an uppercase code',
      {
        code: 'USD',
        decimalDigits: 2,
        name: 'US Dollar',
        nativeSymbol: '$',
        symbol: '$',
      },
      false,
    ],
    [
      'CurrencyCreation',
      'a code of 33 letters',
      {
        code: 'a'.repeat(33),
        decimalDigits: 2,
        name: 'US Dollar',
        nativeSymbol: '$',
        symbol: '$',
      },
      false,
    ],
    [
      'CurrencyCreation',
      '9 decimal digits',
      {
        code: 'usd',
        decimalDigits: 9,
        name: 'US Dollar',
        nativeSymbol: '$',
        symbol: '$',
      },
      false,
    ],
    [
      'CurrencyCreation',
      'an empty symbol',
      {
        code: 'usd',
        decimalDigits: 2,
        name: 'US Dollar',
        nativeSymbol: '$',
        symbol: '',
      },
      false,
    ],
    [
      'CurrencyCreation',
      'no name',
      { code: 'usd', decimalDigits: 2, nativeSymbol: '$', symbol: '$' },
      false,
    ],
    ['CurrencyUpdate', 'only a name', { name: 'US Dollar' }, true],
    ['CurrencyUpdate', 'no field', {}, false],
    ['CurrencyUpdate', 'a code', { code: 'eur' }, false],
    [
      'ShippingOptionCreation',
      'one price',
      {
        name: 'Express',
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
        },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      true,
    ],
    [
      'ShippingOptionCreation',
      'a price of zero',
      {
        name: 'Express',
        priceSet: { prices: [{ currencyCode: 'usd', decimals: 2, value: 0 }] },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      true,
    ],
    [
      'ShippingOptionCreation',
      'no prices',
      {
        name: 'Express',
        priceSet: { prices: [] },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      '51 prices',
      {
        name: 'Express',
        priceSet: {
          prices: Array.from({ length: 51 }, () => ({
            currencyCode: 'usd',
            decimals: 2,
            value: 1050,
          })),
        },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      'a negative price',
      {
        name: 'Express',
        priceSet: { prices: [{ currencyCode: 'usd', decimals: 2, value: -1 }] },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      'a fractional price',
      {
        name: 'Express',
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 2, value: 10.5 }],
        },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      'a price above the safe integers',
      {
        name: 'Express',
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 2, value: 2 ** 53 }],
        },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      '9 decimals',
      {
        name: 'Express',
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 9, value: 1050 }],
        },
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      'no price set',
      {
        name: 'Express',
        serviceZoneId: '10000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'ShippingOptionCreation',
      'no service zone',
      {
        name: 'Express',
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
        },
      },
      false,
    ],
    ['ShippingOptionUpdate', 'only a name', { name: 'Express' }, true],
    [
      'ShippingOptionUpdate',
      'only a price set',
      {
        priceSet: {
          prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
        },
      },
      true,
    ],
    ['ShippingOptionUpdate', 'no field', {}, false],
    [
      'ShippingOptionUpdate',
      'a shipping profile',
      { shippingProfileId: '10000000-0000-4000-8000-000000000001' },
      false,
    ],
    ['ServiceZoneCreation', 'a name', { name: 'Iberia' }, true],
    ['ServiceZoneCreation', 'no name', {}, false],
    [
      'GeoZoneAddition',
      'a geo zone of each type',
      {
        geoZones: [
          { countryCode: 'ES', type: 'country' },
          { countryCode: 'ES', provinceCode: 'M', type: 'province' },
          {
            city: 'Madrid',
            countryCode: 'ES',
            provinceCode: 'M',
            type: 'city',
          },
          {
            city: 'Madrid',
            countryCode: 'ES',
            provinceCode: 'M',
            type: 'zip',
            zip: '28013',
          },
        ],
      },
      true,
    ],
    [
      'GeoZoneAddition',
      '50 geo zones',
      {
        geoZones: Array.from({ length: 50 }, () => ({
          countryCode: 'ES',
          type: 'country',
        })),
      },
      true,
    ],
    [
      'GeoZoneAddition',
      '51 geo zones',
      {
        geoZones: Array.from({ length: 51 }, () => ({
          countryCode: 'ES',
          type: 'country',
        })),
      },
      false,
    ],
    ['GeoZoneAddition', 'no geo zones', { geoZones: [] }, false],
    [
      'GeoZoneAddition',
      'a lower case country code',
      { geoZones: [{ countryCode: 'es', type: 'country' }] },
      false,
    ],
    [
      'GeoZoneAddition',
      'a province without a province code',
      { geoZones: [{ countryCode: 'ES', type: 'province' }] },
      false,
    ],
    [
      'GeoZoneAddition',
      'a country with a province code',
      { geoZones: [{ countryCode: 'ES', provinceCode: 'M', type: 'country' }] },
      false,
    ],
    [
      'GeoZoneAddition',
      'an unknown type',
      { geoZones: [{ countryCode: 'ES', type: 'continent' }] },
      false,
    ],
    [
      'GeoZoneList',
      'a zip geo zone',
      {
        geoZones: [
          {
            city: 'Madrid',
            countryCode: 'ES',
            id: '20000000-0000-4000-8000-000000000004',
            provinceCode: 'M',
            serviceZoneId: '10000000-0000-4000-8000-000000000001',
            type: 'zip',
            zip: '28013',
          },
        ],
      },
      true,
    ],
  ])(
    '%s schema',
    (
      schemaName: string,
      caseName: string,
      valueFixture: unknown,
      expected: boolean,
    ) => {
      describe(`having ${caseName}`, () => {
        describe('when validated', () => {
          let result: unknown;

          beforeAll(() => {
            result = compileComponentSchema(schemaName)(valueFixture);
          });

          it(`should return ${String(expected)}`, () => {
            expect(result).toBe(expected);
          });
        });
      });
    },
  );
});
