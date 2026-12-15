import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { EventEmitter } from 'node:events';
import { type AddressInfo } from 'node:net';

import { type ServerType } from '@hono/node-server';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment,
  EnvironmentService,
} from '@pimiento/backend-auth-application';
import { EnvironmentInvalidError } from '@pimiento/backend-env';
import {
  type Environment as MailEnvironment,
  EnvironmentService as MailEnvironmentService,
} from '@pimiento/backend-mail-application';
import {
  type Environment as StoreEnvironment,
  EnvironmentService as StoreEnvironmentService,
} from '@pimiento/backend-store-application';
import { type Hono } from 'hono';
import { type Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { type StartedHttpServer, startHttpServer } from './startHttpServer.js';

const { buildHttpAppMock, buildHttpContainerMock, serveMock } = vitest.hoisted(
  () => ({
    buildHttpAppMock: vitest.fn(),
    buildHttpContainerMock: vitest.fn(),
    serveMock: vitest.fn(),
  }),
);

vitest.mock(import('../adapter/inversify/buildHttpContainer.js'), () => ({
  buildHttpContainer: buildHttpContainerMock,
}));

vitest.mock(import('./buildHttpApp.js'), () => ({
  buildHttpApp: buildHttpAppMock,
}));

vitest.mock(import('@hono/node-server'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    serve: serveMock as unknown as (typeof actual)['serve'],
  };
});

const ENVIRONMENT: Environment = {
  databaseUrl: 'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
  emailVerificationUrl: 'http://localhost:5173/verify-email',
  grpcHost: '127.0.0.1',
  grpcPort: '50053',
  oauthIssuers: [],
  passwordResetUrl: 'http://localhost:5173/reset-password',
  redisUrl: 'redis://127.0.0.1:6379',
};

const MAIL_ENVIRONMENT: MailEnvironment = {
  fromAddress: 'no-reply@pimiento.test',
  fromName: 'Pimiento',
  smtpUrl: 'smtp://127.0.0.1:1025',
};

const STORE_ENVIRONMENT: StoreEnvironment = {
  databaseUrl: 'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_store',
  grpcHost: '127.0.0.1',
  grpcPort: '50054',
};

class ServerStub extends EventEmitter {
  constructor(private readonly port: number) {
    super();
  }

  public address(): AddressInfo {
    return {
      address: '127.0.0.1',
      family: 'IPv4',
      port: this.port,
    };
  }
}

function createContainer(
  getEnvironment: () => Environment,
  getHttpEnvironment: () => HttpEnvironment,
  getMailEnvironment: () => MailEnvironment = (): MailEnvironment =>
    MAIL_ENVIRONMENT,
  getStoreEnvironment: () => StoreEnvironment = (): StoreEnvironment =>
    STORE_ENVIRONMENT,
): Container {
  return {
    get: (serviceIdentifier: unknown): unknown => {
      if (serviceIdentifier === EnvironmentService) {
        return {
          get: getEnvironment,
        };
      }

      if (serviceIdentifier === HttpEnvironmentService) {
        return {
          get: getHttpEnvironment,
        };
      }

      if (serviceIdentifier === MailEnvironmentService) {
        return {
          get: getMailEnvironment,
        };
      }

      if (serviceIdentifier === StoreEnvironmentService) {
        return {
          get: getStoreEnvironment,
        };
      }

      throw new Error('Unexpected service identifier');
    },
  } as unknown as Container;
}

function emitInBackground(
  server: EventEmitter,
  eventName: string,
  ...args: unknown[]
): void {
  setImmediate(() => {
    server.emit(eventName, ...args);
  });
}

