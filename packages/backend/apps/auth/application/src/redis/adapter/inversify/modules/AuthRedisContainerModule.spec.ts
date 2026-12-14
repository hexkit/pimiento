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
import { type RedisClientType } from 'redis';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { authRedisClientIdentifier } from '../models/authRedisClientIdentifier.js';
import { AuthRedisContainerModule } from './AuthRedisContainerModule.js';

interface RedisClientFake {
  connect: Mock<() => Promise<unknown>>;
  destroy: Mock<() => void>;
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
const REDIS_CALL_TIMEOUT_MS: number = 250;

function buildRedisClientFake(
  connectResult: () => Promise<unknown>,
): RedisClientFake {
  return {
    connect: vitest.fn<() => Promise<unknown>>(connectResult),
    destroy: vitest.fn<() => void>(),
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

describe(AuthRedisContainerModule, () => {
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;

  beforeAll(() => {
    environmentServiceMock = {
      get: vitest.fn(),
    };
  });

  describe('constructor', () => {
    describe('when called, and the client is resolved twice while connect() is pending, and connect() resolves', () => {
      let redisClientFake: RedisClientFake;
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => undefined,
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        const container: Container = buildContainer(environmentServiceMock);

        [firstResult, secondResult] = await Promise.all([
          container.getAsync(authRedisClientIdentifier),
          container.getAsync(authRedisClientIdentifier),
        ]);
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
          commandsQueueMaxLength: 1000,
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

    describe('when called, and connect() does not settle', () => {
      let redisClientFake: RedisClientFake;
      let settledBeforeCallTimeout: boolean;
      let result: unknown;

      beforeAll(async () => {
        vitest.useFakeTimers();

        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => new Promise<unknown>(() => undefined),
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        const container: Container = buildContainer(environmentServiceMock);

        let settled: boolean = false;

        const resolution: Promise<unknown> = container
          .getAsync(authRedisClientIdentifier)
          .finally((): void => {
            settled = true;
          });

        await vitest.advanceTimersByTimeAsync(REDIS_CALL_TIMEOUT_MS - 1);

        settledBeforeCallTimeout = settled;

        await vitest.advanceTimersByTimeAsync(1);

        result = await resolution;
      });

      afterAll(() => {
        vitest.useRealTimers();
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should wait for the connection until the Redis call timeout', () => {
        expect(settledBeforeCallTimeout).toBe(false);
      });

      it('should return the client', () => {
        expect(result).toBe(redisClientFake);
      });
    });

    describe('when called, and connect() rejects', () => {
      let redisClientFake: RedisClientFake;
      let result: unknown;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(async (): Promise<unknown> => {
          throw new Error('Connection refused');
        });

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        const container: Container = buildContainer(environmentServiceMock);

        result = await container.getAsync(authRedisClientIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call client.connect()', () => {
        expect(redisClientFake.connect).toHaveBeenCalledExactlyOnceWith();
      });

      it('should return the client', () => {
        expect(result).toBe(redisClientFake);
      });
    });

    describe('when called, and the client is unbound', () => {
      let redisClientFake: RedisClientFake;

      beforeAll(async () => {
        redisClientFake = buildRedisClientFake(
          async (): Promise<unknown> => undefined,
        );

        environmentServiceMock.get.mockReturnValue(ENVIRONMENT_FIXTURE);
        createClientMock.mockReturnValueOnce(redisClientFake);

        const container: Container = buildContainer(environmentServiceMock);

        await container.getAsync<RedisClientType>(authRedisClientIdentifier);
        container.unbind(authRedisClientIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
        environmentServiceMock.get.mockReset();
      });

      it('should call client.destroy()', () => {
        expect(redisClientFake.destroy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
