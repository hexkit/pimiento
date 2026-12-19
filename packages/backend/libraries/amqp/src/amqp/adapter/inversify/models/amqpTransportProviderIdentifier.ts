import { type Amqp1Dot0TransportProvider } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { type ServiceIdentifier } from 'inversify';

export const amqpTransportProviderIdentifier: ServiceIdentifier<Amqp1Dot0TransportProvider> =
  Symbol.for('@pimiento/backend-amqp/transportProvider');
