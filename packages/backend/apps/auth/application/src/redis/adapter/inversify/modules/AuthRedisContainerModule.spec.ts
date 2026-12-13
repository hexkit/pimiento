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

import 'reflect-metadata';

import { Container } from 'inversify';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import {
  type AuthRedisClient,
  authRedisClientIdentifier,
} from '../models/AuthRedisClient.js';
import { AuthRedisContainerModule } from './AuthRedisContainerModule.js';

interface RedisClientFake {
  close: Mock<() => Promise<void>>;
  connect: Mock<() => Promise<unknown>>;
  isOpen: boolean;
  on: Mock<(event: string, listener: (error: unknown) => unknown) => unknown>;
}

const { createClientMock } = vitest.hoisted(() => ({
  createClientMock: vitest.fn(),
}));

vitest.mock(import('redis'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();

  return {
    ...actual,
    createClient:
      createClientMock as unknown as (typeof actual)['createClient'],
  };
});

const ENVIRONMENT_FIXTURE: Environment = EnvironmentFixtures.any;

function buildRedisClientFake(
  connectResult: () => Promise<unknown>,
  isOpen: boolean,
): RedisClientFake {
  return {
    close: vitest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    connect: vitest.fn<() => Promise<unknown>>(connectResult),
    isOpen,
    on: vitest.fn(),
  };
}

function buildContainer(
  environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>,
): Container {
  const container: Container = new Container();

  container
    .bind(EnvironmentService)
    .toConstantValue(environmentServiceMock as unknown as EnvironmentService);
  container.load(new AuthRedisContainerModule());

  return container;
}

async function flushPromises(): Promise<void> {
  await new Promise<void>((resolve: () => void): void => {
    setImmediate(resolve);
  });
}

describe(AuthRedisContainerModule, () => {
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;

  beforeAll(() => {
    environmentServiceMock = {
      get: vitest.fn(),
    };
  });

  describe('constructor', () => {
    describe('when called, and the client is resolved twice while connect() is pending', () => {
      let container: Container;
      let redisClientFake: RedisClientFake;
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => new Promise<unknown>(() => undefined),
          true,
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        container = buildContainer(environmentServiceMock);

        firstResult = container.get(authRedisClientIdentifier);
        secondResult = container.get(authRedisClientIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call environmentService.get()', () => {
        expect(environmentServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call createClient()', () => {
        expect(createClientMock).toHaveBeenCalledExactlyOnceWith({
          disableOfflineQueue: true,
          url: ENVIRONMENT_FIXTURE.redisUrl,
        });
      });

      it('should call client.on() with an "error" listener', () => {
        expect(redisClientFake.on).toHaveBeenCalledExactlyOnceWith(
          'error',
          expect.any(Function),
        );
      });

      it('should register an "error" listener that does not throw', () => {
        const [, listener]: [string, (error: unknown) => unknown] =
          redisClientFake.on.mock.calls[0] as [
            string,
            (error: unknown) => unknown,
          ];

        expect(listener(new Error('Connection lost'))).toBeUndefined();
      });

      it('should call client.connect()', () => {
        expect(redisClientFake.connect).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return the client', () => {
        expect(firstResult).toBe(redisClientFake);
      });

      it('should return the same client on a second resolution', () => {
        expect(secondResult).toBe(firstResult);
      });
    });

    describe('when called, and connect() rejects', () => {
      let container: Container;
      let redisClientFake: RedisClientFake;
      let result: unknown;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(async (): Promise<unknown> => {
          throw new Error('Connection refused');
        }, false);

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        container = buildContainer(environmentServiceMock);

        try {
          container.get(authRedisClientIdentifier);
          await flushPromises();

          result = undefined;
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call client.connect()', () => {
        expect(redisClientFake.connect).toHaveBeenCalledExactlyOnceWith();
      });

      it('should not throw', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and the client is unbound while open', () => {
      let container: Container;
      let redisClientFake: RedisClientFake;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => undefined,
          true,
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        container = buildContainer(environmentServiceMock);

        container.get<AuthRedisClient>(authRedisClientIdentifier);
        await container.unbindAsync(authRedisClientIdentifier);

        await flushPromises();
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call client.close()', () => {
        expect(redisClientFake.close).toHaveBeenCalledExactlyOnceWith();
      });
    });

    describe('when called, and the client is unbound while closed', () => {
      let container: Container;
      let redisClientFake: RedisClientFake;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => undefined,
          false,
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        container = buildContainer(environmentServiceMock);

        container.get<AuthRedisClient>(authRedisClientIdentifier);
        await container.unbindAsync(authRedisClientIdentifier);

        await flushPromises();
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should not call client.close()', () => {
        expect(redisClientFake.close).not.toHaveBeenCalled();
      });
    });
  });
});
