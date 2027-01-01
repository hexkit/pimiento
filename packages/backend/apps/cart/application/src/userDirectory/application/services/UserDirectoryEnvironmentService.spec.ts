import { beforeAll, describe, expect, it, type Mocked, vitest } from 'vitest';

import { type ConfigService } from '@inversifyjs/config';
import { EnvironmentInvalidError } from '@pimiento/backend-env';

import { type UserDirectoryProcessEnvironment } from '../models/UserDirectoryProcessEnvironment.js';
import { UserDirectoryEnvironmentService } from './UserDirectoryEnvironmentService.js';

function captureError(callback: () => unknown): unknown {
  try {
    callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(UserDirectoryEnvironmentService, () => {
  describe('.get', () => {
    describe.each<[string, string]>([
      ['a user gRPC address', 'localhost:50054'],
      ['a user gRPC address within white space', ' localhost:50054 '],
    ])('having %s', (_: string, addressFixture: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<UserDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_AUTH_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = new UserDirectoryEnvironmentService(configServiceMock).get();
        });

        it('should return the user directory environment', () => {
          expect(result).toStrictEqual({ authGrpcAddress: 'localhost:50054' });
        });
      });
    });

    describe.each<[string, string | undefined]>([
      ['no user gRPC address', undefined],
      ['a blank user gRPC address', '  '],
    ])('having %s', (_: string, addressFixture: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const configServiceMock: Mocked<
            ConfigService<UserDirectoryProcessEnvironment>
          > = {
            get: vitest.fn().mockReturnValue({
              PIMIENTO_CART_AUTH_GRPC_ADDRESS: addressFixture,
            }),
          };

          result = captureError(() =>
            new UserDirectoryEnvironmentService(configServiceMock).get(),
          );
        });

        it('should throw an EnvironmentInvalidError naming the variable', () => {
          expect(result).toStrictEqual(
            new EnvironmentInvalidError(
              'PIMIENTO_CART_AUTH_GRPC_ADDRESS is invalid: expected a non-empty value',
            ),
          );
        });
      });
    });
  });
});
