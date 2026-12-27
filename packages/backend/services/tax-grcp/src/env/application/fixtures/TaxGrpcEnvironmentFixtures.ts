import { type TaxGrpcEnvironment } from '../models/TaxGrpcEnvironment.js';
import { type TaxGrpcProcessEnvironment } from '../models/TaxGrpcProcessEnvironment.js';

export class TaxGrpcEnvironmentFixtures {
  public static get any(): TaxGrpcEnvironment {
    const fixture: TaxGrpcEnvironment = {
      grpcHost: '127.0.0.1',
      grpcPort: '50056',
    };

    return fixture;
  }

  public static get anyProcessEnvironment(): TaxGrpcProcessEnvironment {
    const fixture: TaxGrpcProcessEnvironment = {
      PIMIENTO_TAX_GRPC_HOST: TaxGrpcEnvironmentFixtures.any.grpcHost,
      PIMIENTO_TAX_GRPC_PORT: TaxGrpcEnvironmentFixtures.any.grpcPort,
    };

    return fixture;
  }
}
