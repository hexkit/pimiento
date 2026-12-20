import { type Environment } from '../models/Environment.js';

export class EnvironmentFixtures {
  public static get any(): Environment {
    const fixture: Environment = {
      authGrpcAddress: '127.0.0.1:50053',
      forwardingSecret: 'e2e-forwarding-secret-with-32-characters',
      httpApiUrl: 'http://127.0.0.1:20021',
      maildevUrl: 'http://127.0.0.1:1080',
    };

    return fixture;
  }

  public static get withoutForwardingSecret(): Environment {
    const fixture: Environment = {
      ...EnvironmentFixtures.any,
      forwardingSecret: undefined,
    };

    return fixture;
  }
}
