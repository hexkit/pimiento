import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_FULFULLMENT_DATABASE_URL:
        'postgres://localhost:5432/fulfillment',
      PIMIENTO_FULFULLMENT_GRPC_HOST: '127.0.0.1',
      PIMIENTO_FULFULLMENT_GRPC_PORT: '50051',
    };

    return fixture;
  }
}
