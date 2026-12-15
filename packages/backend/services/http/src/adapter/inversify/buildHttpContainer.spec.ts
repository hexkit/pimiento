import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  AccessTokenInputPort,
  EnvironmentService,
  UserManagementInputPort,
} from '@pimiento/backend-auth-application';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { SendMailCommand } from '@pimiento/backend-mail-application';
import {
  EnvironmentService as StoreEnvironmentService,
  StoreManagementInputPort,
} from '@pimiento/backend-store-application';
import { type Container, type Newable } from 'inversify';

import { HttpEnvironmentService } from '../../env/application/services/HttpEnvironmentService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpErrorFilter } from '../../problems/adapter/http/filters/ProblemHttpErrorFilter.js';
import { StoreHttpController } from '../../stores/adapter/http/controllers/StoreHttpController.js';
import { AuthenticationHttpController } from '../../users/adapter/http/controllers/AuthenticationHttpController.js';
import { EmailVerificationHttpController } from '../../users/adapter/http/controllers/EmailVerificationHttpController.js';
import { EmailVerificationRequestHttpController } from '../../users/adapter/http/controllers/EmailVerificationRequestHttpController.js';
import { UserHttpController } from '../../users/adapter/http/controllers/UserHttpController.js';
import { buildHttpContainer } from './buildHttpContainer.js';

const { envFileMock } = vitest.hoisted(() => ({
  envFileMock: vitest.fn(),
}));

vitest.mock(import('@inversifyjs/config-dotenv'), () => ({
  envFile: envFileMock,
}));

const ENV_FILE_FIXTURE: Readonly<Record<string, string>> = {
  PIMIENTO_AUTH_DATABASE_URL:
    'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
  PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: 'http://localhost:5173/verify-email',
  PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
  PIMIENTO_AUTH_GRPC_PORT: '50053',
  PIMIENTO_AUTH_OAUTH_ISSUERS: '',
  PIMIENTO_AUTH_PASSWORD_RESET_URL: 'http://localhost:5173/reset-password',
  PIMIENTO_AUTH_REDIS_URL: 'redis://127.0.0.1:6379',
  PIMIENTO_HTTP_ALLOWED_ORIGINS: 'https://app.example.com',
  PIMIENTO_HTTP_FORWARDING_SECRETS: 'storefront-forwarding-secret-0123456789',
  PIMIENTO_HTTP_HOST: '127.0.0.1',
  PIMIENTO_HTTP_PORT: '20021',
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: '1',
  PIMIENTO_MAIL_FROM_ADDRESS: 'no-reply@pimiento.test',
  PIMIENTO_MAIL_FROM_NAME: 'Pimiento',
  PIMIENTO_MAIL_SMTP_URL: 'smtp://127.0.0.1:1025',
  PIMIENTO_STORE_DATABASE_URL:
    'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_store',
  PIMIENTO_STORE_GRPC_HOST: '127.0.0.1',
  PIMIENTO_STORE_GRPC_PORT: '50054',
};
const mailSmtpTransporterIdentifier: symbol = Symbol.for(
  'mail.SmtpTransporter',
);
const PROCESS_HTTP_PORT: string = '8999';
const PROCESS_GRPC_PORT: string = '50999';
const PROCESS_STORE_DATABASE_URL: string =
  'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_store_process';

