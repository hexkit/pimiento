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

  describe('info', () => {
    it('should state that the API never creates an admin', () => {
      expect(httpOpenApiObject.info.description).toContain(
        'never creates an admin',
      );
    });
  });
});
