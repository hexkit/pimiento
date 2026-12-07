import 'reflect-metadata';

export { buildFulfillmentGrpcContainer } from './adapter/inversify/buildFulfillmentGrpcContainer.js';
export {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-fulfillment-application';
export { ServiceZoneGrpcContainerModule } from './serviceZones/adapter/inversify/modules/ServiceZoneGrpcContainerModule.js';
export {
  type StartedFulfillmentGrpcServer,
  startFulfillmentGrpcServer,
} from './server/startFulfillmentGrpcServer.js';
