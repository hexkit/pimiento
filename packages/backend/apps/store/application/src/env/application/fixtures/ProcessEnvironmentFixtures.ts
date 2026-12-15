import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_STORE_DATABASE_URL: 'postgres://localhost:5432/store',
      PIMIENTO_STORE_GRPC_HOST: '127.0.0.1',
      PIMIENTO_STORE_GRPC_PORT: '50054',
    };

    return fixture;
  }
}
