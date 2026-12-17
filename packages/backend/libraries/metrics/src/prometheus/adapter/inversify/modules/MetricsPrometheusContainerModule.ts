import { type MeterProvider } from '@opentelemetry/api';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { MeterProvider as SdkMeterProvider } from '@opentelemetry/sdk-metrics';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { meterProviderIdentifier } from '../models/meterProviderIdentifier.js';

export interface MetricsPrometheusContainerModuleOptions {
  serviceName: string;
}

export class MetricsPrometheusContainerModule extends ContainerModule {
  constructor(moduleOptions: MetricsPrometheusContainerModuleOptions) {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(PrometheusExporter)
        .toResolvedValue(
          (environmentService: EnvironmentService): PrometheusExporter => {
            const environment: Environment = environmentService.get();

            return new PrometheusExporter({
              host: environment.host,
              port: environment.port,
              preventServerStart: true,
            });
          },
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(async (exporter: PrometheusExporter): Promise<void> => {
          await exporter.shutdown();
        });

      options
        .bind(meterProviderIdentifier)
        .toResolvedValue(
          (exporter: PrometheusExporter): MeterProvider =>
            new SdkMeterProvider({
              readers: [exporter],
              resource: resourceFromAttributes({
                [ATTR_SERVICE_NAME]: moduleOptions.serviceName,
              }),
            }),
          [PrometheusExporter],
        )
        .inSingletonScope();
    });
  }
}
