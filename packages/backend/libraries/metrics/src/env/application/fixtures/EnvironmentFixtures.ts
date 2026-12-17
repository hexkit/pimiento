import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      host: '127.0.0.1',
      port: 9464,
    };

    return fixture;
  }
}
