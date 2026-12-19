import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  vitest,
} from 'vitest';

import { type Server } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment as AmqpEnvironment,
  EnvironmentService as AmqpEnvironmentService,
} from '@pimiento/backend-amqp';
import {
  type Environment,
  EnvironmentService,
  SelfServiceAttemptAction,
  type SelfServiceAttemptLimits,
} from '@pimiento/backend-auth-application';
import { EnvironmentInvalidError } from '@pimiento/backend-env';
import {
  type Environment as MailEnvironment,
  EnvironmentService as MailEnvironmentService,
} from '@pimiento/backend-mail';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import {
  type StartedAuthGrpcServer,
  startAuthGrpcServer,
} from './startAuthGrpcServer.js';

interface CapturedBind {
  address: string | undefined;
  credentials: unknown;
}

interface BindAsyncServer {
  bindAsync: (
    address: string,
    credentials: unknown,
    callback: (error: Error | null, boundPort: number) => void,
  ) => void;
  tryShutdown: Mock<(callback: (error?: Error) => void) => void>;
}

interface ContainerOptions {
  readAmqpEnvironment?: () => AmqpEnvironment;
  readMailEnvironment?: () => MailEnvironment;
  unbindAllAsync?: Mock<() => Promise<void>>;
}

const {
  adapterBuildMock,
  adapterConstructorMock,
  buildAuthGrpcContainerMock,
  buildServerCallDurationInterceptorMock,
  createInsecureMock,
  startServerMock,
} = vitest.hoisted(() => {
  const adapterBuildMock = vitest.fn();
  const adapterConstructorMock = vitest.fn(function Adapter(this: {
    build: typeof adapterBuildMock;
  }): void {
    this.build = adapterBuildMock;
  });

  return {
    adapterBuildMock,
    adapterConstructorMock,
    buildAuthGrpcContainerMock: vitest.fn(),
    buildServerCallDurationInterceptorMock: vitest.fn(),
    createInsecureMock: vitest.fn(),
    startServerMock: vitest.fn(),
  };
});

vitest.mock(import('../adapter/inversify/buildAuthGrpcContainer.js'), () => ({
  buildAuthGrpcContainer: buildAuthGrpcContainerMock,
}));

vitest.mock(import('@inversifyjs/grpc-js'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    InversifyGrpcJsAdapter:
      adapterConstructorMock as unknown as (typeof actual)['InversifyGrpcJsAdapter'],
  };
});

vitest.mock(import('@pimiento/backend-grpc'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    buildServerCallDurationInterceptor: buildServerCallDurationInterceptorMock,
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    ServerCredentials: {
      createInsecure: createInsecureMock,
    } as unknown as (typeof actual)['ServerCredentials'],
  };
});

const METRICS_ENVIRONMENT: MetricsEnvironment = {
  host: '0.0.0.0',
  port: 9464,
};
const METER_PROVIDER_FIXTURE: symbol = Symbol();
const SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE: symbol = Symbol();

const MAIL_ENVIRONMENT: MailEnvironment = {
  fromAddress: 'no-reply@pimiento.test',
  fromName: 'Pimiento',
  smtpUrl: 'smtp://127.0.0.1:1025',
};

const AMQP_ENVIRONMENT: AmqpEnvironment = {
  url: {
    host: '127.0.0.1',
    password: 'pimiento',
    port: 5672,
    tls: false,
    username: 'pimiento',
    virtualHost: 'pimiento',
  },
};

const INVALID_AMQP_URL_MESSAGE: string =
  'PIMIENTO_AMQP_URL is invalid: expected an amqp or amqps URL with a user, a password, a host, and a virtual host';

const NO_SELF_SERVICE_ATTEMPT_LIMITS: SelfServiceAttemptLimits = {
  [SelfServiceAttemptAction.emailVerificationByClientAddress]: undefined,
  [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]: undefined,
  [SelfServiceAttemptAction.emailVerificationRequestByEmail]: undefined,
  [SelfServiceAttemptAction.passwordResetByClientAddress]: undefined,
  [SelfServiceAttemptAction.passwordResetRequestByClientAddress]: undefined,
  [SelfServiceAttemptAction.passwordResetRequestByEmail]: undefined,
  [SelfServiceAttemptAction.passwordSignInByEmail]: undefined,
  [SelfServiceAttemptAction.signInByClientAddress]: undefined,
  [SelfServiceAttemptAction.signUpByClientAddress]: undefined,
};

