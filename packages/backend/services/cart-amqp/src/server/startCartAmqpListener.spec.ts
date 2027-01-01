import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService as AmqpEnvironmentService } from '@pimiento/backend-amqp';
import { EnvironmentService } from '@pimiento/backend-cart-application';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Container } from 'inversify';

import {
  type StartedCartAmqpListener,
  startCartAmqpListener,
} from './startCartAmqpListener.js';

const {
  amqpEnvironmentGetMock,
  buildCartAmqpContainerMock,
  environmentGetMock,
  startServerMock,
  unbindAllAsyncMock,
} = vitest.hoisted(() => ({
  amqpEnvironmentGetMock: vitest.fn(),
  buildCartAmqpContainerMock: vitest.fn(),
  environmentGetMock: vitest.fn(),
  startServerMock: vitest.fn(),
  unbindAllAsyncMock: vitest.fn(),
}));

vitest.mock(import('../adapter/inversify/buildCartAmqpContainer.js'), () => ({
  buildCartAmqpContainer: buildCartAmqpContainerMock,
}));

const METRICS_ENVIRONMENT: MetricsEnvironment = {
  host: '0.0.0.0',
  port: 9477,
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

describe(startCartAmqpListener, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let result: StartedCartAmqpListener;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      buildCartAmqpContainerMock.mockResolvedValueOnce(createContainer());
      startServerMock.mockResolvedValueOnce(undefined);

      result = await startCartAmqpListener(loggerFixture);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should build the container with the logger', () => {
      expect(buildCartAmqpContainerMock).toHaveBeenCalledExactlyOnceWith(
        loggerFixture,
      );
    });

    it('should validate the cart and AMQP environments', () => {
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
