import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type Server } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment as AmqpEnvironment,
  EnvironmentService as AmqpEnvironmentService,
} from '@pimiento/backend-amqp';
import { EnvironmentInvalidError } from '@pimiento/backend-env';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import {
  type ProductIndexEnvironment,
  ProductIndexEnvironmentService,
} from '@pimiento/backend-product-application';
import { type Container } from 'inversify';

import { type ProductGrpcEnvironment as Environment } from '../env/application/models/ProductGrpcEnvironment.js';
import { ProductGrpcEnvironmentService as EnvironmentService } from '../env/application/services/ProductGrpcEnvironmentService.js';
import {
  type StartedProductGrpcServer,
  startProductGrpcServer,
} from './startProductGrpcServer.js';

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

interface CreateContainerOptions {
  readAmqpEnvironment?: () => AmqpEnvironment;
  readProductIndexEnvironment?: () => ProductIndexEnvironment;
  unbindAllAsync?: () => Promise<void>;
}

const {
  adapterBuildMock,
  adapterConstructorMock,
  buildProductGrpcContainerMock,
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
    buildProductGrpcContainerMock: vitest.fn(),
    buildServerCallDurationInterceptorMock: vitest.fn(),
    createInsecureMock: vitest.fn(),
    startServerMock: vitest.fn(),
  };
});

vitest.mock(
  import('../adapter/inversify/buildProductGrpcContainer.js'),
  () => ({
    buildProductGrpcContainer: buildProductGrpcContainerMock,
  }),
);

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
const INVALID_ELASTICSEARCH_URL_MESSAGE: string =
  'PIMIENTO_PRODUCT_ELASTICSEARCH_URL is invalid: expected an http or https URL';
const PRODUCT_INDEX_ENVIRONMENT: ProductIndexEnvironment = {
  elasticsearchUrl: 'http://127.0.0.1:9200',
};
const METER_PROVIDER_FIXTURE: symbol = Symbol();
const SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE: symbol = Symbol();

function createContainer(
  environment: Environment,
  options: CreateContainerOptions = {},
): Container {
  const servicesByIdentifier: Map<unknown, unknown> = new Map<unknown, unknown>(
    [
      [
        AmqpEnvironmentService,
        {
          get:
            options.readAmqpEnvironment ??
            ((): AmqpEnvironment => AMQP_ENVIRONMENT),
        },
      ],
      [EnvironmentService, { get: (): Environment => environment }],
      [
        MetricsEnvironmentService,
        { get: (): MetricsEnvironment => METRICS_ENVIRONMENT },
      ],
      [meterProviderIdentifier, METER_PROVIDER_FIXTURE],
      [
        ProductIndexEnvironmentService,
        {
          get:
            options.readProductIndexEnvironment ??
            ((): ProductIndexEnvironment => PRODUCT_INDEX_ENVIRONMENT),
        },
      ],
      [PrometheusExporter, { startServer: startServerMock }],
    ],
  );

  return {
    get: (serviceIdentifier: unknown): unknown => {
      if (!servicesByIdentifier.has(serviceIdentifier)) {
        throw new Error('Unexpected service identifier');
      }

      return servicesByIdentifier.get(serviceIdentifier);
    },
    unbindAllAsync:
      options.unbindAllAsync ?? (async (): Promise<void> => undefined),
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

describe(startProductGrpcServer, () => {
  describe('having port 0', () => {
    const loggerFixture: Logger = Symbol() as unknown as Logger;
    const credentials: { insecure: true } = {
      insecure: true,
    };
    const environment: Environment = {
      grpcHost: '127.0.0.1',
      grpcPort: '0',
    };

    describe('when called, and bindAsync succeeds', () => {
      const boundPort: number = 43127;
      let builtServer: Server;
      let captured: CapturedBind;
      let result: StartedProductGrpcServer;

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
        buildProductGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(builtServer);

        result = await startProductGrpcServer(loggerFixture);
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
        expect(buildProductGrpcContainerMock).toHaveBeenCalledExactlyOnceWith(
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
        buildProductGrpcContainerMock.mockResolvedValue(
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
          await startProductGrpcServer(loggerFixture);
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
        buildProductGrpcContainerMock.mockResolvedValue(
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
          await startProductGrpcServer(loggerFixture);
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

    describe('when called, and the AMQP environment is invalid', () => {
      let amqpEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        amqpEnvironmentError = new EnvironmentInvalidError(
          INVALID_AMQP_URL_MESSAGE,
        );

        buildProductGrpcContainerMock.mockResolvedValue(
          createContainer(environment, {
            readAmqpEnvironment: (): AmqpEnvironment => {
              throw amqpEnvironmentError;
            },
          }),
        );

        try {
          await startProductGrpcServer(loggerFixture);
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
    });

    describe('when called, and the product index environment is invalid', () => {
      let productIndexEnvironmentError: EnvironmentInvalidError;
      let thrown: unknown;

      beforeAll(async () => {
        productIndexEnvironmentError = new EnvironmentInvalidError(
          INVALID_ELASTICSEARCH_URL_MESSAGE,
        );

        buildProductGrpcContainerMock.mockResolvedValue(
          createContainer(environment, {
            readProductIndexEnvironment: (): ProductIndexEnvironment => {
              throw productIndexEnvironmentError;
            },
          }),
        );

        try {
          await startProductGrpcServer(loggerFixture);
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

      it('should reject with the product index environment error', () => {
        expect(thrown).toBe(productIndexEnvironmentError);
      });
    });

    describe('when called, and stop() is called', () => {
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

        createInsecureMock.mockReturnValue(credentials);
        startServerMock.mockResolvedValue(undefined);
        buildProductGrpcContainerMock.mockResolvedValue(
          createContainer(environment, {
            unbindAllAsync: unbindAllAsyncMock,
          }),
        );
        adapterBuildMock.mockResolvedValue(server);

        const started: StartedProductGrpcServer =
          await startProductGrpcServer(loggerFixture);

        result = await started.stop();
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call server.tryShutdown()', () => {
        expect(server.tryShutdown).toHaveBeenCalledTimes(1);
      });

      it('should call container.unbindAllAsync(), which drains and closes the AMQP transport', () => {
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

    describe('when called, and stop() is called, and server.tryShutdown() fails', () => {
      let shutdownError: Error;
      let unbindAllAsyncMock: Mock<() => Promise<void>>;
      let thrown: unknown;

      beforeAll(async () => {
        shutdownError = new Error('shutdown failed');
        unbindAllAsyncMock = vitest.fn(async (): Promise<void> => undefined);

        createInsecureMock.mockReturnValue(credentials);
        startServerMock.mockResolvedValue(undefined);
        buildProductGrpcContainerMock.mockResolvedValue(
          createContainer(environment, {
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

        const started: StartedProductGrpcServer =
          await startProductGrpcServer(loggerFixture);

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