describe(startHttpServer, () => {
  let loggerMock: Mocked<Pick<Logger, 'error' | 'info'>>;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
      info: vitest.fn(),
    };
  });

  describe('having a valid environment', () => {
    let appFixture: Hono;
    let httpEnvironmentFixture: HttpEnvironment;

    beforeAll(() => {
      appFixture = {
        fetch: vitest.fn(),
      } as unknown as Hono;
      httpEnvironmentFixture = HttpEnvironmentFixtures.any;
    });

    describe('when called, and the server listens', () => {
      const boundPort: number = 43127;
      let container: Container;
      let serverStub: ServerStub;
      let result: StartedHttpServer;

      beforeAll(async () => {
        container = createContainer(
          (): Environment => ENVIRONMENT,
          (): HttpEnvironment => httpEnvironmentFixture,
        );
        serverStub = new ServerStub(boundPort);

        buildHttpContainerMock.mockResolvedValueOnce(container);
        buildHttpAppMock.mockResolvedValueOnce(appFixture);
        serveMock.mockImplementationOnce((): ServerStub => {
          emitInBackground(serverStub, 'listening');

          return serverStub;
        });

        result = await startHttpServer(loggerMock as unknown as Logger);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call buildHttpContainer()', () => {
        expect(buildHttpContainerMock).toHaveBeenCalledExactlyOnceWith(
          loggerMock,
        );
      });

      it('should call buildHttpApp()', () => {
        expect(buildHttpAppMock).toHaveBeenCalledExactlyOnceWith(
          container,
          httpEnvironmentFixture,
          loggerMock,
        );
      });

      it('should call serve()', () => {
        expect(serveMock).toHaveBeenCalledExactlyOnceWith({
          fetch: appFixture.fetch,
          hostname: httpEnvironmentFixture.host,
          port: httpEnvironmentFixture.port,
        });
      });

      it('should return a StartedHttpServer', () => {
        const expected: StartedHttpServer = {
          host: httpEnvironmentFixture.host,
          port: boundPort,
          server: serverStub as unknown as ServerType,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and the server fails to listen', () => {
      let listenError: Error;
      let thrown: unknown;

      beforeAll(async () => {
        const serverStub: ServerStub = new ServerStub(0);

        listenError = new Error('listen EADDRINUSE: address already in use');

        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer(
            (): Environment => ENVIRONMENT,
            (): HttpEnvironment => httpEnvironmentFixture,
          ),
        );
        buildHttpAppMock.mockResolvedValueOnce(appFixture);
        serveMock.mockImplementationOnce((): ServerStub => {
          emitInBackground(serverStub, 'error', listenError);

          return serverStub;
        });

        try {
          await startHttpServer(loggerMock as unknown as Logger);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call serve()', () => {
        expect(serveMock).toHaveBeenCalledExactlyOnceWith({
          fetch: appFixture.fetch,
          hostname: httpEnvironmentFixture.host,
          port: httpEnvironmentFixture.port,
        });
      });

      it('should reject with the listen error', () => {
        expect(thrown).toBe(listenError);
      });
    });
  });

  describe('having an invalid application environment', () => {
    describe('when called', () => {
      let environmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        environmentError = new EnvironmentInvalidError(
          'PIMIENTO_AUTH_OAUTH_ISSUERS entry 1 is invalid: the issuer is not an https URL',
        );

        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer(
            (): Environment => {
              throw environmentError;
            },
            (): HttpEnvironment => HttpEnvironmentFixtures.any,
          ),
        );

        try {
          await startHttpServer(loggerMock as unknown as Logger);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call buildHttpApp()', () => {
        expect(buildHttpAppMock).not.toHaveBeenCalled();
      });

      it('should not call serve()', () => {
        expect(serveMock).not.toHaveBeenCalled();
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

        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer(
            (): Environment => ENVIRONMENT,
            (): HttpEnvironment => HttpEnvironmentFixtures.any,
            (): MailEnvironment => {
              throw mailEnvironmentError;
            },
          ),
        );

        try {
          await startHttpServer(loggerMock as unknown as Logger);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call buildHttpApp()', () => {
        expect(buildHttpAppMock).not.toHaveBeenCalled();
      });

      it('should not call serve()', () => {
        expect(serveMock).not.toHaveBeenCalled();
      });

      it('should reject with the mail environment error', () => {
        expect(thrown).toBe(mailEnvironmentError);
      });
    });
  });

  describe('having an invalid store environment', () => {
    describe('when called', () => {
      let storeEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        storeEnvironmentError = new EnvironmentInvalidError(
          'PIMIENTO_STORE_DATABASE_URL is invalid: expected a postgres or postgresql URL',
        );

        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer(
            (): Environment => ENVIRONMENT,
            (): HttpEnvironment => HttpEnvironmentFixtures.any,
            (): MailEnvironment => MAIL_ENVIRONMENT,
            (): StoreEnvironment => {
              throw storeEnvironmentError;
            },
          ),
        );

        try {
          await startHttpServer(loggerMock as unknown as Logger);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call buildHttpApp()', () => {
        expect(buildHttpAppMock).not.toHaveBeenCalled();
      });

      it('should not call serve()', () => {
        expect(serveMock).not.toHaveBeenCalled();
      });

      it('should reject with the store environment error', () => {
        expect(thrown).toBe(storeEnvironmentError);
      });
    });
  });

  describe('having an invalid HTTP environment', () => {
    describe('when called', () => {
      let httpEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        httpEnvironmentError = new EnvironmentInvalidError(
          'PIMIENTO_HTTP_HOST is invalid: expected a non-empty value',
        );

        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer(
            (): Environment => ENVIRONMENT,
            (): HttpEnvironment => {
              throw httpEnvironmentError;
            },
          ),
        );

        try {
          await startHttpServer(loggerMock as unknown as Logger);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call buildHttpApp()', () => {
        expect(buildHttpAppMock).not.toHaveBeenCalled();
      });

      it('should not call serve()', () => {
        expect(serveMock).not.toHaveBeenCalled();
      });

      it('should reject with the HTTP environment error', () => {
        expect(thrown).toBe(httpEnvironmentError);
      });
    });
  });
});
