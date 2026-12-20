import { type StoreGrpcEnvironment } from '../models/StoreGrpcEnvironment.js';
import { type StoreGrpcProcessEnvironment } from '../models/StoreGrpcProcessEnvironment.js';

export class StoreGrpcEnvironmentFixtures {
  public static get any(): StoreGrpcEnvironment {
    const fixture: StoreGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50054',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): StoreGrpcProcessEnvironment {
    const fixture: StoreGrpcProcessEnvironment = {
      PIMIENTO_STORE_GRPC_HOST: StoreGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_STORE_GRPC_PORT: StoreGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
