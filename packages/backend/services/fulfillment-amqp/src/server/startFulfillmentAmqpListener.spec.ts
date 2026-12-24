import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  EnvironmentService,
  PriceSetEnvironmentService,
} from '@pimiento/backend-fulfillment-application';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import {
  type StartedFulfillmentAmqpListener,
  startFulfillmentAmqpListener,
} from './startFulfillmentAmqpListener.js';

const {
  amqpEnvironmentGetMock,
  buildFulfillmentAmqpContainerMock,
  environmentGetMock,
  priceSetEnvironmentGetMock,
  startServerMock,
  unbindAllAsyncMock,
} = vitest.hoisted(() => ({
  amqpEnvironmentGetMock: vitest.fn(),
  buildFulfillmentAmqpContainerMock: vitest.fn(),
  environmentGetMock: vitest.fn(),
  priceSetEnvironmentGetMock: vitest.fn(),
  startServerMock: vitest.fn(),
  unbindAllAsyncMock: vitest.fn(),
}));

vitest.mock(
  import('../adapter/inversify/buildFulfillmentAmqpContainer.js'),
  () => ({
    buildFulfillmentAmqpContainer: buildFulfillmentAmqpContainerMock,
  }),
);

const METRICS_ENVIRONMENT: MetricsEnvironment = {
  host: '0.0.0.0',
  port: 9470,
};

function createContainer(): Container {
  const servicesByIdentifier: Map<unknown, unknown> = new Map<unknown, unknown>(
    [
      [AmqpEnvironmentService, { get: amqpEnvironmentGetMock }],
      [EnvironmentService, { get: environmentGetMock }],
      [PriceSetEnvironmentService, { get: priceSetEnvironmentGetMock }],
      [
        MetricsEnvironmentService,
        { get: (): MetricsEnvironment => METRICS_ENVIRONMENT },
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
    unbindAllAsync: unbindAllAsyncMock,
  } as unknown as Container;
}

describe(startFulfillmentAmqpListener, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let result: StartedFulfillmentAmqpListener;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      buildFulfillmentAmqpContainerMock.mockResolvedValueOnce(
        createContainer(),
      );
      startServerMock.mockResolvedValueOnce(undefined);

      result = await startFulfillmentAmqpListener(loggerFixture);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should build the container with the logger', () => {
      expect(buildFulfillmentAmqpContainerMock).toHaveBeenCalledExactlyOnceWith(
        loggerFixture,
      );
    });

    it('should validate the fulfillment, price set and AMQP environments', () => {
      expect(environmentGetMock).toHaveBeenCalledExactlyOnceWith();
      expect(priceSetEnvironmentGetMock).toHaveBeenCalledExactlyOnceWith();
      expect(amqpEnvironmentGetMock).toHaveBeenCalledExactlyOnceWith();
    });

    it('should start the metrics server', () => {
      expect(startServerMock).toHaveBeenCalledExactlyOnceWith();
    });

    it('should return the metrics address', () => {
      expect(result).toStrictEqual({
        metricsHost: METRICS_ENVIRONMENT.host,
        metricsPort: METRICS_ENVIRONMENT.port,
        stop: expect.any(Function),
      });
    });

    describe('and stop is called', () => {
      beforeAll(async () => {
        unbindAllAsyncMock.mockResolvedValueOnce(undefined);

        await result.stop();
      });

      it('should unbind the container, which drains and closes the AMQP transport', () => {
        expect(unbindAllAsyncMock).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
