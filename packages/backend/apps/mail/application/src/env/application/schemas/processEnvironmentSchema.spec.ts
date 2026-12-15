import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            PIMIENTO_MAIL_FROM_ADDRESS: 'no-reply@pimiento.test',
            PIMIENTO_MAIL_FROM_NAME: 'Pimiento',
            PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025',
          });
        });

        it('should return an Environment', () => {
          expect(result).toStrictEqual({
            data: EnvironmentFixtures.any,
            success: true,
          });
        });
      });
    });

    describe('having an empty process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({});
        });

        it('should fail on every variable', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): PropertyKey[] => issue.path,
            ),
          ).toStrictEqual([
            ['PIMIENTO_MAIL_FROM_ADDRESS'],
            ['PIMIENTO_MAIL_FROM_NAME'],
            ['PIMIENTO_MAIL_SMTP_URL'],
          ]);
        });
      });
    });
  });
});
