import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      fromAddress: 'no-reply@pimiento.test',
      fromName: 'Pimiento',
      smtpUrl: 'smtp://127.0.0.1:1025',
    };

    return fixture;
  }

  public static get withInternationalizedFromAddress(): Environment {
    const fixture: Environment = {
      ...EnvironmentFixtures.any,
      fromAddress: 'no-reply@jõgeva.ee',
    };

    return fixture;
  }
}
