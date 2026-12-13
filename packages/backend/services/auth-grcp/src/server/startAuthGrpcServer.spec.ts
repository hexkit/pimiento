import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Server } from '@grpc/grpc-js';
import {
  type Environment,
  EnvironmentInvalidError,
  EnvironmentService,
} from '@pimiento/backend-auth-application';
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
}

const {
  adapterBuildMock,
  adapterConstructorMock,
  buildAuthGrpcContainerMock,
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
    buildAuthGrpcContainerMock: vitest.fn(),
    createInsecureMock: vitest.fn(),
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

describe(startAuthGrpcServer, () => {
  describe('having port 0', () => {
    const credentials: { insecure: true } = {
      insecure: true,
    };
    const environment: Environment = {
      databaseUrl:
        'postgresql://pimiento:pimiento@127.0.0.1:5432/pimiento_auth',
      grpcHost: '127.0.0.1',
      grpcPort: '0',
      oauthIssuers: [],
      redisUrl: 'redis://127.0.0.1:6379',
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
        buildAuthGrpcContainerMock.mockResolvedValue(
          createContainer(environment),
        );
        adapterBuildMock.mockResolvedValue(builtServer);

        result = await startAuthGrpcServer();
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
          await startAuthGrpcServer();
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
          await startAuthGrpcServer();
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
});
