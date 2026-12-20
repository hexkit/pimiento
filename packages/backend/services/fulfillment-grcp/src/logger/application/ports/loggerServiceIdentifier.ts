import { type Logger } from '@inversifyjs/logger';
import { type ServiceIdentifier } from 'inversify';

export const loggerServiceIdentifier: ServiceIdentifier<Logger> = Symbol.for(
  'fulfillment-grpc.Logger',
);
