import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Server } from '@grpc/grpc-js';
import {
  EnvironmentService,
  type Environment,
} from '@pimiento/backend-fulfillment-application';
import { type Container } from 'inversify';

import {
  type StartedFulfillmentGrpcServer,
  startFulfillmentGrpcServer,
} from './startFulfillmentGrpcServer.js';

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
  buildFulfillmentGrpcContainerMock,
  createInsecureMock,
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
    buildFulfillmentGrpcContainerMock: vitest.fn(),
    createInsecureMock: vitest.fn(),
  };
});

vitest.mock(
  import('../adapter/inversify/buildFulfillmentGrpcContainer.js'),
  () => ({
    buildFulfillmentGrpcContainer: buildFulfillmentGrpcContainerMock,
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

function createContainer(environment: Environment): Container {
  return {
    get: (serviceIdentifier: unknown): { get: () => Environment } => {
      if (serviceIdentifier !== EnvironmentService) {
        throw new Error('Unexpected service identifier');
      }

      return {
        get: (): Environment => environment,
      };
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

describe(startFulfillmentGrpcServer, () => {
  describe('having port 0', () => {
    const credentials: { insecure: true } = {
      insecure: true,
    };
    const environment: Environment = {
      databaseUrl:
        'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_fulfillment',
      grpcHost: '127.0.0.1',
      grpcPort: '0',
    };

    describe('when called, and bindAsync succeeds', () => {
      const boundPort: number = 43127;
      let builtServer: Server;
      let captured: CapturedBind;
      let result: StartedFulfillmentGrpcServer;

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
        buildFulfillmentGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(builtServer);

        result = await startFulfillmentGrpcServer();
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

      it('should return the server from the adapter', () => {
        expect(result.server).toBe(builtServer);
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
        buildFulfillmentGrpcContainerMock.mockResolvedValue(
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
          await startFulfillmentGrpcServer();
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