describe(buildHttpContainer, () => {
  describe('when called', () => {
    let loggerMock: Mocked<Pick<Logger, 'error'>>;
    let container: Container;
    let sendMailMock: ReturnType<typeof vitest.fn>;

    beforeAll(async () => {
      for (const name of Object.keys(ENV_FILE_FIXTURE)) {
        vitest.stubEnv(name, undefined);
      }

      vitest.stubEnv('PIMIENTO_AUTH_GRPC_PORT', PROCESS_GRPC_PORT);
      vitest.stubEnv('PIMIENTO_HTTP_PORT', PROCESS_HTTP_PORT);
      vitest.stubEnv('PIMIENTO_STORE_DATABASE_URL', PROCESS_STORE_DATABASE_URL);

      envFileMock.mockReturnValueOnce({
        load: async (): Promise<Record<string, string>> => ({
          ...ENV_FILE_FIXTURE,
        }),
      });

      loggerMock = {
        error: vitest.fn(),
      };

      container = await buildHttpContainer(loggerMock as unknown as Logger);

      sendMailMock = vitest.fn(async () => ({
        accepted: ['jsmith@example.com'],
        rejected: [],
      }));

      container.unbind(mailSmtpTransporterIdentifier);
      container.bind(mailSmtpTransporterIdentifier).toConstantValue({
        close: vitest.fn(),
        sendMail: sendMailMock,
      });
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

    it('should bind AuthenticationHttpController as a singleton', () => {
      const firstBinding: AuthenticationHttpController = container.get(
        AuthenticationHttpController,
      );

      expect(firstBinding).toBeInstanceOf(AuthenticationHttpController);
      expect(container.get(AuthenticationHttpController)).toBe(firstBinding);
    });

    it('should bind UserHttpController as a singleton', () => {
      const firstBinding: UserHttpController =
        container.get(UserHttpController);

      expect(firstBinding).toBeInstanceOf(UserHttpController);
      expect(container.get(UserHttpController)).toBe(firstBinding);
    });

    it.each<[string, Newable<object>]>([
      ['EmailVerificationHttpController', EmailVerificationHttpController],
      ['StoreHttpController', StoreHttpController],
      ['StoreManagementInputPort', StoreManagementInputPort],
      [
        'EmailVerificationRequestHttpController',
        EmailVerificationRequestHttpController,
      ],
    ])(
      'should bind %s as a singleton',
      (_: string, serviceIdentifier: Newable<object>) => {
        const firstBinding: object = container.get(serviceIdentifier);

        expect(firstBinding).toBeInstanceOf(serviceIdentifier);
        expect(container.get(serviceIdentifier)).toBe(firstBinding);
      },
    );

    it('should bind ProblemHttpErrorFilter as a singleton', () => {
      const firstBinding: ProblemHttpErrorFilter = container.get(
        ProblemHttpErrorFilter,
      );

      expect(firstBinding).toBeInstanceOf(ProblemHttpErrorFilter);
      expect(container.get(ProblemHttpErrorFilter)).toBe(firstBinding);
    });

    it('should bind AccessTokenInputPort as a singleton', () => {
      const firstBinding: AccessTokenInputPort =
        container.get(AccessTokenInputPort);

      expect(firstBinding).toBeInstanceOf(AccessTokenInputPort);
      expect(container.get(AccessTokenInputPort)).toBe(firstBinding);
    });

    it('should not bind UserManagementInputPort', () => {
      expect(container.isBound(UserManagementInputPort)).toBe(false);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);

      expect(container.get(commandBusIdentifier)).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);

      expect(container.get(eventBusIdentifier)).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);

      expect(container.get(queryBusIdentifier)).toBe(firstBinding);
    });

    it('should let a process variable override the .env value of the application environment', () => {
      expect(container.get(EnvironmentService).get().grpcPort).toBe(
        PROCESS_GRPC_PORT,
      );
    });

    it('should let a process variable override the .env value of the store environment', () => {
      expect(container.get(StoreEnvironmentService).get()).toStrictEqual({
        databaseUrl: PROCESS_STORE_DATABASE_URL,
        grpcHost: '127.0.0.1',
        grpcPort: '50054',
      });
    });

    it('should let a process variable override the .env value of the HTTP environment', () => {
      expect(container.get(HttpEnvironmentService).get()).toStrictEqual({
        allowedOrigins: ['https://app.example.com'],
        forwardingSecrets: ['storefront-forwarding-secret-0123456789'],
        host: '127.0.0.1',
        port: Number(PROCESS_HTTP_PORT),
        trustProxyHops: 1,
      });
    });

    describe('when a SendMailCommand is sent on the process command bus', () => {
      beforeAll(async () => {
        await container.get<CommandBus>(commandBusIdentifier).send(
          new SendMailCommand({
            id: '40000000-0000-4000-8000-000000000001',
            subject: 'Verify your email address',
            text: 'Open the link below to verify your email address.',
            to: 'jsmith@example.com',
          }),
        );
      });

      it('should send one mail through the mail transporter', () => {
        expect(sendMailMock).toHaveBeenCalledTimes(1);
      });
    });
  });
});
