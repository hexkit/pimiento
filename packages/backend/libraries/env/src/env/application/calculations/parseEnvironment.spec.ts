import { beforeAll, describe, expect, it } from 'vitest';

import { z } from 'zod';

import { EnvironmentInvalidError } from '../models/EnvironmentInvalidError.js';
import { parseEnvironment } from './parseEnvironment.js';

interface EnvironmentFixture {
  host: string;
  origins: string[];
}

const SCHEMA_FIXTURE: z.ZodType<EnvironmentFixture> = z
  .object({
    HOST: z.string({ error: 'expected a host' }),
    ORIGINS: z.array(z.string({ error: 'expected an origin' }), {
      error: 'expected origins',
    }),
  })
  .transform(
    (processEnvironment: {
      HOST: string;
      ORIGINS: string[];
    }): EnvironmentFixture => ({
      host: processEnvironment.HOST,
      origins: processEnvironment.ORIGINS,
    }),
  );

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(parseEnvironment, () => {
  describe('having a valid process environment', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = parseEnvironment(SCHEMA_FIXTURE, {
          HOST: '127.0.0.1',
          ORIGINS: ['https://app.example.com'],
        });
      });

      it('should return the parsed environment', () => {
        const expected: EnvironmentFixture = {
          host: '127.0.0.1',
          origins: ['https://app.example.com'],
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a process environment with an invalid variable', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = captureError(() =>
          parseEnvironment(SCHEMA_FIXTURE, {
            ORIGINS: [],
          }),
        );
      });

      it('should throw an EnvironmentInvalidError naming the variable', () => {
        expect(result).toStrictEqual(
          new EnvironmentInvalidError('HOST is invalid: expected a host'),
        );
      });
    });
  });

  describe('having a process environment with an invalid list entry', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = captureError(() =>
          parseEnvironment(SCHEMA_FIXTURE, {
            HOST: '127.0.0.1',
            ORIGINS: ['https://app.example.com', 1],
          }),
        );
      });

      it('should throw an EnvironmentInvalidError naming the entry by position', () => {
        expect(result).toStrictEqual(
          new EnvironmentInvalidError(
            'ORIGINS entry 2 is invalid: expected an origin',
          ),
        );
      });
    });
  });

  describe('having a process environment with two invalid variables', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = captureError(() => parseEnvironment(SCHEMA_FIXTURE, {}));
      });

      it('should throw an EnvironmentInvalidError naming every variable', () => {
        expect(result).toStrictEqual(
          new EnvironmentInvalidError(
            'HOST is invalid: expected a host\nORIGINS is invalid: expected origins',
          ),
        );
      });
    });
  });

  describe('having no process environment', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = captureError(() =>
          parseEnvironment(SCHEMA_FIXTURE, undefined),
        );
      });

      it('should throw an EnvironmentInvalidError naming the process environment', () => {
        expect(result).toStrictEqual(
          new EnvironmentInvalidError(
            'The process environment is invalid: Invalid input: expected object, received undefined',
          ),
        );
      });
    });
  });
});
