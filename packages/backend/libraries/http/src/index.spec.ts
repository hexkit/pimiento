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

  describe('ProductSearch schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('ProductSearch');
    });

    describe.each<[string, unknown, boolean]>([
      ['no field', {}, true],
      [
        'every field',
        {
          page: 1,
          pageSize: 50,
          priceRange: {
            currencyCode: 'eur',
            maximum: { decimals: 2, value: 2000 },
            minimum: { decimals: 0, value: 0 },
          },
          sort: { currencyCode: 'eur', direction: 'desc', kind: 'price' },
          text: 'shirt',
        },
        true,
      ],
      ['a relevance sort', { sort: { kind: 'relevance' } }, true],
      [
        'a price sort without a currency',
        { sort: { direction: 'asc', kind: 'price' } },
        false,
      ],
      [
        'a price range without a currency',
        { priceRange: { minimum: { decimals: 0, value: 1 } } },
        false,
      ],
      [
        'a negative price',
        {
          priceRange: {
            currencyCode: 'eur',
            minimum: { decimals: 0, value: -1 },
          },
        },
        false,
      ],
      ['a text of 201 characters', { text: 'a'.repeat(201) }, false],
      ['a page size of 51', { pageSize: 51 }, false],
      ['the last reachable page', { page: 10000, pageSize: 1 }, true],
      ['a page of 10001', { page: 10001, pageSize: 1 }, false],
      ['an unknown field', { status: 'draft' }, false],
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
              stockLocationId: '60000000-0000-4000-8000-000000000001',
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
              pricesIncludeTax: true,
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

  describe('PublishedProductPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PublishedProductPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of published products',
        {
          items: [
            {
              description: null,
              handle: 'linen-shirt',
              id: '90000000-0000-4000-8000-000000000001',
              images: [],
              isShippable: true,
              options: [
                {
                  id: '70000000-0000-4000-8000-000000000001',
                  title: 'Size',
                  values: [
                    { id: '71000000-0000-4000-8000-000000000001', value: 'S' },
                  ],
                },
              ],
              store: {
                id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
                name: 'Acme Outlet North',
              },
              subtitle: null,
              thumbnail: null,
              title: 'Linen shirt',
            },
          ],
          page: 1,
          pageSize: 5,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 5 }, true],
      ['page 0', { items: [], page: 0, pageSize: 5 }, false],
      [
        'a product with its status',
        {
          items: [
            {
              description: null,
              handle: 'linen-shirt',
              id: '90000000-0000-4000-8000-000000000001',
              images: [],
              isShippable: true,
              options: [
                {
                  id: '70000000-0000-4000-8000-000000000001',
                  title: 'Size',
                  values: [
                    { id: '71000000-0000-4000-8000-000000000001', value: 'S' },
                  ],
                },
              ],
              status: 'published',
              store: {
                id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
                name: 'Acme Outlet North',
              },
              subtitle: null,
              thumbnail: null,
              title: 'Linen shirt',
            },
          ],
          page: 1,
          pageSize: 5,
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

  describe('PublishedProductVariantPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('PublishedProductVariantPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of variants',
        {
          items: [
            {
              id: 'a0000000-0000-4000-8000-000000000001',
              imageIds: [],
              optionValueIds: ['71000000-0000-4000-8000-000000000001'],
              prices: [{ currencyCode: 'eur', decimals: 2, value: 1999 }],
              productId: '90000000-0000-4000-8000-000000000001',
              thumbnail: null,
              title: 'Linen shirt S',
            },
          ],
          page: 1,
          pageSize: 5,
        },
        true,
      ],
      ['an empty page', { items: [], page: 3, pageSize: 5 }, true],
      ['page 0', { items: [], page: 0, pageSize: 5 }, false],
      [
        'a variant with its stock code',
        {
          items: [
            {
              id: 'a0000000-0000-4000-8000-000000000001',
              imageIds: [],
              optionValueIds: ['71000000-0000-4000-8000-000000000001'],
              prices: [{ currencyCode: 'eur', decimals: 2, value: 1999 }],
              productId: '90000000-0000-4000-8000-000000000001',
              sku: 'SHIRT-S',
              thumbnail: null,
              title: 'Linen shirt S',
            },
          ],
          page: 1,
          pageSize: 5,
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

  describe('StoreCountryPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('StoreCountryPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of countries',
        {
          hasNextPage: false,
          items: [
            {
              countryCode: 'ES',
              currency: {
                code: 'eur',
                decimalDigits: 2,
                name: 'Euro',
                nativeSymbol: '€',
                symbol: '€',
              },
            },
          ],
          page: 1,
          pageSize: 5,
        },
        true,
      ],
      [
        'an empty page',
        { hasNextPage: false, items: [], page: 3, pageSize: 5 },
        true,
      ],
      ['no hasNextPage', { items: [], page: 3, pageSize: 5 }, false],
      [
        'page 0',
        { hasNextPage: false, items: [], page: 0, pageSize: 5 },
        false,
      ],
      [
        'a country with its price region',
        {
          hasNextPage: false,
          items: [
            {
              countryCode: 'ES',
              currency: {
                code: 'eur',
                decimalDigits: 2,
                name: 'Euro',
                nativeSymbol: '€',
                symbol: '€',
              },
              priceRegionId: '80000000-0000-4000-8000-000000000001',
            },
          ],
          page: 1,
          pageSize: 5,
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

  describe('StockLocationPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('StockLocationPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of stock locations',
        {
          items: [
            {
              address: {
                address1: 'Calle de Alcalá 1',
                address2: null,
                city: 'Madrid',
                company: null,
                countryCode: 'ES',
                phone: null,
                postalCode: '28014',
                provinceCode: 'M',
              },
              id: '60000000-0000-4000-8000-000000000001',
              name: 'Madrid warehouse',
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

  describe('TaxClassPage schema', () => {
    let validate: ValidateFunction;

    beforeAll(() => {
      validate = compileComponentSchema('TaxClassPage');
    });

    describe.each<[string, unknown, boolean]>([
      [
        'a page of tax classes',
        {
          items: [
            {
              id: 'c1000000-0000-4000-8000-000000000001',
              name: 'Books',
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
      ['tax-class-not-found'],
      ['tax-class-name-already-used'],
      ['tax-class-in-use'],
      ['tax-zone-not-found'],
      ['tax-zone-in-use'],
      ['tax-not-found'],
      ['tax-in-use'],
      ['tax-relation-cycle'],
      ['tax-rule-not-found'],
      ['tax-rule-rank-already-used'],
      ['tax-requirement-not-found'],
      ['tax-requirement-in-use'],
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
    [
      'FulfillmentSetCreation',
      'a name and a stock location',
      {
        name: 'Shipping',
        stockLocationId: '60000000-0000-4000-8000-000000000001',
      },
      true,
    ],
    [
      'FulfillmentSetCreation',
      'no stock location',
      { name: 'Shipping' },
      false,
    ],
    [
      'FulfillmentSetCreation',
      'an empty name',
      { name: '', stockLocationId: '60000000-0000-4000-8000-000000000001' },
      false,
    ],
    [
      'FulfillmentSetCreation',
      'a name of 129 characters',
      {
        name: 'a'.repeat(129),
        stockLocationId: '60000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'FulfillmentSetCreation',
      'a store id',
      {
        name: 'Shipping',
        stockLocationId: '60000000-0000-4000-8000-000000000001',
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    ['FulfillmentSetUpdate', 'a name', { name: 'Shipping' }, true],
    [
      'FulfillmentSetUpdate',
      'a stock location',
      { stockLocationId: '60000000-0000-4000-8000-000000000001' },
      true,
    ],
    ['FulfillmentSetUpdate', 'no field', {}, false],
    [
      'FulfillmentSetUpdate',
      'a null stock location',
      { stockLocationId: null },
      false,
    ],
    [
      'CartCreation',
      'a store and a country',
      { countryCode: 'ES', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      true,
    ],
    [
      'CartCreation',
      'no country',
      { storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    ['CartCreation', 'no store', { countryCode: 'ES' }, false],
    [
      'CartCreation',
      'an empty store',
      { countryCode: 'ES', storeId: '' },
      false,
    ],
    [
      'CartCreation',
      'a lowercase country code',
      { countryCode: 'es', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'CartCreation',
      'a user',
      {
        countryCode: 'ES',
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        userId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    [
      'CartCreation',
      'a currency',
      {
        countryCode: 'ES',
        currencyCode: 'eur',
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    ['CartUpdate', 'a country', { countryCode: 'ES' }, true],
    [
      'CartUpdate',
      'an address',
      {
        shippingAddress: {
          address1: 'Calle Mayor 1',
          city: 'Madrid',
          countryCode: 'ES',
          firstName: 'Mina',
          lastName: 'Prieto',
          provinceCode: 'M',
        },
      },
      true,
    ],
    [
      'CartUpdate',
      'null addresses',
      { billingAddress: null, shippingAddress: null },
      true,
    ],
    ['CartUpdate', 'no field', {}, false],
    ['CartUpdate', 'a null country', { countryCode: null }, false],
    [
      'CartUpdate',
      'a completion date',
      { completedAt: '2026-12-30T11:00:00.000Z' },
      false,
    ],
    [
      'CartUpdate',
      'a store',
      { storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'CartAddressCreation',
      'the required fields',
      {
        address1: 'Calle Mayor 1',
        city: 'Madrid',
        countryCode: 'ES',
        firstName: 'Mina',
        lastName: 'Prieto',
        provinceCode: 'M',
      },
      true,
    ],
    [
      'CartAddressCreation',
      'null fields',
      {
        address1: 'Oude School 1',
        address2: null,
        city: 'Oranjestad',
        company: null,
        countryCode: 'AW',
        firstName: 'Mina',
        lastName: 'Prieto',
        phone: null,
        postalCode: null,
        provinceCode: null,
      },
      true,
    ],
    [
      'CartAddressCreation',
      'no name',
      {
        address1: 'Calle Mayor 1',
        city: 'Madrid',
        countryCode: 'ES',
        provinceCode: 'M',
      },
      false,
    ],
    [
      'CartAddressCreation',
      'no city',
      {
        address1: 'Calle Mayor 1',
        countryCode: 'ES',
        firstName: 'Mina',
        lastName: 'Prieto',
      },
      false,
    ],
    [
      'CartAddressCreation',
      'a first line of 256 characters',
      {
        ...{
          address1: 'Calle Mayor 1',
          city: 'Madrid',
          countryCode: 'ES',
          firstName: 'Mina',
          lastName: 'Prieto',
          provinceCode: 'M',
        },
        address1: 'a'.repeat(256),
      },
      false,
    ],
    [
      'CartAddressCreation',
      'an email',
      {
        ...{
          address1: 'Calle Mayor 1',
          city: 'Madrid',
          countryCode: 'ES',
          firstName: 'Mina',
          lastName: 'Prieto',
          provinceCode: 'M',
        },
        email: 'mina@example.com',
      },
      false,
    ],
    [
      'CartItemCreation',
      'one unit',
      { productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b', quantity: 1 },
      true,
    ],
    [
      'CartItemCreation',
      'the country whose prices the user saw',
      {
        countryCode: 'ES',
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 1,
      },
      true,
    ],
    [
      'CartItemCreation',
      'a country in lower case',
      {
        countryCode: 'es',
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 1,
      },
      false,
    ],
    [
      'CartItemCreation',
      '999 units',
      {
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 999,
      },
      true,
    ],
    [
      'CartItemCreation',
      '1000 units',
      {
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 1000,
      },
      false,
    ],
    [
      'CartItemCreation',
      'no units',
      { productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b', quantity: 0 },
      false,
    ],
    [
      'CartItemCreation',
      'half a unit',
      {
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 0.5,
      },
      false,
    ],
    [
      'CartItemCreation',
      'a product instead of a product variant',
      { productId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b', quantity: 1 },
      false,
    ],
    [
      'CartItemCreation',
      'a price',
      {
        productVariantId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
        quantity: 1,
        unitPrice: 1,
      },
      false,
    ],
    ['CartItemUpdate', 'units', { quantity: 3 }, true],
    ['CartItemUpdate', 'no units', { quantity: 0 }, false],
    ['CartItemUpdate', 'no field', {}, false],
    [
      'CartShippingMethodCreation',
      'a shipping option',
      { shippingOptionId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      true,
    ],
    ['CartShippingMethodCreation', 'no shipping option', {}, false],
    [
      'CartShippingMethodCreation',
      'an amount',
      { amount: 1, shippingOptionId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'StockLocationCreation',
      'only the required fields',
      {
        address: { address1: 'Oude School 1', countryCode: 'AW' },
        name: 'Aruba',
      },
      true,
    ],
    [
      'StockLocationCreation',
      'fields that are null',
      {
        address: {
          address1: 'Calle de Alcalá 1',
          address2: null,
          city: null,
          company: null,
          countryCode: 'ES',
          phone: null,
          postalCode: null,
          provinceCode: 'M',
        },
        name: 'Madrid',
      },
      true,
    ],
    ['StockLocationCreation', 'no address', { name: 'Madrid' }, false],
    [
      'StockLocationCreation',
      'no name',
      {
        address: {
          address1: 'Calle de Alcalá 1',
          countryCode: 'ES',
          provinceCode: 'M',
        },
      },
      false,
    ],
    [
      'StockLocationCreation',
      'a store id',
      {
        address: {
          address1: 'Calle de Alcalá 1',
          countryCode: 'ES',
          provinceCode: 'M',
        },
        name: 'Madrid',
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    ['StockLocationUpdate', 'a name', { name: 'Madrid' }, true],
    [
      'StockLocationUpdate',
      'an address',
      {
        address: {
          address1: 'Calle de Alcalá 1',
          countryCode: 'ES',
          provinceCode: 'M',
        },
      },
      true,
    ],
    ['StockLocationUpdate', 'no field', {}, false],
    [
      'StockLocationAddressCreation',
      'a first line of 256 characters',
      { address1: 'a'.repeat(256), countryCode: 'ES' },
      false,
    ],
    [
      'StockLocationAddressCreation',
      'an empty city',
      {
        address1: 'Calle de Alcalá 1',
        city: '',
        countryCode: 'ES',
        provinceCode: 'M',
      },
      false,
    ],
    [
      'StockLocationAddressCreation',
      'a lowercase country code',
      { address1: 'Calle', countryCode: 'es' },
      false,
    ],
    [
      'StockLocationAddressCreation',
      'a province code with its country',
      { address1: 'Calle', countryCode: 'ES', provinceCode: 'ES-M' },
      false,
    ],
    [
      'StockLocationAddressCreation',
      'no country',
      { address1: 'Calle' },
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
    ['TaxClassCreation', 'a name', { name: 'Books' }, true],
    ['TaxClassCreation', 'an empty name', { name: '' }, false],
    [
      'TaxClassCreation',
      'a name of 129 characters',
      { name: 'a'.repeat(129) },
      false,
    ],
    [
      'TaxClassCreation',
      'a store id',
      { name: 'Books', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    ['TaxClassUpdate', 'a name', { name: 'Books' }, true],
    ['TaxClassUpdate', 'an empty name', { name: '' }, false],
    [
      'TaxClassUpdate',
      'a name of 129 characters',
      { name: 'a'.repeat(129) },
      false,
    ],
    [
      'TaxClassUpdate',
      'a store id',
      { name: 'Books', storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b' },
      false,
    ],
    [
      'TaxZoneCreation',
      'an area with only a country',
      { areas: [{ countryCode: 'ES', effect: 'include' }], name: 'Spain' },
      true,
    ],
    [
      'TaxZoneCreation',
      'an area with every kind of postal code and null fields',
      {
        areas: [
          {
            city: null,
            countryCode: 'ES',
            effect: 'include',
            postalCode: null,
            provinceCode: null,
          },
          {
            city: 'Madrid',
            countryCode: 'ES',
            effect: 'exclude',
            postalCode: { type: 'exact', value: '28001' },
            provinceCode: 'M',
          },
          {
            countryCode: 'ES',
            effect: 'exclude',
            postalCode: { type: 'prefix', value: '35' },
          },
          {
            countryCode: 'ES',
            effect: 'exclude',
            postalCode: { from: '38001', to: '38999', type: 'range' },
          },
        ],
        name: 'Spain',
      },
      true,
    ],
    ['TaxZoneCreation', 'no areas', { areas: [], name: 'Spain' }, false],
    [
      'TaxZoneCreation',
      '500 areas',
      {
        areas: Array.from({ length: 500 }, () => ({
          countryCode: 'ES',
          effect: 'include',
        })),
        name: 'Spain',
      },
      true,
    ],
    [
      'TaxZoneCreation',
      '501 areas',
      {
        areas: Array.from({ length: 501 }, () => ({
          countryCode: 'ES',
          effect: 'include',
        })),
        name: 'Spain',
      },
      false,
    ],
    [
      'TaxZoneCreation',
      'an unknown effect',
      { areas: [{ countryCode: 'ES', effect: 'both' }], name: 'Spain' },
      false,
    ],
    ['TaxZoneUpdate', 'only a name', { name: 'Spain' }, true],
    ['TaxZoneUpdate', 'no field', {}, false],
    [
      'TaxZonePage',
      'an area without a city',
      {
        items: [
          {
            areas: [
              {
                countryCode: 'ES',
                effect: 'include',
                postalCode: null,
                provinceCode: null,
              },
            ],
            id: 'c1000000-0000-4000-8000-000000000001',
            name: 'Spain',
            storeId: 'c1000000-0000-4000-8000-000000000001',
          },
        ],
        page: 1,
        pageSize: 10,
      },
      false,
    ],
    [
      'TaxZonePage',
      'an area with every field',
      {
        items: [
          {
            areas: [
              {
                city: null,
                countryCode: 'ES',
                effect: 'include',
                postalCode: null,
                provinceCode: null,
              },
            ],
            id: 'c1000000-0000-4000-8000-000000000001',
            name: 'Spain',
            storeId: 'c1000000-0000-4000-8000-000000000001',
          },
        ],
        page: 1,
        pageSize: 10,
      },
      true,
    ],
    [
      'TaxRequirementCreation',
      'a step without instructions',
      {
        name: 'VAT number',
        scope: 'order',
        steps: [{ actor: 'buyer', name: 'Send it' }],
      },
      true,
    ],
    [
      'TaxRequirementCreation',
      'no steps',
      { name: 'VAT number', scope: 'order' },
      true,
    ],
    ['TaxRequirementCreation', 'no scope', { name: 'VAT number' }, false],
    [
      'TaxRequirementCreation',
      '21 steps',
      {
        name: 'VAT number',
        scope: 'order',
        steps: Array.from({ length: 21 }, () => ({
          actor: 'buyer',
          name: 'Send it',
        })),
      },
      false,
    ],
    ['TaxRequirementUpdate', 'no steps', { steps: [] }, true],
    ['TaxRequirementUpdate', 'a scope', { scope: 'line' }, false],
    [
      'TaxCreation',
      'no relations',
      {
        effect: 'charge',
        name: 'VAT',
        place: 'destination',
        rounding: { level: 'line', mode: 'half-up' },
        scope: 'line',
        taxZoneId: 'c1000000-0000-4000-8000-000000000001',
      },
      true,
    ],
    [
      'TaxCreation',
      '20 relations',
      {
        effect: 'charge',
        name: 'VAT',
        place: 'destination',
        relations: Array.from({ length: 20 }, () => ({
          conditions: [],
          kind: 'base-includes',
          relatedTaxId: 'c1000000-0000-4000-8000-000000000001',
        })),
        rounding: { level: 'line', mode: 'half-up' },
        scope: 'line',
        taxZoneId: 'c1000000-0000-4000-8000-000000000001',
      },
      true,
    ],
    [
      'TaxCreation',
      '21 relations',
      {
        effect: 'charge',
        name: 'VAT',
        place: 'destination',
        relations: Array.from({ length: 21 }, () => ({
          conditions: [],
          kind: 'base-includes',
          relatedTaxId: 'c1000000-0000-4000-8000-000000000001',
        })),
        rounding: { level: 'line', mode: 'half-up' },
        scope: 'line',
        taxZoneId: 'c1000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    [
      'TaxCreation',
      'an unknown rounding mode',
      {
        effect: 'charge',
        name: 'VAT',
        place: 'destination',
        rounding: { level: 'line', mode: 'nearest' },
        scope: 'line',
        taxZoneId: 'c1000000-0000-4000-8000-000000000001',
      },
      false,
    ],
    ['TaxUpdate', 'no relations', { relations: [] }, true],
    ['TaxUpdate', 'a scope', { scope: 'order' }, false],
    [
      'TaxRuleCreation',
      'only a name, a rank and a treatment',
      {
        name: 'General',
        rank: 10,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      true,
    ],
    [
      'TaxRuleCreation',
      'every kind of condition',
      {
        match: {
          conditions: [
            { buyerKind: 'business', type: 'buyer-kind' },
            {
              supplyKinds: ['delivery', 'on-site', 'remote'],
              type: 'supply-kind',
            },
            {
              isNegated: false,
              place: 'destination',
              taxZoneIds: ['c1000000-0000-4000-8000-000000000001'],
              type: 'place',
            },
            {
              firstPlace: 'seller',
              isNegated: true,
              level: 'country',
              secondPlace: 'destination',
              type: 'same-place',
            },
            {
              currencyCode: 'eur',
              range: { to: { decimals: 0, value: 150 } },
              type: 'order-amount',
            },
            {
              key: 'cost',
              subject: 'line',
              test: { isPresent: true, type: 'presence' },
              type: 'attribute',
            },
            {
              key: 'reused',
              subject: 'line',
              test: { flag: true, type: 'flag' },
              type: 'attribute',
            },
            {
              key: 'age',
              subject: 'buyer',
              test: {
                range: { from: { decimals: 0, value: 18 }, to: null },
                type: 'number',
              },
              type: 'attribute',
            },
            {
              key: 'scheme',
              subject: 'buyer',
              test: { isNegated: false, type: 'text', values: ['recargo'] },
              type: 'attribute',
            },
          ],
        },
        name: 'General',
        rank: 10,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
        validity: { from: '2027-01-01', to: null },
      },
      true,
    ],
    [
      'TaxRuleCreation',
      '21 conditions',
      {
        match: {
          conditions: Array.from({ length: 21 }, () => ({
            buyerKind: 'business',
            type: 'buyer-kind',
          })),
        },
        name: 'General',
        rank: 10,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      false,
    ],
    [
      'TaxRuleCreation',
      '51 tax classes',
      {
        match: {
          taxClassIds: Array.from(
            { length: 51 },
            () => 'c1000000-0000-4000-8000-000000000001',
          ),
        },
        name: 'General',
        rank: 10,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      false,
    ],
    [
      'TaxRuleCreation',
      'a date with a time',
      {
        name: 'General',
        rank: 10,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
        validity: { from: '2027-01-01T00:00:00Z' },
      },
      false,
    ],
    [
      'TaxRuleCreation',
      'a rank over 32 bits',
      {
        name: 'General',
        rank: 4294967296,
        treatment: {
          formula: {
            rate: { rate: { decimals: 2, value: 4 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      false,
    ],
    [
      'TaxRuleUpdate',
      '50 brackets',
      {
        treatment: {
          formula: {
            rate: {
              brackets: Array.from({ length: 50 }, () => ({
                from: { decimals: 0, value: 0 },
                rate: { decimals: 2, value: 4 },
              })),
              currencyCode: 'eur',
              mode: 'slice',
              type: 'brackets',
            },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      true,
    ],
    [
      'TaxRuleUpdate',
      '51 brackets',
      {
        treatment: {
          formula: {
            rate: {
              brackets: Array.from({ length: 51 }, () => ({
                from: { decimals: 0, value: 0 },
                rate: { decimals: 2, value: 4 },
              })),
              currencyCode: 'eur',
              mode: 'slice',
              type: 'brackets',
            },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      false,
    ],
    [
      'TaxRuleUpdate',
      'an amount for each unit',
      {
        treatment: {
          formula: {
            amount: { decimals: 2, value: 5 },
            currencyCode: 'eur',
            type: 'unit',
          },
          type: 'taxed',
        },
      },
      true,
    ],
    [
      'TaxRuleUpdate',
      'an order fee',
      {
        treatment: {
          formula: {
            amount: { decimals: 2, value: 31 },
            currencyCode: 'usd',
            type: 'order-fee',
          },
          type: 'taxed',
        },
      },
      true,
    ],
    [
      'TaxRuleUpdate',
      'an untaxed treatment without a reason',
      { treatment: { category: 'reverse-charge', type: 'untaxed' } },
      true,
    ],
    [
      'TaxRuleUpdate',
      'a treatment that follows the items',
      { treatment: { type: 'follow-items' } },
      true,
    ],
    [
      'TaxRuleUpdate',
      'a rate with 9 decimals',
      {
        treatment: {
          formula: {
            rate: { rate: { decimals: 9, value: 1 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
      },
      false,
    ],
    [
      'TaxRuleUpdate',
      'an unknown treatment',
      { treatment: { type: 'free' } },
      false,
    ],
    ['TaxRuleUpdate', 'no field', {}, false],
    [
      'TaxRuleUpdate',
      'a tax id',
      { taxId: 'c1000000-0000-4000-8000-000000000001' },
      false,
    ],
    [
      'PriceRegionCreation',
      'every field',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
      true,
    ],
    [
      'PriceRegionCreation',
      'no country codes',
      { currencyCode: 'eur', name: 'Eurozone', pricesIncludeTax: true },
      false,
    ],
    [
      'PriceRegionCreation',
      'empty country codes',
      {
        countryCodes: [],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'a repeated country code',
      {
        countryCodes: ['ES', 'ES'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'a lowercase country code',
      {
        countryCodes: ['es'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'no currency code',
      { countryCodes: ['ES', 'FR'], name: 'Eurozone', pricesIncludeTax: true },
      false,
    ],
    [
      'PriceRegionCreation',
      'an uppercase currency code',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'EUR',
        name: 'Eurozone',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'a store id',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'Eurozone',
        pricesIncludeTax: true,
        storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'no name',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'an empty name',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: '',
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'a name of 129 characters',
      {
        countryCodes: ['ES', 'FR'],
        currencyCode: 'eur',
        name: 'a'.repeat(129),
        pricesIncludeTax: true,
      },
      false,
    ],
    [
      'PriceRegionCreation',
      'prices without taxes',
      {
        countryCodes: ['US'],
        currencyCode: 'usd',
        name: 'United States',
        pricesIncludeTax: false,
      },
      true,
    ],
    [
      'PriceRegionCreation',
      'no answer to whether its prices include taxes',
      { countryCodes: ['ES', 'FR'], currencyCode: 'eur', name: 'Eurozone' },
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
    [
      'PriceRegionUpdate',
      'only whether its prices include taxes',
      { pricesIncludeTax: false },
      true,
    ],
    ['PriceRegionUpdate', 'an empty name', { name: '' }, false],
    ['PriceRegionUpdate', 'no fields', {}, false],
    [
      'PriceRegionUpdate',
      'null for whether its prices include taxes',
      { pricesIncludeTax: null },
      false,
    ],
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
