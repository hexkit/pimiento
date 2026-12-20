import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import {
  AccessTokenServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import {
  StoreManagerServiceClient,
  StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';
import { type Container, type Newable } from 'inversify';

import { HttpEnvironmentService } from '../../env/application/services/HttpEnvironmentService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpErrorFilter } from '../../problems/adapter/http/filters/ProblemHttpErrorFilter.js';
import { StoreHttpController } from '../../stores/adapter/http/controllers/StoreHttpController.js';
import { StoreManagerHttpController } from '../../stores/adapter/http/controllers/StoreManagerHttpController.js';
import { AuthenticationHttpController } from '../../users/adapter/http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../users/adapter/http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../users/adapter/http/controllers/EmailVerificationRequestHttpController.js';
import { PasswordResetHttpController } from '../../users/adapter/http/controllers/PasswordResetHttpController.js';
import { PasswordResetRequestHttpController } from '../../users/adapter/http/controllers/PasswordResetRequestHttpController.js';
import { UserHttpController } from '../../users/adapter/http/controllers/UserHttpController.js';
import { buildHttpContainer } from './buildHttpContainer.js';

const { envFileMock } = vitest.hoisted(() => ({
  envFileMock: vitest.fn(),
}));

vitest.mock(import('@inversifyjs/config-dotenv'), () => ({
  envFile: envFileMock,
}));

const ENV_FILE_FIXTURE: Readonly<Record<string, string>> = {
  PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://app.example.com',
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
  PIMIENTO_HTTP_FORWARDING_SECRETS: 'storefront-forwarding-secret-0123456789',
  PIMIENTO_HTTP_HOST: '127.0.0.1',
  PIMIENTO_HTTP_PORT: '20021',
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: '1',
};
const PROCESS_AUTH_GRPC_ADDRESS: string = 'auth-grpc.internal:50053';
const PROCESS_HTTP_PORT: string = '8999';
const PROCESS_STORE_GRPC_ADDRESS: string = 'store-grpc.internal:50054';

describe(buildHttpContainer, () => {
  describe('when called', () => {
    let loggerMock: Mocked<Pick<Logger, 'error'>>;
    let container: Container;

    beforeAll(async () => {
      for (const name of Object.keys(ENV_FILE_FIXTURE)) {
        vitest.stubEnv(name, undefined);
      }

      vitest.stubEnv(
        'PIMIENTO_HTTP_AUTH_GRPC_ADDRESS',
        PROCESS_AUTH_GRPC_ADDRESS,
      );
      vitest.stubEnv('PIMIENTO_HTTP_PORT', PROCESS_HTTP_PORT);
      vitest.stubEnv(
        'PIMIENTO_HTTP_STORE_GRPC_ADDRESS',
        PROCESS_STORE_GRPC_ADDRESS,
      );

      envFileMock.mockReturnValueOnce({
        load: async (): Promise<Record<string, string>> => ({
          ...ENV_FILE_FIXTURE,
        }),
      });

      loggerMock = {
        error: vitest.fn(),
      };

      container = await buildHttpContainer(loggerMock as unknown as Logger);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should call envFile()', () => {
      expect(envFileMock).toHaveBeenCalledExactlyOnceWith({
        path: ['.env'],
      });
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerMock);
    });

    it.each<[string, Newable<object>]>([
      ['AccessTokenServiceClient', AccessTokenServiceClient],
      ['AuthenticationHttpController', AuthenticationHttpController],
      ['EmailVerificationHttpController', EmailVerificationHttpController],
      [
        'EmailVerificationRequestHttpController',
        EmailVerificationRequestHttpController,
      ],
      ['PasswordResetHttpController', PasswordResetHttpController],
      [
        'PasswordResetRequestHttpController',
        PasswordResetRequestHttpController,
      ],
      ['ProblemHttpErrorFilter', ProblemHttpErrorFilter],
      ['StoreHttpController', StoreHttpController],
      ['StoreManagerHttpController', StoreManagerHttpController],
      ['StoreManagerServiceClient', StoreManagerServiceClient],
      ['StoreServiceClient', StoreServiceClient],
      ['UserHttpController', UserHttpController],
      ['UserSelfServiceClient', UserSelfServiceClient],
    ])(
      'should bind %s as a singleton',
      (_: string, serviceIdentifier: Newable<object>) => {
        const firstBinding: object = container.get(serviceIdentifier);

        expect(firstBinding).toBeInstanceOf(serviceIdentifier);
        expect(container.get(serviceIdentifier)).toBe(firstBinding);
      },
    );

    it('should let a process variable override the .env value of the HTTP environment', () => {
      expect(container.get(HttpEnvironmentService).get()).toStrictEqual({
        allowedOrigins: ['https://app.example.com'],
        authGrpcAddress: PROCESS_AUTH_GRPC_ADDRESS,
        forwardingSecrets: ['storefront-forwarding-secret-0123456789'],
        host: '127.0.0.1',
        port: Number(PROCESS_HTTP_PORT),
        storeGrpcAddress: PROCESS_STORE_GRPC_ADDRESS,
        trustProxyHops: 1,
      });
    });
  });
});
