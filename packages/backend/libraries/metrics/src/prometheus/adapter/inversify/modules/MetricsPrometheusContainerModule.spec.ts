import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type Counter, type MeterProvider } from '@opentelemetry/api';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import {
  type CollectionResult,
  type MetricData,
  type ScopeMetrics,
} from '@opentelemetry/sdk-metrics';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { Container } from 'inversify';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { meterProviderIdentifier } from '../models/meterProviderIdentifier.js';
import { MetricsPrometheusContainerModule } from './MetricsPrometheusContainerModule.js';

vitest.mock(
  import('@opentelemetry/exporter-prometheus'),
  async (importOriginal) => {
    const actual: Awaited<ReturnType<typeof importOriginal>> =
      await importOriginal();

    return {
      ...actual,
      PrometheusExporter: vitest.fn(function PrometheusExporter(
        config: ConstructorParameters<typeof actual.PrometheusExporter>[0],
      ): InstanceType<typeof actual.PrometheusExporter> {
        return new actual.PrometheusExporter(config);
      }) as unknown as (typeof actual)['PrometheusExporter'],
    };
  },
);

const ENVIRONMENT_FIXTURE: Environment = EnvironmentFixtures.any;
const SERVICE_NAME_FIXTURE: string = 'store-grpc';
const COUNTER_NAME_FIXTURE: string = 'store.created';

describe(MetricsPrometheusContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the meter provider and exporter are resolved twice', () => {
      let container: Container;
      let firstExporter: PrometheusExporter;
      let secondExporter: PrometheusExporter;
      let firstMeterProvider: MeterProvider;
      let secondMeterProvider: MeterProvider;

      beforeAll(() => {
        const environmentServiceStub: Pick<EnvironmentService, 'get'> = {
          get: (): Environment => ENVIRONMENT_FIXTURE,
        };

        container = new Container();
        container
          .bind(EnvironmentService)
          .toConstantValue(environmentServiceStub as EnvironmentService);
        container.load(
          new MetricsPrometheusContainerModule({
            serviceName: SERVICE_NAME_FIXTURE,
          }),
        );

        firstMeterProvider = container.get(meterProviderIdentifier);
        secondMeterProvider = container.get(meterProviderIdentifier);
        firstExporter = container.get(PrometheusExporter);
        secondExporter = container.get(PrometheusExporter);
      });

      afterAll(async () => {
        await container.unbindAllAsync();

        vitest.clearAllMocks();
      });

      it('should build one exporter on the environment address, without starting its server', () => {
        expect(PrometheusExporter).toHaveBeenCalledExactlyOnceWith({
          host: ENVIRONMENT_FIXTURE.host,
          port: ENVIRONMENT_FIXTURE.port,
          preventServerStart: true,
        });
      });

      it('should bind the exporter as a singleton', () => {
        expect(secondExporter).toBe(firstExporter);
      });

      it('should bind the meter provider as a singleton', () => {
        expect(secondMeterProvider).toBe(firstMeterProvider);
      });

      describe('when a measurement is recorded and the exporter collects', () => {
        let result: CollectionResult;

        beforeAll(async () => {
          const counter: Counter = firstMeterProvider
            .getMeter(SERVICE_NAME_FIXTURE)
            .createCounter(COUNTER_NAME_FIXTURE);

          counter.add(1);

          result = await firstExporter.collect();
        });

        it('should collect without errors', () => {
          expect(result.errors).toStrictEqual([]);
        });

        it('should name the service in the resource', () => {
          expect(
            result.resourceMetrics.resource.attributes[ATTR_SERVICE_NAME],
          ).toBe(SERVICE_NAME_FIXTURE);
        });

        it('should collect the measurement', () => {
          expect(
            result.resourceMetrics.scopeMetrics.flatMap(
              (scopeMetrics: ScopeMetrics): string[] =>
                scopeMetrics.metrics.map(
                  (metric: MetricData): string => metric.descriptor.name,
                ),
            ),
          ).toStrictEqual([COUNTER_NAME_FIXTURE]);
        });
      });
    });
  });
});
