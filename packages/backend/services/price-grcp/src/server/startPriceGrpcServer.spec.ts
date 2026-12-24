import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Server } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  meterProviderIdentifier,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import { type PriceGrpcEnvironment } from '../env/application/models/PriceGrpcEnvironment.js';
import { PriceGrpcEnvironmentService } from '../env/application/services/PriceGrpcEnvironmentService.js';
import {
  type StartedPriceGrpcServer,
  startPriceGrpcServer,
} from './startPriceGrpcServer.js';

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
}

const {
  adapterBuildMock,
  adapterConstructorMock,
  buildPriceGrpcContainerMock,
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
    buildPriceGrpcContainerMock: vitest.fn(),
    buildServerCallDurationInterceptorMock: vitest.fn(),
    createInsecureMock: vitest.fn(),
    startServerMock: vitest.fn(),
  };
});

vitest.mock(import('../adapter/inversify/buildPriceGrpcContainer.js'), () => ({
  buildPriceGrpcContainer: buildPriceGrpcContainerMock,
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
const LOGGER_FIXTURE: Logger = Symbol() as unknown as Logger;
const METER_PROVIDER_FIXTURE: symbol = Symbol();
const SERVER_CALL_DURATION_INTERCEPTOR_FIXTURE: symbol = Symbol();

function createContainer(environment: PriceGrpcEnvironment): Container {
  const servicesByIdentifier: Map<unknown, unknown> = new Map<unknown, unknown>(
    [
      [
        PriceGrpcEnvironmentService,
        { get: (): PriceGrpcEnvironment => environment },
      ],
      [
        MetricsEnvironmentService,
        { get: (): MetricsEnvironment => METRICS_ENVIRONMENT },
      ],
      [meterProviderIdentifier, METER_PROVIDER_FIXTURE],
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
  } as unknown as Container;
}

function createServer(options: {
  boundPort: number;
  captured: CapturedBind;
  error: Error | null;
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
  };
}

describe(startPriceGrpcServer, () => {
  describe('having port 0', () => {
    const credentials: { insecure: true } = {
      insecure: true,
    };
    const environment: PriceGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '0',
    };

    describe('when called, and bindAsync succeeds', () => {
      const boundPort: number = 43127;
      let builtServer: Server;
      let captured: CapturedBind;
      let result: StartedPriceGrpcServer;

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
        buildPriceGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(builtServer);

        result = await startPriceGrpcServer(LOGGER_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should build the container with the logger', () => {
        expect(buildPriceGrpcContainerMock).toHaveBeenCalledExactlyOnceWith(
          LOGGER_FIXTURE,
        );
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

      it('should build the server call duration interceptor with the meter provider', () => {
        expect(
          buildServerCallDurationInterceptorMock,
        ).toHaveBeenCalledExactlyOnceWith(METER_PROVIDER_FIXTURE);
      });

      it('should build the adapter with the logger and the interceptor', () => {
        expect(adapterConstructorMock).toHaveBeenCalledExactlyOnceWith(
          expect.anything(),
          {
            logger: LOGGER_FIXTURE,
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
        buildPriceGrpcContainerMock.mockResolvedValue(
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
          await startPriceGrpcServer(LOGGER_FIXTURE);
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
        buildPriceGrpcContainerMock.mockResolvedValue(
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
          await startPriceGrpcServer(LOGGER_FIXTURE);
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
});
