import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_PRODUCT_DATABASE_URL: 'postgres://localhost:5432/product',
    };

    return fixture;
  }
}
