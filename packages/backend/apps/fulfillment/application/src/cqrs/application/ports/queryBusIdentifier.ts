import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { type ServiceIdentifier } from 'inversify';

export const queryBusIdentifier: ServiceIdentifier<QueryBus> = Symbol.for(
  'fulfillment.QueryBus',
);
