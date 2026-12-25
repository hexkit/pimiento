import { type ProductGrpcEnvironment } from '../models/ProductGrpcEnvironment.js';
import { type ProductGrpcProcessEnvironment } from '../models/ProductGrpcProcessEnvironment.js';

export class ProductGrpcEnvironmentFixtures {
  public static get any(): ProductGrpcEnvironment {
    const fixture: ProductGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50055',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): ProductGrpcProcessEnvironment {
    const fixture: ProductGrpcProcessEnvironment = {
      PIMIENTO_PRODUCT_GRPC_HOST: ProductGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_PRODUCT_GRPC_PORT: ProductGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
