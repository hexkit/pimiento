import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { EnvironmentService } from '@pimiento/backend-store-application';
import { type Container } from 'inversify';

import {
  type StartedStoreAmqpListener,
  startStoreAmqpListener,
} from './startStoreAmqpListener.js';

const {
  amqpEnvironmentGetMock,
  buildStoreAmqpContainerMock,
  environmentGetMock,
  startServerMock,
  unbindAllAsyncMock,
} = vitest.hoisted(() => ({
  amqpEnvironmentGetMock: vitest.fn(),
  buildStoreAmqpContainerMock: vitest.fn(),
  environmentGetMock: vitest.fn(),
  startServerMock: vitest.fn(),
  unbindAllAsyncMock: vitest.fn(),
}));

vitest.mock(import('../adapter/inversify/buildStoreAmqpContainer.js'), () => ({
  buildStoreAmqpContainer: buildStoreAmqpContainerMock,
}));

const METRICS_ENVIRONMENT: MetricsEnvironment = {
  host: '0.0.0.0',
  port: 9469,
};

function createContainer(): Container {
  const servicesByIdentifier: Map<unknown, unknown> = new Map<unknown, unknown>(
    [
      [AmqpEnvironmentService, { get: amqpEnvironmentGetMock }],
      [EnvironmentService, { get: environmentGetMock }],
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

describe(startStoreAmqpListener, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let result: StartedStoreAmqpListener;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      buildStoreAmqpContainerMock.mockResolvedValueOnce(createContainer());
      startServerMock.mockResolvedValueOnce(undefined);

      result = await startStoreAmqpListener(loggerFixture);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should build the container with the logger', () => {
      expect(buildStoreAmqpContainerMock).toHaveBeenCalledExactlyOnceWith(
        loggerFixture,
      );
    });

    it('should validate the store and AMQP environments', () => {
      expect(environmentGetMock).toHaveBeenCalledExactlyOnceWith();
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