const EVERY_SELF_SERVICE_ATTEMPT_LIMIT: SelfServiceAttemptLimits = {
  [SelfServiceAttemptAction.emailVerificationByClientAddress]: 30,
  [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]: 10,
  [SelfServiceAttemptAction.emailVerificationRequestByEmail]: 3,
  [SelfServiceAttemptAction.passwordResetByClientAddress]: 30,
  [SelfServiceAttemptAction.passwordResetRequestByClientAddress]: 10,
  [SelfServiceAttemptAction.passwordResetRequestByEmail]: 3,
  [SelfServiceAttemptAction.passwordSignInByEmail]: 10,
  [SelfServiceAttemptAction.signInByClientAddress]: 50,
  [SelfServiceAttemptAction.signUpByClientAddress]: 10,
};

const VALID_ENVIRONMENT: Environment = {
  databaseUrl: 'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
  emailVerificationUrl: 'http://localhost:5173/verify-email',
  grpcHost: '127.0.0.1',
  grpcPort: '0',
  oauthIssuers: [],
  passwordResetUrl: 'http://localhost:5173/reset-password',
  redisUrl: 'redis://127.0.0.1:6379',
  selfServiceAttemptLimits: EVERY_SELF_SERVICE_ATTEMPT_LIMIT,
};

function createContainer(
  environment: Environment,
  options: ContainerOptions = {},
): Container {
  const readAmqpEnvironment: () => AmqpEnvironment =
    options.readAmqpEnvironment ?? ((): AmqpEnvironment => AMQP_ENVIRONMENT);
  const readMailEnvironment: () => MailEnvironment =
    options.readMailEnvironment ?? ((): MailEnvironment => MAIL_ENVIRONMENT);

  return {
    get: (serviceIdentifier: unknown): unknown => {
      if (serviceIdentifier === AmqpEnvironmentService) {
        return {
          get: readAmqpEnvironment,
        };
      }

      if (serviceIdentifier === EnvironmentService) {
        return {
          get: (): Environment => environment,
        };
      }

      if (serviceIdentifier === MailEnvironmentService) {
        return {
          get: readMailEnvironment,
        };
      }

      if (serviceIdentifier === MetricsEnvironmentService) {
        return {
          get: (): MetricsEnvironment => METRICS_ENVIRONMENT,
        };
      }

      if (serviceIdentifier === meterProviderIdentifier) {
        return METER_PROVIDER_FIXTURE;
      }

      if (serviceIdentifier === PrometheusExporter) {
        return {
          startServer: startServerMock,
        };
      }

      throw new Error('Unexpected service identifier');
    },
    unbindAllAsync: options.unbindAllAsync ?? vitest.fn(),
  } as unknown as Container;
}

function createContainerWithInvalidEnvironment(
  environmentError: EnvironmentInvalidError,
): Container {
  return {
    get: (): { get: () => Environment } => ({
      get: (): Environment => {
        throw environmentError;
      },
    }),
  } as unknown as Container;
}

function createServer(options: {
  boundPort: number;
  captured: CapturedBind;
  error: Error | null;
  shutdownError?: Error;
}): BindAsyncServer {
  return {
    bindAsync: (
      address: string,
      credentials: unknown,
      callback: (error: Error | null, boundPort: number) => void,
    ): void => {
      options.captured.address = address;
      options.captured.credentials = credentials;
      callback(options.error, options.boundPort);
    },
    tryShutdown: vitest.fn((callback: (error?: Error) => void): void => {
      callback(options.shutdownError);
    }),
  };
}

