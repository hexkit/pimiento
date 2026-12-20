import { type FulfillmentGrpcEnvironment } from '../models/FulfillmentGrpcEnvironment.js';
import { type FulfillmentGrpcProcessEnvironment } from '../models/FulfillmentGrpcProcessEnvironment.js';

export class FulfillmentGrpcEnvironmentFixtures {
  public static get any(): FulfillmentGrpcEnvironment {
    const fixture: FulfillmentGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50051',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): FulfillmentGrpcProcessEnvironment {
    const fixture: FulfillmentGrpcProcessEnvironment = {
      PIMIENTO_FULFILLMENT_GRPC_HOST:
        FulfillmentGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_FULFILLMENT_GRPC_PORT:
        FulfillmentGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
