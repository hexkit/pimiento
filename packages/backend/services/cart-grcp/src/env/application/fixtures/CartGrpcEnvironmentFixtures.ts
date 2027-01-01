import { type CartGrpcEnvironment } from '../models/CartGrpcEnvironment.js';
import { type CartGrpcProcessEnvironment } from '../models/CartGrpcProcessEnvironment.js';

export class CartGrpcEnvironmentFixtures {
  public static get any(): CartGrpcEnvironment {
    const fixture: CartGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50057',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): CartGrpcProcessEnvironment {
    const fixture: CartGrpcProcessEnvironment = {
      PIMIENTO_CART_GRPC_HOST: CartGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_CART_GRPC_PORT: CartGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
