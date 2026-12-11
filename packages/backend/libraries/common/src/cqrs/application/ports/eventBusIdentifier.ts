import { type EventBus } from '@inversifyjs/framework-cqrs';
import { type ServiceIdentifier } from 'inversify';

export const eventBusIdentifier: ServiceIdentifier<EventBus> =
  Symbol.for('pimiento.EventBus');
