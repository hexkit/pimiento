import { type MeterProvider } from '@opentelemetry/api';
import { type ServiceIdentifier } from 'inversify';

export const meterProviderIdentifier: ServiceIdentifier<MeterProvider> =
  Symbol.for('metrics.MeterProvider');
