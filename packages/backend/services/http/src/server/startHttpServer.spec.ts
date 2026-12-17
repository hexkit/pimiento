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
import { EnvironmentInvalidError } from '@pimiento/backend-env';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Hono } from 'hono';
import { type Container } from 'inversify';

import { HttpEnvironmentFixtures } from '../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { type StartedHttpServer, startHttpServer } from './startHttpServer.js';

const { buildHttpAppMock, buildHttpContainerMock, serveMock, startServerMock } =
  vitest.hoisted(() => ({
    buildHttpAppMock: vitest.fn(),
    buildHttpContainerMock: vitest.fn(),
    serveMock: vitest.fn(),
    startServerMock: vitest.fn(),
  }));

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

const METRICS_ENVIRONMENT: MetricsEnvironment = {
  host: '0.0.0.0',
  port: 9464,
};

class ServerStub extends EventEmitter {
  readonly #port: number;

  constructor(port: number) {
    super();

    this.#port = port;
  }

  public address(): AddressInfo {
    return {
      address: '127.0.0.1',
      family: 'IPv4',
      port: this.#port,
    };
  }
}

function createContainer(getHttpEnvironment: () => HttpEnvironment): Container {
  return {
    get: (serviceIdentifier: unknown): unknown => {
      if (serviceIdentifier === HttpEnvironmentService) {
        return {
          get: getHttpEnvironment,
        };
      }

      if (serviceIdentifier === MetricsEnvironmentService) {
        return {
          get: (): MetricsEnvironment => METRICS_ENVIRONMENT,
        };
      }

      if (serviceIdentifier === PrometheusExporter) {
        return {
          startServer: startServerMock,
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
          (): HttpEnvironment => httpEnvironmentFixture,
        );
        serverStub = new ServerStub(boundPort);

        startServerMock.mockResolvedValueOnce(undefined);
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

      it('should start the metrics server', () => {
        expect(startServerMock).toHaveBeenCalledExactlyOnceWith();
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
          metricsHost: METRICS_ENVIRONMENT.host,
          metricsPort: METRICS_ENVIRONMENT.port,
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

        startServerMock.mockResolvedValueOnce(undefined);
        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer((): HttpEnvironment => httpEnvironmentFixture),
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

  describe('having a metrics port in use', () => {
    describe('when called', () => {
      let metricsServerError: Error;
      let thrown: unknown;

      beforeAll(async () => {
        metricsServerError = new Error(
          'listen EADDRINUSE: address already in use',
        );

        startServerMock.mockRejectedValueOnce(metricsServerError);
        buildHttpContainerMock.mockResolvedValueOnce(
          createContainer((): HttpEnvironment => HttpEnvironmentFixtures.any),
        );
        buildHttpAppMock.mockResolvedValueOnce({
          fetch: vitest.fn(),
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

      it('should not call serve()', () => {
        expect(serveMock).not.toHaveBeenCalled();
      });

      it('should reject with the metrics server error', () => {
        expect(thrown).toBe(metricsServerError);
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
          createContainer((): HttpEnvironment => {
            throw httpEnvironmentError;
          }),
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
