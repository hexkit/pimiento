import { type PriceGrpcEnvironment } from '../models/PriceGrpcEnvironment.js';
import { type PriceGrpcProcessEnvironment } from '../models/PriceGrpcProcessEnvironment.js';

export class PriceGrpcEnvironmentFixtures {
  public static get any(): PriceGrpcEnvironment {
    const fixture: PriceGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50052',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): PriceGrpcProcessEnvironment {
    const fixture: PriceGrpcProcessEnvironment = {
      PIMIENTO_PRICE_GRPC_HOST: PriceGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_PRICE_GRPC_PORT: PriceGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
