import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_PRICE_DATABASE_URL: 'postgres://localhost:5432/price',
      PIMIENTO_PRICE_GRPC_HOST: '127.0.0.1',
      PIMIENTO_PRICE_GRPC_PORT: '50052',
    };

    return fixture;
  }
}
