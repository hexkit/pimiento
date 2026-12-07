import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { type ServiceIdentifier } from 'inversify';

export const commandBusIdentifier: ServiceIdentifier<CommandBus> = Symbol.for(
  'fulfillment.CommandBus',
);