describe(startAuthGrpcServer, () => {
  let loggerMock: Mocked<Pick<Logger, 'warn'>>;
  let loggerFixture: Logger;

  beforeAll(() => {
    loggerMock = {
      warn: vitest.fn(),
    };
    loggerFixture = loggerMock as unknown as Logger;
  });

  describe('having port 0', () => {
    const credentials: { insecure: true } = {
      insecure: true,
    };
    const environment: Environment = {
      databaseUrl:
        'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
      emailVerificationUrl: 'http://localhost:5173/verify-email',
      grpcHost: '127.0.0.1',
      grpcPort: '0',
      oauthIssuers: [],
      passwordResetUrl: 'http://localhost:5173/reset-password',
      redisUrl: 'redis://127.0.0.1:6379',
      selfServiceAttemptLimits: EVERY_SELF_SERVICE_ATTEMPT_LIMIT,
    };

    describe('when called, and bindAsync succeeds', () => {
      const boundPort: number = 43127;
      let builtServer: Server;
      let captured: CapturedBind;
      let result: StartedAuthGrpcServer;

      beforeAll(async () => {
        captured = {
          address: undefined,
          credentials: undefined,
        };
        builtServer = createServer({
          boundPort,
          captured,
          error: null,
        }) as unknown as Server;

        createInsecureMock.mockReturnValue(credentials);
        buildServerCallDurationInterceptorMock.mockReturnValue(
          SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE,
        );
        startServerMock.mockResolvedValue(undefined);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(builtServer);

        result = await startAuthGrpcServer(loggerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should bind the environment address', () => {
        expect(captured.address).toBe('127.0.0.1:0');
      });

      it('should forward insecure credentials', () => {
        expect(captured.credentials).toBe(credentials);
      });

      it('should return the port supplied to bindAsync', () => {
        expect(result.port).toBe(boundPort);
      });

      it('should return the configured host', () => {
        expect(result.host).toBe(environment.grpcHost);
      });

      it('should build the container with the logger', () => {
        expect(buildAuthGrpcContainerMock).toHaveBeenCalledExactlyOnceWith(
          loggerFixture,
        );
      });

      it('should build the server call duration interceptor with the meter provider', () => {
        expect(
          buildServerCallDurationInterceptorMock,
        ).toHaveBeenCalledExactlyOnceWith(METER_PROVIDER_FIXTURE);
      });

      it('should build the adapter with the logger and the interceptor', () => {
        expect(adapterConstructorMock).toHaveBeenCalledExactlyOnceWith(
          expect.anything(),
          {
            logger: loggerFixture,
            serverOptions: {
              interceptors: [SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE],
            },
          },
        );
      });

      it('should start the metrics server', () => {
        expect(startServerMock).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return the metrics address', () => {
        expect({
          metricsHost: result.metricsHost,
          metricsPort: result.metricsPort,
        }).toStrictEqual({
          metricsHost: METRICS_ENVIRONMENT.host,
          metricsPort: METRICS_ENVIRONMENT.port,
        });
      });

      it('should return the server from the adapter', () => {
        expect(result.server).toBe(builtServer);
      });

      it('should not warn', () => {
        expect(loggerMock.warn).not.toHaveBeenCalled();
      });
    });

    describe('when called, and no self-service attempt limit is set', () => {
      beforeAll(async () => {
        createInsecureMock.mockReturnValue(credentials);
        buildServerCallDurationInterceptorMock.mockReturnValue(
          SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE,
        );
        startServerMock.mockResolvedValue(undefined);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer({
            ...environment,
            selfServiceAttemptLimits: NO_SELF_SERVICE_ATTEMPT_LIMITS,
          }),
        );
        adapterBuildMock.mockResolvedValue(
          createServer({
            boundPort: 0,
            captured: {
              address: undefined,
              credentials: undefined,
            },
            error: null,
          }),
        );

        await startAuthGrpcServer(loggerFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should warn about each unlimited action and its variable', () => {
        expect(loggerMock.warn.mock.calls).toStrictEqual([
          [
            'PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR is not set: emailVerificationByClientAddress attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR is not set: emailVerificationRequestByClientAddress attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR is not set: emailVerificationRequestByEmail attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR is not set: passwordResetByClientAddress attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR is not set: passwordResetRequestByClientAddress attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR is not set: passwordResetRequestByEmail attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES is not set: passwordSignInByEmail attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES is not set: signInByClientAddress attempts are not limited',
          ],
          [
            'PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR is not set: signUpByClientAddress attempts are not limited',
          ],
        ]);
      });
    });

    describe('when called, and the metrics server fails to start', () => {
      const metricsServerError: Error = new Error('listen EADDRINUSE');
      let captured: CapturedBind;
      let thrown: unknown;

      beforeAll(async () => {
        captured = {
          address: undefined,
          credentials: undefined,
        };

        buildServerCallDurationInterceptorMock.mockReturnValue(
          SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE,
        );
        startServerMock.mockRejectedValueOnce(metricsServerError);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(
          createServer({
            boundPort: 0,
            captured,
            error: null,
          }),
        );

        try {
          await startAuthGrpcServer(loggerFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not bind the gRPC server', () => {
        expect(captured.address).toBeUndefined();
      });

      it('should reject with the metrics server error', () => {
        expect(thrown).toBe(metricsServerError);
      });
    });

    describe('when called, and bindAsync fails', () => {
      const bindError: Error = new Error('bind failed');
      let captured: CapturedBind;
      let thrown: unknown;

      beforeAll(async () => {
        captured = {
          address: undefined,
          credentials: undefined,
        };

        createInsecureMock.mockReturnValue(credentials);
        buildServerCallDurationInterceptorMock.mockReturnValue(
          SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE,
        );
        startServerMock.mockResolvedValue(undefined);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(
          createServer({
            boundPort: 0,
            captured,
            error: bindError,
          }),
        );

        try {
          await startAuthGrpcServer(loggerFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should forward the environment address', () => {
        expect(captured.address).toBe('127.0.0.1:0');
      });

      it('should reject with the bind error', () => {
        expect(thrown).toBe(bindError);
      });
    });
  });

  describe('having an invalid environment', () => {
    describe('when called', () => {
      let environmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        environmentError = new EnvironmentInvalidError(
          'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: the issuer is not an https URL',
        );

        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainerWithInvalidEnvironment(environmentError),
        );

        try {
          await startAuthGrpcServer(loggerFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not build the gRPC server', () => {
        expect(adapterBuildMock).not.toHaveBeenCalled();
      });

      it('should reject with the environment error', () => {
        expect(thrown).toBe(environmentError);
      });
    });
  });

  describe('having an invalid mail environment', () => {
    describe('when called', () => {
      let mailEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        mailEnvironmentError = new EnvironmentInvalidError(
          'PIMIENTO_MAIL_SMTP_URL is invalid',
        );

        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(
            {
              databaseUrl:
                'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
              emailVerificationUrl: 'http://localhost:5173/verify-email',
              grpcHost: '127.0.0.1',
              grpcPort: '0',
              oauthIssuers: [],
              passwordResetUrl: 'http://localhost:5173/reset-password',
              redisUrl: 'redis://127.0.0.1:6379',
              selfServiceAttemptLimits: EVERY_SELF_SERVICE_ATTEMPT_LIMIT,
            },
            {
              readMailEnvironment: (): MailEnvironment => {
                throw mailEnvironmentError;
              },
            },
          ),
        );

        try {
          await startAuthGrpcServer(loggerFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not build the gRPC server', () => {
        expect(adapterBuildMock).not.toHaveBeenCalled();
      });

      it('should reject with the mail environment error', () => {
        expect(thrown).toBe(mailEnvironmentError);
      });
    });
  });
  describe('having an invalid AMQP environment', () => {
    describe('when called', () => {
      let amqpEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        amqpEnvironmentError = new EnvironmentInvalidError(
          INVALID_AMQP_URL_MESSAGE,
        );

        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(VALID_ENVIRONMENT, {
            readAmqpEnvironment: (): AmqpEnvironment => {
              throw amqpEnvironmentError;
            },
          }),
        );

        try {
          await startAuthGrpcServer(loggerFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not build the gRPC server', () => {
        expect(adapterBuildMock).not.toHaveBeenCalled();
      });

      it('should reject with the AMQP environment error', () => {
        expect(thrown).toBe(amqpEnvironmentError);
      });

      it('should reject with a message without the URL', () => {
        expect((thrown as EnvironmentInvalidError).message).not.toMatch(
          /amqp:\/\//,
        );
      });
    });
  });

  describe('having a started server', () => {
    describe('when stop() is called', () => {
      let server: BindAsyncServer;
      let unbindAllAsyncMock: Mock<() => Promise<void>>;
      let result: unknown;

      beforeAll(async () => {
        server = createServer({
          boundPort: 0,
          captured: {
            address: undefined,
            credentials: undefined,
          },
          error: null,
        });
        unbindAllAsyncMock = vitest.fn(async (): Promise<void> => undefined);

        createInsecureMock.mockReturnValue({});
        startServerMock.mockResolvedValue(undefined);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(VALID_ENVIRONMENT, {
            unbindAllAsync: unbindAllAsyncMock,
          }),
        );
        adapterBuildMock.mockResolvedValue(server);

        const started: StartedAuthGrpcServer =
          await startAuthGrpcServer(loggerFixture);

        result = await started.stop();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call server.tryShutdown()', () => {
        expect(server.tryShutdown).toHaveBeenCalledTimes(1);
      });

      it('should call container.unbindAllAsync()', () => {
        expect(unbindAllAsyncMock).toHaveBeenCalledExactlyOnceWith();
      });

      it('should shut the server down before unbinding the container', () => {
        expect(server.tryShutdown.mock.invocationCallOrder[0]).toBeLessThan(
          unbindAllAsyncMock.mock.invocationCallOrder[0] as number,
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when stop() is called, and server.tryShutdown() fails', () => {
      let shutdownError: Error;
      let unbindAllAsyncMock: Mock<() => Promise<void>>;
      let thrown: unknown;

      beforeAll(async () => {
        shutdownError = new Error('shutdown failed');
        unbindAllAsyncMock = vitest.fn(async (): Promise<void> => undefined);

        createInsecureMock.mockReturnValue({});
        startServerMock.mockResolvedValue(undefined);
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(VALID_ENVIRONMENT, {
            unbindAllAsync: unbindAllAsyncMock,
          }),
        );
        adapterBuildMock.mockResolvedValue(
          createServer({
            boundPort: 0,
            captured: {
              address: undefined,
              credentials: undefined,
            },
            error: null,
            shutdownError,
          }),
        );

        const started: StartedAuthGrpcServer =
          await startAuthGrpcServer(loggerFixture);

        try {
          await started.stop();
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should reject with the shutdown error', () => {
        expect(thrown).toBe(shutdownError);
      });

      it('should not call container.unbindAllAsync()', () => {
        expect(unbindAllAsyncMock).not.toHaveBeenCalled();
      });
    });
  });
});
