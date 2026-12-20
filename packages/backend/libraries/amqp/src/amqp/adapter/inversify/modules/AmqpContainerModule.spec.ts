import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import 'reflect-metadata';

import {
  Amqp1Dot0JsonSerializer,
  Amqp1Dot0SendError,
  type Amqp1Dot0SendFailure,
  type Amqp1Dot0Serializer,
  type Amqp1Dot0TransportProviderOptions,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { amqpConnectionIdentifier } from '../models/amqpConnectionIdentifier.js';
import { type AmqpContainerModuleOptions } from '../models/AmqpContainerModuleOptions.js';
import { amqpTransportProviderIdentifier } from '../models/amqpTransportProviderIdentifier.js';
import { AmqpContainerModule } from './AmqpContainerModule.js';

const { transportProviderConstructorMock, transportProviderCloseMock } =
  vitest.hoisted(() => ({
    transportProviderCloseMock: vitest.fn(),
    transportProviderConstructorMock: vitest.fn(),
  }));

vitest.mock(
  import('@inversifyjs/framework-cqrs-amqp/v1Dot0'),
  async (importOriginal) => {
    const actual: Awaited<ReturnType<typeof importOriginal>> =
      await importOriginal();

    class Amqp1Dot0TransportProviderFake {
      public readonly close: typeof transportProviderCloseMock =
        transportProviderCloseMock;

      constructor(options: Amqp1Dot0TransportProviderOptions) {
        transportProviderConstructorMock(options);
      }
    }

    return {
      ...actual,
      Amqp1Dot0TransportProvider:
        Amqp1Dot0TransportProviderFake as unknown as (typeof actual)['Amqp1Dot0TransportProvider'],
    };
  },
);

function buildContainer(
  environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>,
  logger: Logger,
  options?: AmqpContainerModuleOptions,
): Container {
  const container: Container = new Container();

  container
    .bind(EnvironmentService)
    .toConstantValue(environmentServiceMock as unknown as EnvironmentService);
  container.load(new AmqpContainerModule(logger, options));

  return container;
}

describe(AmqpContainerModule, () => {
  let environmentServiceMock: Mocked<Pick<EnvironmentService, 'get'>>;
  let loggerMock: Mocked<Pick<Logger, 'error'>>;

  beforeAll(() => {
    environmentServiceMock = {
      get: vitest.fn().mockReturnValue(EnvironmentFixtures.any),
    };
    loggerMock = {
      error: vitest.fn(),
    };
  });

  describe('constructor', () => {
    describe('when called, and the transport provider is resolved twice', () => {
      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        const container: Container = buildContainer(
          environmentServiceMock,
          loggerMock as unknown as Logger,
        );

        firstResult = container.get(amqpTransportProviderIdentifier);
        secondResult = container.get(amqpTransportProviderIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call environmentService.get()', () => {
        expect(environmentServiceMock.get).toHaveBeenCalledExactlyOnceWith();
      });

      it('should build one transport provider', () => {
        expect(
          transportProviderConstructorMock,
        ).toHaveBeenCalledExactlyOnceWith({
          connections: [
            {
              connectionOptions: {
                host: '127.0.0.1',
                port: 5672,
                sasl: {
                  mechanism: 'plain',
                  password: 'pimiento',
                  username: 'pimiento',
                },
                virtualHost: 'vhost:pimiento',
              },
              identifier: amqpConnectionIdentifier,
            },
          ],
          listenersEnabled: false,
          logger: loggerMock,
          onSendFailure: expect.any(Function),
          sendRetry: { maxElapsedTime: 60000 },
          sendTimeout: 5000,
        });
      });

      it('should return the same transport provider on a second resolution', () => {
        expect(secondResult).toBe(firstResult);
      });
    });

    describe('having options, when called, and the transport provider is resolved', () => {
      let serializersFixture: ReadonlyMap<string, Amqp1Dot0Serializer>;

      beforeAll(() => {
        serializersFixture = new Map([
          [
            '/exchanges/users.events/auth.users.created',
            new Amqp1Dot0JsonSerializer(),
          ],
        ]);

        buildContainer(
          environmentServiceMock,
          loggerMock as unknown as Logger,
          {
            handlerErrorOutcome: 'release',
            listenersEnabled: true,
            receiverOptions: { creditWindow: 10 },
            serializers: serializersFixture,
          },
        ).get(amqpTransportProviderIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should build one transport provider with the options', () => {
        expect(
          transportProviderConstructorMock,
        ).toHaveBeenCalledExactlyOnceWith({
          connections: [
            {
              connectionOptions: {
                host: '127.0.0.1',
                port: 5672,
                sasl: {
                  mechanism: 'plain',
                  password: 'pimiento',
                  username: 'pimiento',
                },
                virtualHost: 'vhost:pimiento',
              },
              identifier: amqpConnectionIdentifier,
              receiverOptions: { creditWindow: 10 },
              serializers: serializersFixture,
            },
          ],
          handlerErrorOutcome: 'release',
          listenersEnabled: true,
          logger: loggerMock,
          onSendFailure: expect.any(Function),
          sendRetry: { maxElapsedTime: 60000 },
          sendTimeout: 5000,
        });
      });
    });

    describe('when called, and the transport provider gives up a send', () => {
      let sendFailureFixture: Amqp1Dot0SendFailure;

      beforeAll(async () => {
        sendFailureFixture = {
          error: new Amqp1Dot0SendError('send failed', {
            attempts: 2,
            inDoubt: false,
            params: {
              address: '/exchanges/users.created',
              connectionIdentifier: amqpConnectionIdentifier,
            },
            reason: 'released',
          }),
          message: { ids: ['secret-id'] },
        };

        buildContainer(
          environmentServiceMock,
          loggerMock as unknown as Logger,
        ).get(amqpTransportProviderIdentifier);

        const [options]: [Amqp1Dot0TransportProviderOptions] =
          transportProviderConstructorMock.mock.calls[0] as [
            Amqp1Dot0TransportProviderOptions,
          ];

        await options.onSendFailure?.(sendFailureFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call logger.error()', () => {
        expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
          'AMQP send of Object to /exchanges/users.created given up: reason released, attempts 2, in doubt false',
        );
      });
    });

    describe('when called, and the transport provider is unbound', () => {
      beforeAll(async () => {
        transportProviderCloseMock.mockResolvedValueOnce(undefined);

        const container: Container = buildContainer(
          environmentServiceMock,
          loggerMock as unknown as Logger,
        );

        container.get(amqpTransportProviderIdentifier);

        await container.unbindAsync(amqpTransportProviderIdentifier);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call transportProvider.close()', () => {
        expect(transportProviderCloseMock).toHaveBeenCalledExactlyOnceWith({
          drainTimeout: 10000,
        });
      });
    });
  });
});
