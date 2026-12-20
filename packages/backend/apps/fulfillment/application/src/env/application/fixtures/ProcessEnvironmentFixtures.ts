import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

export class ProcessEnvironmentFixtures {
  public static get any(): ProcessEnvironment {
    const fixture: ProcessEnvironment = {
      PIMIENTO_FULFILLMENT_DATABASE_URL:
        'postgres://localhost:5432/fulfillment',
    };

    return fixture;
  }
}
