import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ConfigService } from '@inversifyjs/config';

import { type EnvironmentFromProcessEnvironmentBuilder } from '../builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { EnvironmentService } from './EnvironmentService.js';

describe(EnvironmentService, () => {
  let configServiceMock: Mocked<ConfigService<ProcessEnvironment>>;
  let environmentFromProcessEnvironmentBuilderMock: Mocked<
    Pick<EnvironmentFromProcessEnvironmentBuilder, 'build'>
  >;
  let environmentService: EnvironmentService;

  beforeAll(() => {
    configServiceMock = {
      get: vitest.fn(),
    };
    environmentFromProcessEnvironmentBuilderMock = {
      build: vitest.fn(),
    };

    environmentService = new EnvironmentService(
      configServiceMock,
      environmentFromProcessEnvironmentBuilderMock as unknown as EnvironmentFromProcessEnvironmentBuilder,
    );
  });

  describe('.get', () => {
    describe('when called', () => {
      let environmentFixture: Environment;
      let processEnvironmentFixture: ProcessEnvironment;
      let result: unknown;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_AUTH_DATABASE_URL: 'postgres://localhost:5432/auth',
          PIMIENTO_AUTH_EMAIL_VERIFICATION_URL:
            'http://localhost:5173/verify-email',
          PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
          PIMIENTO_AUTH_GRPC_PORT: '50053',
          PIMIENTO_AUTH_OAUTH_ISSUERS: 'https://accounts.google.com|our-client',
          PIMIENTO_AUTH_PASSWORD_RESET_URL:
            'http://localhost:5173/reset-password',
          PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
        };
        environmentFixture = {
          databaseUrl: processEnvironmentFixture.PIMIENTO_AUTH_DATABASE_URL,
          emailVerificationUrl: 'http://localhost:5173/verify-email',
          grpcHost: processEnvironmentFixture.PIMIENTO_AUTH_GRPC_HOST,
          grpcPort: processEnvironmentFixture.PIMIENTO_AUTH_GRPC_PORT,
          oauthIssuers: [
            {
              clientId: 'our-client',
              issuer: 'https://accounts.google.com',
            },
          ],
          passwordResetUrl: 'http://localhost:5173/reset-password',
          redisUrl: processEnvironmentFixture.PIMIENTO_AUTH_REDIS_URL,
        };

        configServiceMock.get.mockReturnValueOnce(processEnvironmentFixture);
        environmentFromProcessEnvironmentBuilderMock.build.mockReturnValueOnce(
          environmentFixture,
        );

        result = environmentService.get();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call configService.get()', () => {
        expect(configServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call environmentFromProcessEnvironmentBuilder.build()', () => {
        expect(
          environmentFromProcessEnvironmentBuilderMock.build,
        ).toHaveBeenCalledExactlyOnceWith(processEnvironmentFixture);
      });

      it('should return an Environment', () => {
        expect(result).toBe(environmentFixture);
      });
    });
  });
});
