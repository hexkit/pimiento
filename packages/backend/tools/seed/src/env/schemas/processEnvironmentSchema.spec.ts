import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

const PROCESS_ENVIRONMENT_FIXTURE: Record<string, string> = {
  PIMIENTO_SEED_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
  PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS: '127.0.0.1:50051',
  PIMIENTO_SEED_MAILDEV_URL: 'http://127.0.0.1:1080',
  PIMIENTO_SEED_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
  PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
  PIMIENTO_SEED_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
  PIMIENTO_SEED_TAX_GRPC_ADDRESS: '127.0.0.1:50056',
  PIMIENTO_SEED_USER_PASSWORD: 'correct horse battery staple',
};

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            PROCESS_ENVIRONMENT_FIXTURE,
          );
        });

        it('should return the environment', () => {
          expect(result).toStrictEqual({
            data: EnvironmentFixtures.any,
            success: true,
          });
        });
      });
    });

    describe.each<[string, string, string | undefined]>([
      ['a blank auth address', 'PIMIENTO_SEED_AUTH_GRPC_ADDRESS', ' '],
      [
        'no fulfillment address',
        'PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS',
        undefined,
      ],
      [
        'a non http MailDev URL',
        'PIMIENTO_SEED_MAILDEV_URL',
        'ftp://127.0.0.1',
      ],
      ['no price address', 'PIMIENTO_SEED_PRICE_GRPC_ADDRESS', undefined],
      ['no product address', 'PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS', undefined],
      ['no store address', 'PIMIENTO_SEED_STORE_GRPC_ADDRESS', undefined],
      ['no tax address', 'PIMIENTO_SEED_TAX_GRPC_ADDRESS', undefined],
      ['no password', 'PIMIENTO_SEED_USER_PASSWORD', undefined],
      ['a blank password', 'PIMIENTO_SEED_USER_PASSWORD', ''],
      ['a password of 7 characters', 'PIMIENTO_SEED_USER_PASSWORD', '1234567'],
      [
        'a password of 129 characters',
        'PIMIENTO_SEED_USER_PASSWORD',
        'a'.repeat(129),
      ],
    ])(
      'having a process environment with %s',
      (_: string, variable: string, value: string | undefined) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = processEnvironmentSchema.safeParse({
              ...PROCESS_ENVIRONMENT_FIXTURE,
              [variable]: value,
            });
          });

          it('should return a failure of that variable', () => {
            expect(result).toMatchObject({
              error: { issues: [{ path: [variable] }] },
              success: false,
            });
          });
        });
      },
    );
  });
});
